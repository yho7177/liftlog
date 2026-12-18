package com.liftlog.workout.domain;

import com.liftlog.exercise.domain.Exercise;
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
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "workout_exercises")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class WorkoutExercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "workout_id")
    private Workout workout;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exercise_id")
    private Exercise exercise;

    @Column(nullable = false)
    private int orderNo;

    @OrderBy("setNo ASC")
    @OneToMany(mappedBy = "workoutExercise", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WorkoutSet> sets = new ArrayList<>();

    WorkoutExercise(Workout workout, Exercise exercise, int orderNo, List<SetSpec> setSpecs) {
        this.workout = workout;
        this.exercise = exercise;
        this.orderNo = orderNo;
        for (int i = 0; i < setSpecs.size(); i++) {
            SetSpec spec = setSpecs.get(i);
            sets.add(new WorkoutSet(this, i + 1, spec.weightKg(), spec.reps()));
        }
    }

    public List<WorkoutSet> getSets() {
        return Collections.unmodifiableList(sets);
    }

    public BigDecimal volume() {
        return sets.stream().map(WorkoutSet::volume).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
