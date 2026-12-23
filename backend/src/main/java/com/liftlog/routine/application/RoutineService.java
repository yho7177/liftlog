package com.liftlog.routine.application;

import com.liftlog.exercise.application.ExerciseService;
import com.liftlog.exercise.domain.Exercise;
import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;
import com.liftlog.routine.application.RoutineCommand.ExerciseEntry;
import com.liftlog.routine.domain.Routine;
import com.liftlog.routine.domain.RoutineRepository;
import com.liftlog.user.domain.UserRepository;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class RoutineService {

    private final RoutineRepository routineRepository;
    private final ExerciseService exerciseService;
    private final UserRepository userRepository;

    public List<RoutineDetail> list(Long userId) {
        return routineRepository.findByUserIdOrderByNameAsc(userId).stream().map(RoutineDetail::from).toList();
    }

    public RoutineDetail get(Long userId, Long routineId) {
        return RoutineDetail.from(findOwned(userId, routineId));
    }

    @Transactional
    public RoutineDetail create(Long userId, RoutineCommand command) {
        String name = command.name().strip();
        requireUniqueName(userId, name, null);
        Routine routine = Routine.create(userRepository.getReferenceById(userId), name);
        addExercises(userId, routine, command.exercises());
        return RoutineDetail.from(routineRepository.save(routine));
    }

    /** 이름과 종목, 세트를 요청 내용으로 전체 교체한다. */
    @Transactional
    public RoutineDetail update(Long userId, Long routineId, RoutineCommand command) {
        Routine routine = findOwned(userId, routineId);
        String name = command.name().strip();
        requireUniqueName(userId, name, routineId);
        routine.rename(name);
        routine.clearExercises();
        addExercises(userId, routine, command.exercises());
        return RoutineDetail.from(routine);
    }

    @Transactional
    public void delete(Long userId, Long routineId) {
        routineRepository.delete(findOwned(userId, routineId));
    }

    private Routine findOwned(Long userId, Long routineId) {
        return routineRepository.findById(routineId)
                .filter(r -> r.isOwnedBy(userId))
                .orElseThrow(() -> new BusinessException(ErrorCode.ROUTINE_NOT_FOUND));
    }

    private void requireUniqueName(Long userId, String name, Long selfId) {
        routineRepository.findByUserIdAndName(userId, name)
                .filter(r -> !r.getId().equals(selfId))
                .ifPresent(r -> {
                    throw new BusinessException(ErrorCode.DUPLICATE_ROUTINE);
                });
    }

    private void addExercises(Long userId, Routine routine, List<ExerciseEntry> entries) {
        Map<Long, Exercise> exercises = exerciseService.getAllAccessible(
                userId, entries.stream().map(ExerciseEntry::exerciseId).toList());
        entries.forEach(entry -> routine.addExercise(exercises.get(entry.exerciseId()), entry.sets()));
    }
}
