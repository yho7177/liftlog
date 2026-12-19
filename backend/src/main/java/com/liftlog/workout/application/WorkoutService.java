package com.liftlog.workout.application;

import com.liftlog.exercise.domain.Exercise;
import com.liftlog.exercise.domain.ExerciseRepository;
import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;
import com.liftlog.user.domain.UserRepository;
import com.liftlog.workout.application.SavedWorkout.NewRecord;
import com.liftlog.workout.application.WorkoutCommand.ExerciseEntry;
import com.liftlog.workout.application.WorkoutDetail.SetDetail;
import com.liftlog.workout.domain.ExerciseBest;
import com.liftlog.workout.domain.Workout;
import com.liftlog.workout.domain.WorkoutRepository;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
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
    public SavedWorkout create(Long userId, WorkoutCommand command) {
        Workout workout = Workout.create(
                userRepository.getReferenceById(userId), command.performedAt(), command.memo(), command.durationMin());
        addExercises(userId, workout, command.exercises());
        return saved(userId, workoutRepository.save(workout));
    }

    public WorkoutDetail get(Long userId, Long workoutId) {
        return WorkoutDetail.from(findOwned(userId, workoutId));
    }

    /** 세션 정보와 종목, 세트를 요청 내용으로 전체 교체한다. */
    @Transactional
    public SavedWorkout update(Long userId, Long workoutId, WorkoutCommand command) {
        Workout workout = findOwned(userId, workoutId);
        workout.update(command.performedAt(), command.memo(), command.durationMin());
        workout.clearExercises();
        addExercises(userId, workout, command.exercises());
        return saved(userId, workout);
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

    /** 종목별 이번 기록 최고 무게가 이전 날짜까지의 최고 무게보다 높으면 개인 최고기록 갱신으로 본다. */
    private SavedWorkout saved(Long userId, Workout workout) {
        WorkoutDetail detail = WorkoutDetail.from(workout);
        Map<Long, BigDecimal> previousBest = workoutRepository.findBestWeightsBefore(
                        userId, workout.getPerformedAt(), workout.getId(),
                        detail.exercises().stream().map(e -> e.exercise().id()).toList())
                .stream()
                .collect(Collectors.toMap(ExerciseBest::exerciseId, ExerciseBest::maxWeightKg));
        List<NewRecord> newRecords = detail.exercises().stream()
                .flatMap(e -> {
                    BigDecimal best = e.sets().stream().map(SetDetail::weightKg).max(Comparator.naturalOrder()).orElseThrow();
                    BigDecimal previous = previousBest.get(e.exercise().id());
                    return previous != null && best.compareTo(previous) > 0
                            ? Stream.of(new NewRecord(e.exercise().id(), e.exercise().name(), best, previous))
                            : Stream.empty();
                })
                .toList();
        return SavedWorkout.of(detail, newRecords);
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
