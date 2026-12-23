package com.liftlog.goal.application;

import com.liftlog.goal.application.GoalModels.ExerciseGoalProgress;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** 목표 달성 현황 집계 쿼리. */
@Repository
@RequiredArgsConstructor
public class GoalQueryRepository {

    private final JdbcClient jdbc;

    /** 종목별 목표와 기준일까지의 최고 무게, 최초 달성일. 기록이 없는 종목도 포함한다. */
    public List<ExerciseGoalProgress> exerciseGoals(Long userId, LocalDate until) {
        return jdbc.sql("""
                        SELECT g.exercise_id, e.name, g.target_weight_kg,
                               max(r.weight_kg) AS best_weight,
                               min(r.performed_at) FILTER (WHERE r.weight_kg >= g.target_weight_kg) AS achieved_at
                        FROM exercise_goals g
                        JOIN exercises e ON e.id = g.exercise_id
                        LEFT JOIN (
                            SELECT we.exercise_id, w.performed_at, ws.weight_kg
                            FROM workouts w
                            JOIN workout_exercises we ON we.workout_id = w.id
                            JOIN workout_sets ws ON ws.workout_exercise_id = we.id
                            WHERE w.user_id = :userId AND w.performed_at <= :until
                        ) r ON r.exercise_id = g.exercise_id
                        WHERE g.user_id = :userId
                        GROUP BY g.id, e.name
                        ORDER BY g.id
                        """)
                .param("userId", userId).param("until", until)
                .query((rs, i) -> new ExerciseGoalProgress(
                        rs.getLong(1), rs.getString(2), rs.getBigDecimal(3), rs.getBigDecimal(4),
                        rs.getObject(5, LocalDate.class)))
                .list();
    }
}
