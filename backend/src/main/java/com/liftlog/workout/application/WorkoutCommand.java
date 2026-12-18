package com.liftlog.workout.application;

import com.liftlog.workout.domain.SetSpec;
import java.time.LocalDate;
import java.util.List;

public record WorkoutCommand(LocalDate performedAt, String memo, Integer durationMin, List<ExerciseEntry> exercises) {

    public record ExerciseEntry(Long exerciseId, List<SetSpec> sets) {
    }
}
