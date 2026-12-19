package com.liftlog.workout.domain;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WorkoutRepository extends JpaRepository<Workout, Long> {

    @Query("""
            select w from Workout w
            where w.user.id = :userId
            order by w.performedAt desc, w.id desc
            """)
    List<Workout> findLatest(@Param("userId") Long userId, Limit limit);

    /** (performedAt, id) 복합 커서 기준 다음 페이지. */
    @Query("""
            select w from Workout w
            where w.user.id = :userId
              and (w.performedAt < :cursorDate or (w.performedAt = :cursorDate and w.id < :cursorId))
            order by w.performedAt desc, w.id desc
            """)
    List<Workout> findLatestAfter(@Param("userId") Long userId,
                                  @Param("cursorDate") LocalDate cursorDate,
                                  @Param("cursorId") Long cursorId,
                                  Limit limit);

    /** 기준일 이전(당일 제외) 기록 중 종목별 최고 무게. 저장 중인 기록 자신은 제외한다. */
    @Query("""
            select new com.liftlog.workout.domain.ExerciseBest(we.exercise.id, max(ws.weightKg))
            from Workout w
            join w.exercises we
            join we.sets ws
            where w.user.id = :userId
              and w.performedAt < :date
              and w.id <> :excludeId
              and we.exercise.id in :exerciseIds
            group by we.exercise.id
            """)
    List<ExerciseBest> findBestWeightsBefore(@Param("userId") Long userId,
                                             @Param("date") LocalDate date,
                                             @Param("excludeId") Long excludeId,
                                             @Param("exerciseIds") Collection<Long> exerciseIds);
}
