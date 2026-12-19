package com.liftlog.workout.domain;

import java.math.BigDecimal;

/** 종목별 최고 무게 집계 결과. */
public record ExerciseBest(Long exerciseId, BigDecimal maxWeightKg) {
}
