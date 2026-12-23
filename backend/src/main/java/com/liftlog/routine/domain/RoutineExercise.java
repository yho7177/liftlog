package com.liftlog.routine.domain;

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
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "routine_exercises")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RoutineExercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "routine_id")
    private Routine routine;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exercise_id")
    private Exercise exercise;

    @Column(nullable = false)
    private int orderNo;

    @OrderBy("setNo ASC")
    @OneToMany(mappedBy = "routineExercise", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RoutineSet> sets = new ArrayList<>();

    RoutineExercise(Routine routine, Exercise exercise, int orderNo, List<RoutineSetSpec> setSpecs) {
        this.routine = routine;
        this.exercise = exercise;
        this.orderNo = orderNo;
        for (int i = 0; i < setSpecs.size(); i++) {
            RoutineSetSpec spec = setSpecs.get(i);
            sets.add(new RoutineSet(this, i + 1, spec.weightKg(), spec.reps()));
        }
    }

    public List<RoutineSet> getSets() {
        return Collections.unmodifiableList(sets);
    }
}
