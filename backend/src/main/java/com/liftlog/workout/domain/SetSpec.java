package com.liftlog.workout.domain;

import java.math.BigDecimal;

/** 세트 생성에 필요한 값 (무게 kg, 횟수). */
public record SetSpec(BigDecimal weightKg, int reps) {
}
