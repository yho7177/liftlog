package com.liftlog.workout.application;

import java.util.List;

public record WorkoutPage(List<WorkoutDetail> items, Long nextCursor) {
}
