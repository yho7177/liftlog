package com.liftlog.stats.application;

import com.liftlog.exercise.domain.BodyPart;
import com.liftlog.stats.application.StatsModels.BodyPartShare;
import com.liftlog.stats.application.StatsModels.HeatmapDay;
import com.liftlog.stats.application.StatsModels.Period;
import com.liftlog.stats.application.StatsModels.PersonalRecord;
import com.liftlog.stats.application.StatsModels.ProgressPoint;
import com.liftlog.stats.application.StatsModels.VolumePoint;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * 대시보드 집계 쿼리. 기간 버킷, 윈도 함수 등 PostgreSQL 기능을 쓰기 위해 JdbcClient로 SQL을 직접 작성한다.
 * 모든 쿼리는 workouts(user_id, performed_at) 인덱스를 타도록 사용자와 기간 조건을 포함한다.
 */
@Repository
@RequiredArgsConstructor
public class StatsQueryRepository {

    private static final String SET_VOLUME = "ws.weight_kg * ws.reps";

    private final JdbcClient jdbc;

    public long countWorkouts(Long userId, LocalDate from, LocalDate to) {
        return jdbc.sql("""
                        SELECT count(*) FROM workouts
                        WHERE user_id = :userId AND performed_at BETWEEN :from AND :to
                        """)
                .param("userId", userId).param("from", from).param("to", to)
                .query(Long.class).single();
    }

    public BigDecimal totalVolume(Long userId, LocalDate from, LocalDate to) {
        return jdbc.sql("""
                        SELECT coalesce(sum(%s), 0)
                        FROM workouts w
                        JOIN workout_exercises we ON we.workout_id = w.id
                        JOIN workout_sets ws ON ws.workout_exercise_id = we.id
                        WHERE w.user_id = :userId AND w.performed_at BETWEEN :from AND :to
                        """.formatted(SET_VOLUME))
                .param("userId", userId).param("from", from).param("to", to)
                .query(BigDecimal.class).single();
    }

    /** 기준일 이전(포함) 운동한 날짜를 최신순으로 조회. 연속 운동일 계산용. */
    public List<LocalDate> workoutDatesUntil(Long userId, LocalDate until, int limit) {
        return jdbc.sql("""
                        SELECT DISTINCT performed_at FROM workouts
                        WHERE user_id = :userId AND performed_at <= :until
                        ORDER BY performed_at DESC
                        LIMIT :limit
                        """)
                .param("userId", userId).param("until", until).param("limit", limit)
                .query(LocalDate.class).list();
    }

    /**
     * 기간 내 가장 최근의 개인 최고기록(PR). 종목별 일 최고 무게가 그 이전 모든 날의 최고 무게를 넘은 날을 PR로 본다.
     * 첫 기록은 비교 대상이 없으므로 PR에서 제외한다.
     */
    public Optional<PersonalRecord> latestPersonalRecord(Long userId, LocalDate from, LocalDate to) {
        return jdbc.sql("""
                        WITH daily_max AS (
                            SELECT we.exercise_id, w.performed_at, max(ws.weight_kg) AS max_weight
                            FROM workouts w
                            JOIN workout_exercises we ON we.workout_id = w.id
                            JOIN workout_sets ws ON ws.workout_exercise_id = we.id
                            WHERE w.user_id = :userId AND w.performed_at <= :to
                            GROUP BY we.exercise_id, w.performed_at
                        ), with_prev AS (
                            SELECT *, max(max_weight) OVER (
                                       PARTITION BY exercise_id ORDER BY performed_at
                                       ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS prev_best
                            FROM daily_max
                        )
                        SELECT p.exercise_id, e.name, p.max_weight, p.performed_at
                        FROM with_prev p
                        JOIN exercises e ON e.id = p.exercise_id
                        WHERE p.performed_at BETWEEN :from AND :to
                          AND p.prev_best IS NOT NULL AND p.max_weight > p.prev_best
                        ORDER BY p.performed_at DESC, p.max_weight DESC
                        LIMIT 1
                        """)
                .param("userId", userId).param("from", from).param("to", to)
                .query((rs, i) -> new PersonalRecord(
                        rs.getLong(1), rs.getString(2), rs.getBigDecimal(3), rs.getObject(4, LocalDate.class)))
                .optional();
    }

