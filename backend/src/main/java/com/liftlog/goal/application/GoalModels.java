package com.liftlog.goal.application;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class GoalModels {

    private GoalModels() {
    }

    public record GoalOverview(@Schema(nullable = true) WeeklyGoal weekly, List<ExerciseGoalProgress> exercises) {
    }

    /** 이번 주(월요일 시작) 목표와 현재 운동 횟수. */
    public record WeeklyGoal(int targetCount, long currentCount, LocalDate weekStart) {
    }

    /** 목표 중량과 지금까지의 최고 무게. achievedAt은 목표 이상을 처음 기록한 날. */
    public record ExerciseGoalProgress(Long exerciseId, String exerciseName, BigDecimal targetWeightKg,
                                       @Schema(nullable = true) BigDecimal bestWeightKg,
                                       @Schema(nullable = true) LocalDate achievedAt) {
    }
}
