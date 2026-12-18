package com.liftlog.stats.application;

import com.liftlog.exercise.application.ExerciseService;
import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;
import com.liftlog.stats.application.StatsModels.BodyPartShare;
import com.liftlog.stats.application.StatsModels.HeatmapDay;
import com.liftlog.stats.application.StatsModels.Period;
import com.liftlog.stats.application.StatsModels.ProgressPoint;
import com.liftlog.stats.application.StatsModels.ProgressRange;
import com.liftlog.stats.application.StatsModels.Summary;
import com.liftlog.stats.application.StatsModels.VolumePoint;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StatsService {

    static final int MAX_RANGE_DAYS = 366;
    private static final int STREAK_LOOKBACK = 400;

    private final StatsQueryRepository statsQueryRepository;
    private final ExerciseService exerciseService;
    private final Clock clock;
    private final ZoneId zone;

    public StatsService(StatsQueryRepository statsQueryRepository, ExerciseService exerciseService, Clock clock,
                        @Value("${app.zone}") ZoneId zone) {
        this.statsQueryRepository = statsQueryRepository;
        this.exerciseService = exerciseService;
        this.clock = clock;
        this.zone = zone;
    }

    public Summary summary(Long userId, LocalDate from, LocalDate to) {
        validateRange(from, to);
        return new Summary(
                statsQueryRepository.countWorkouts(userId, from, to),
                statsQueryRepository.totalVolume(userId, from, to),
                streakDays(userId, to),
                statsQueryRepository.latestPersonalRecord(userId, from, to).orElse(null));
    }

    public List<VolumePoint> volume(Long userId, Period period, LocalDate from, LocalDate to) {
        validateRange(from, to);
        return statsQueryRepository.volumeByPeriod(userId, period, from, to);
    }

    public List<BodyPartShare> bodyParts(Long userId, LocalDate from, LocalDate to) {
        validateRange(from, to);
        return statsQueryRepository.volumeByBodyPart(userId, from, to);
    }

    public List<HeatmapDay> heatmap(Long userId, int year) {
        return statsQueryRepository.dailyVolume(userId, LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31));
    }

    public List<ProgressPoint> progress(Long userId, Long exerciseId, ProgressRange range) {
        exerciseService.getAccessible(userId, exerciseId);
        LocalDate today = LocalDate.now(clock.withZone(zone));
        return statsQueryRepository.exerciseProgress(userId, exerciseId, range.startFrom(today), today);
    }

    /**
     * 기준일까지 이어진 연속 운동일. 기준일 당일에 아직 운동하지 않았어도 전날까지 이어졌다면 유지되는 것으로 본다.
     */
    int streakDays(Long userId, LocalDate until) {
        List<LocalDate> dates = statsQueryRepository.workoutDatesUntil(userId, until, STREAK_LOOKBACK);
        if (dates.isEmpty() || dates.getFirst().isBefore(until.minusDays(1))) {
            return 0;
        }
        int streak = 1;
        for (int i = 1; i < dates.size(); i++) {
            if (!dates.get(i).equals(dates.get(i - 1).minusDays(1))) {
                break;
            }
            streak++;
        }
        return streak;
    }

    private static void validateRange(LocalDate from, LocalDate to) {
        if (from.isAfter(to) || ChronoUnit.DAYS.between(from, to) >= MAX_RANGE_DAYS) {
            throw new BusinessException(ErrorCode.INVALID_DATE_RANGE);
        }
    }
}
