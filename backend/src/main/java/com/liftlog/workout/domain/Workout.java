package com.liftlog.workout.domain;

import com.liftlog.exercise.domain.Exercise;
import com.liftlog.global.entity.BaseTimeEntity;
import com.liftlog.user.domain.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 운동 세션 애그리거트 루트. 종목(WorkoutExercise)과 세트(WorkoutSet)는 세션을 통해서만 변경한다.
 */
@Getter
@Entity
@Table(name = "workouts")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Workout extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private LocalDate performedAt;

    @Column(length = 500)
    private String memo;

    private Integer durationMin;

    @OrderBy("orderNo ASC")
    @OneToMany(mappedBy = "workout", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WorkoutExercise> exercises = new ArrayList<>();

    private Workout(User user, LocalDate performedAt, String memo, Integer durationMin) {
        this.user = user;
        this.performedAt = performedAt;
        this.memo = memo;
        this.durationMin = durationMin;
    }

    public static Workout create(User user, LocalDate performedAt, String memo, Integer durationMin) {
        return new Workout(user, performedAt, memo, durationMin);
    }

    public void addExercise(Exercise exercise, List<SetSpec> sets) {
        exercises.add(new WorkoutExercise(this, exercise, exercises.size() + 1, sets));
    }

    public void update(LocalDate performedAt, String memo, Integer durationMin) {
        this.performedAt = performedAt;
        this.memo = memo;
        this.durationMin = durationMin;
    }

    /** 종목과 세트 전체 교체. 기존 행은 orphanRemoval로 삭제된다. */
    public void clearExercises() {
        exercises.clear();
    }

    public boolean isOwnedBy(Long userId) {
        return user.getId().equals(userId);
    }

    public List<WorkoutExercise> getExercises() {
        return Collections.unmodifiableList(exercises);
    }

    public BigDecimal totalVolume() {
        return exercises.stream().map(WorkoutExercise::volume).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
