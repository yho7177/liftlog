package com.liftlog.routine.domain;

import java.math.BigDecimal;

/** 루틴 세트 생성에 필요한 값. weightKg가 null이면 무게 미지정. */
public record RoutineSetSpec(BigDecimal weightKg, int reps) {
}
