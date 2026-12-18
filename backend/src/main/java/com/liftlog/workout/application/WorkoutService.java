package com.liftlog.workout.application;

import com.liftlog.exercise.domain.Exercise;
import com.liftlog.exercise.domain.ExerciseRepository;
import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;
import com.liftlog.user.domain.UserRepository;
import com.liftlog.workout.application.WorkoutCommand.ExerciseEntry;
import com.liftlog.workout.domain.Workout;
import com.liftlog.workout.domain.WorkoutRepository;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class WorkoutService {

    private final WorkoutRepository workoutRepository;
    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;

    @Transactional
    public WorkoutDetail create(Long userId, WorkoutCommand command) {
        Workout workout = Workout.create(
                userRepository.getReferenceById(userId), command.performedAt(), command.memo(), command.durationMin());
        addExercises(userId, workout, command.exercises());
        return WorkoutDetail.from(workoutRepository.save(workout));
    }

    public WorkoutDetail get(Long userId, Long workoutId) {
        return WorkoutDetail.from(findOwned(userId, workoutId));
    }

    /** 세션 정보와 종목, 세트를 요청 내용으로 전체 교체한다. */
    @Transactional
    public WorkoutDetail update(Long userId, Long workoutId, WorkoutCommand command) {
        Workout workout = findOwned(userId, workoutId);
        workout.update(command.performedAt(), command.memo(), command.durationMin());
        workout.clearExercises();
        addExercises(userId, workout, command.exercises());
        return WorkoutDetail.from(workout);
    }

    @Transactional
    public void delete(Long userId, Long workoutId) {
        workoutRepository.delete(findOwned(userId, workoutId));
    }

    public WorkoutPage list(Long userId, Long cursor, int size) {
        Limit limit = Limit.of(size + 1);
        List<Workout> rows = cursor == null
                ? workoutRepository.findLatest(userId, limit)
                : findAfter(userId, cursor, limit);
        boolean hasNext = rows.size() > size;
        List<Workout> items = hasNext ? rows.subList(0, size) : rows;
        Long nextCursor = hasNext ? items.getLast().getId() : null;
        return new WorkoutPage(items.stream().map(WorkoutDetail::from).toList(), nextCursor);
    }

    private Workout findOwned(Long userId, Long workoutId) {
        return workoutRepository.findById(workoutId)
                .filter(w -> w.isOwnedBy(userId))
                .orElseThrow(() -> new BusinessException(ErrorCode.WORKOUT_NOT_FOUND));
    }

    private List<Workout> findAfter(Long userId, Long cursor, Limit limit) {
        Workout cursorWorkout = findOwned(userId, cursor);
        return workoutRepository.findLatestAfter(userId, cursorWorkout.getPerformedAt(), cursorWorkout.getId(), limit);
    }

    private void addExercises(Long userId, Workout workout, List<ExerciseEntry> entries) {
        Set<Long> ids = entries.stream().map(ExerciseEntry::exerciseId).collect(Collectors.toSet());
        Map<Long, Exercise> exercises = exerciseRepository.findAllById(ids).stream()
                .filter(e -> e.isAccessibleBy(userId))
                .collect(Collectors.toMap(Exercise::getId, Function.identity()));
        if (exercises.size() != ids.size()) {
            throw new BusinessException(ErrorCode.EXERCISE_NOT_FOUND);
        }
        entries.forEach(entry -> workout.addExercise(exercises.get(entry.exerciseId()), entry.sets()));
    }
}
