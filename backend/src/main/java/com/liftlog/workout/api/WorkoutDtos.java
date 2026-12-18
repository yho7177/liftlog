package com.liftlog.workout.api;

import com.liftlog.workout.application.WorkoutCommand;
import com.liftlog.workout.domain.SetSpec;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class WorkoutDtos {

    private WorkoutDtos() {
    }

    public record SetRequest(
            @NotNull @DecimalMin("0") @DecimalMax("9999.99") @Digits(integer = 4, fraction = 2) BigDecimal weightKg,
            @NotNull @Positive @Max(1000) Integer reps
    ) {
    }

    public record ExerciseEntryRequest(
            @NotNull Long exerciseId,
            @NotEmpty @Size(max = 50) List<@Valid @NotNull SetRequest> sets
    ) {
    }

    public record WorkoutRequest(
            @NotNull LocalDate performedAt,
            @Size(max = 500) String memo,
            @PositiveOrZero @Max(1440) Integer durationMin,
            @NotEmpty @Size(max = 30) List<@Valid @NotNull ExerciseEntryRequest> exercises
    ) {

        public WorkoutCommand toCommand() {
            return new WorkoutCommand(performedAt, memo, durationMin, exercises.stream()
                    .map(e -> new WorkoutCommand.ExerciseEntry(e.exerciseId(), e.sets().stream()
                            .map(s -> new SetSpec(s.weightKg(), s.reps()))
                            .toList()))
                    .toList());
        }
    }
}
