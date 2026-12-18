package com.liftlog.exercise.api;

import com.liftlog.exercise.domain.BodyPart;
import com.liftlog.exercise.domain.Exercise;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class ExerciseDtos {

    private ExerciseDtos() {
    }

    public record ExerciseResponse(Long id, String name, BodyPart bodyPart, boolean custom) {

        public static ExerciseResponse from(Exercise exercise) {
            return new ExerciseResponse(exercise.getId(), exercise.getName(), exercise.getBodyPart(), exercise.isCustom());
        }
    }

    public record CreateExerciseRequest(@NotBlank @Size(max = 100) String name, @NotNull BodyPart bodyPart) {
    }
}
