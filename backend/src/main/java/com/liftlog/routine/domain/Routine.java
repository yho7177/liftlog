package com.liftlog.routine.domain;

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
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 루틴 템플릿 애그리거트 루트. 자주 하는 종목과 세트 구성을 저장해 새 기록의 초깃값으로 쓴다.
 * 기록(Workout)과는 참조 관계가 없어 루틴을 바꾸거나 지워도 기존 기록은 그대로다.
 */
@Getter
@Entity
@Table(name = "routines")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Routine extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, length = 50)
    private String name;

    @OrderBy("orderNo ASC")
    @OneToMany(mappedBy = "routine", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RoutineExercise> exercises = new ArrayList<>();

    private Routine(User user, String name) {
        this.user = user;
        this.name = name;
    }

    public static Routine create(User user, String name) {
        return new Routine(user, name);
    }

    public void rename(String name) {
        this.name = name;
    }

    public void addExercise(Exercise exercise, List<RoutineSetSpec> sets) {
        exercises.add(new RoutineExercise(this, exercise, exercises.size() + 1, sets));
    }

    /** 종목과 세트 전체 교체. 기존 행은 orphanRemoval로 삭제된다. */
    public void clearExercises() {
        exercises.clear();
    }

    public boolean isOwnedBy(Long userId) {
        return user.getId().equals(userId);
    }

    public List<RoutineExercise> getExercises() {
        return Collections.unmodifiableList(exercises);
    }
}
