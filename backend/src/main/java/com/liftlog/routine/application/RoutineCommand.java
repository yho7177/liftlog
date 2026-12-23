package com.liftlog.routine.application;

import com.liftlog.routine.domain.RoutineSetSpec;
import java.util.List;

public record RoutineCommand(String name, List<ExerciseEntry> exercises) {

    public record ExerciseEntry(Long exerciseId, List<RoutineSetSpec> sets) {
    }
}