    /** 주 또는 월 단위 볼륨 추이. 기록이 없는 구간도 0으로 채운다. 주의 시작은 월요일. */
    public List<VolumePoint> volumeByPeriod(Long userId, Period period, LocalDate from, LocalDate to) {
        String unit = period.name().toLowerCase(Locale.ROOT);
        return jdbc.sql("""
                        WITH buckets AS (
                            SELECT generate_series(date_trunc('%1$s', CAST(:from AS date)),
                                                   date_trunc('%1$s', CAST(:to AS date)),
                                                   interval '1 %1$s')::date AS period_start
                        ), volumes AS (
                            SELECT date_trunc('%1$s', w.performed_at)::date AS period_start, sum(%2$s) AS volume
                            FROM workouts w
                            JOIN workout_exercises we ON we.workout_id = w.id
                            JOIN workout_sets ws ON ws.workout_exercise_id = we.id
                            WHERE w.user_id = :userId AND w.performed_at BETWEEN :from AND :to
                            GROUP BY 1
                        )
                        SELECT b.period_start, coalesce(v.volume, 0)
                        FROM buckets b LEFT JOIN volumes v USING (period_start)
                        ORDER BY b.period_start
                        """.formatted(unit, SET_VOLUME))
                .param("userId", userId).param("from", from).param("to", to)
                .query((rs, i) -> new VolumePoint(rs.getObject(1, LocalDate.class), rs.getBigDecimal(2)))
                .list();
    }

    public List<BodyPartShare> volumeByBodyPart(Long userId, LocalDate from, LocalDate to) {
        List<BodyPartShare> rows = jdbc.sql("""
                        SELECT e.body_part, sum(%s) AS volume
                        FROM workouts w
                        JOIN workout_exercises we ON we.workout_id = w.id
                        JOIN workout_sets ws ON ws.workout_exercise_id = we.id
                        JOIN exercises e ON e.id = we.exercise_id
                        WHERE w.user_id = :userId AND w.performed_at BETWEEN :from AND :to
                        GROUP BY e.body_part
                        HAVING sum(%1$s) > 0
                        ORDER BY volume DESC
                        """.formatted(SET_VOLUME))
                .param("userId", userId).param("from", from).param("to", to)
                .query((rs, i) -> new BodyPartShare(BodyPart.valueOf(rs.getString(1)), rs.getBigDecimal(2), 0))
                .list();
        return withRatios(rows);
    }

    public List<HeatmapDay> dailyVolume(Long userId, LocalDate from, LocalDate to) {
        return jdbc.sql("""
                        SELECT w.performed_at, coalesce(sum(%s), 0)
                        FROM workouts w
                        LEFT JOIN workout_exercises we ON we.workout_id = w.id
                        LEFT JOIN workout_sets ws ON ws.workout_exercise_id = we.id
                        WHERE w.user_id = :userId AND w.performed_at BETWEEN :from AND :to
                        GROUP BY w.performed_at
                        ORDER BY w.performed_at
                        """.formatted(SET_VOLUME))
                .param("userId", userId).param("from", from).param("to", to)
                .query((rs, i) -> new HeatmapDay(rs.getObject(1, LocalDate.class), rs.getBigDecimal(2)))
                .list();
    }

    /** 종목의 날짜별 최고 무게와 추정 1RM(Epley: weight × (1 + reps / 30), 1회는 무게 그대로). */
    public List<ProgressPoint> exerciseProgress(Long userId, Long exerciseId, LocalDate from, LocalDate to) {
        return jdbc.sql("""
                        SELECT w.performed_at,
                               max(ws.weight_kg) AS max_weight,
                               round(max(CASE WHEN ws.reps = 1 THEN ws.weight_kg
                                              ELSE ws.weight_kg * (1 + ws.reps / 30.0) END), 1) AS e1rm
                        FROM workouts w
                        JOIN workout_exercises we ON we.workout_id = w.id
                        JOIN workout_sets ws ON ws.workout_exercise_id = we.id
                        WHERE w.user_id = :userId AND we.exercise_id = :exerciseId
                          AND w.performed_at BETWEEN :from AND :to
                        GROUP BY w.performed_at
                        ORDER BY w.performed_at
                        """)
                .param("userId", userId).param("exerciseId", exerciseId).param("from", from).param("to", to)
                .query((rs, i) -> new ProgressPoint(
                        rs.getObject(1, LocalDate.class), rs.getBigDecimal(2), rs.getBigDecimal(3)))
                .list();
    }

    private static List<BodyPartShare> withRatios(List<BodyPartShare> shares) {
        BigDecimal total = shares.stream().map(BodyPartShare::volumeKg).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (total.signum() == 0) {
            return shares;
        }
        return shares.stream()
                .map(s -> new BodyPartShare(s.bodyPart(), s.volumeKg(),
                        s.volumeKg().divide(total, 4, RoundingMode.HALF_UP).doubleValue()))
                .toList();
    }
}
