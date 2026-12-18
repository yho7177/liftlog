package com.liftlog.workout.domain;

import java.time.LocalDate;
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
}
