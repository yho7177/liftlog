package com.liftlog.routine.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "routine_sets")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RoutineSet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "routine_exercise_id")
    private RoutineExercise routineExercise;

    @Column(nullable = false)
    private int setNo;

    /** 목표 무게. null이면 미지정. */
    @Column(precision = 6, scale = 2)
    private BigDecimal weightKg;

    @Column(nullable = false)
    private int reps;

    RoutineSet(RoutineExercise routineExercise, int setNo, BigDecimal weightKg, int reps) {
        this.routineExercise = routineExercise;
        this.setNo = setNo;
        this.weightKg = weightKg;
        this.reps = reps;
    }
}
