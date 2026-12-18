package com.liftlog.workout.application;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

public record WorkoutPage(List<WorkoutDetail> items, @Schema(nullable = true) Long nextCursor) {
}
