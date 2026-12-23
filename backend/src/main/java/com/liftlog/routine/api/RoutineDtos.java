package com.liftlog.routine.api;

import com.liftlog.routine.application.RoutineCommand;
import com.liftlog.routine.domain.RoutineSetSpec;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public final class RoutineDtos {

    private RoutineDtos() {
    }

    public record RoutineSetRequest(
            @Schema(nullable = true, description = "목표 무게. 생략하면 기록할 때 입력")
            @DecimalMin("0") @DecimalMax("9999.99") @Digits(integer = 4, fraction = 2) BigDecimal weightKg,
            @NotNull @Positive @Max(1000) Integer reps
    ) {
    }

    public record RoutineExerciseRequest(
            @NotNull Long exerciseId,
            @NotEmpty @Size(max = 50) List<@Valid @NotNull RoutineSetRequest> sets
    ) {
    }

    public record RoutineRequest(
            @NotBlank @Size(max = 50) String name,
            @NotEmpty @Size(max = 30) List<@Valid @NotNull RoutineExerciseRequest> exercises
    ) {

        public RoutineCommand toCommand() {
            return new RoutineCommand(name, exercises.stream()
                    .map(e -> new RoutineCommand.ExerciseEntry(e.exerciseId(), e.sets().stream()
                            .map(s -> new RoutineSetSpec(s.weightKg(), s.reps()))
                            .toList()))
                    .toList());
        }
    }
}
