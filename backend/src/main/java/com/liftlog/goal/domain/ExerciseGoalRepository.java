package com.liftlog.goal.domain;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExerciseGoalRepository extends JpaRepository<ExerciseGoal, Long> {

    Optional<ExerciseGoal> findByUserIdAndExerciseId(Long userId, Long exerciseId);
}
