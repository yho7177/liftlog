package com.liftlog.routine.domain;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoutineRepository extends JpaRepository<Routine, Long> {

    List<Routine> findByUserIdOrderByNameAsc(Long userId);

    Optional<Routine> findByUserIdAndName(Long userId, String name);
}
