package com.liftlog.goal.domain;

import com.liftlog.exercise.domain.Exercise;
import com.liftlog.global.entity.BaseTimeEntity;
import com.liftlog.user.domain.User;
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

/** 종목별 목표 중량. 사용자와 종목마다 하나만 둔다. */
@Getter
@Entity
@Table(name = "exercise_goals")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ExerciseGoal extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exercise_id")
    private Exercise exercise;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal targetWeightKg;

    private ExerciseGoal(User user, Exercise exercise, BigDecimal targetWeightKg) {
        this.user = user;
        this.exercise = exercise;
        this.targetWeightKg = targetWeightKg;
    }

    public static ExerciseGoal create(User user, Exercise exercise, BigDecimal targetWeightKg) {
        return new ExerciseGoal(user, exercise, targetWeightKg);
    }

    public void changeTarget(BigDecimal targetWeightKg) {
        this.targetWeightKg = targetWeightKg;
    }
}
