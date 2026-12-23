package com.liftlog.goal.api;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public final class GoalDtos {

    private GoalDtos() {
    }

    public record WeeklyGoalRequest(@NotNull @Positive @Max(14) Integer targetCount) {
    }

    public record ExerciseGoalRequest(
            @NotNull @Positive @DecimalMax("9999.99") @Digits(integer = 4, fraction = 2) BigDecimal targetWeightKg
    ) {
    }
}
