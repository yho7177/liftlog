package com.liftlog.exercise.application;

import com.liftlog.exercise.domain.BodyPart;
import com.liftlog.exercise.domain.Exercise;
import com.liftlog.exercise.domain.ExerciseRepository;
import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;
import com.liftlog.user.domain.UserRepository;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;

    public List<Exercise> search(Long userId, String keyword, BodyPart bodyPart) {
        return exerciseRepository.searchAccessible(userId, bodyPart, likePattern(keyword));
    }

    @Transactional
    public Exercise create(Long userId, String name, BodyPart bodyPart) {
        String trimmed = name.strip();
        if (exerciseRepository.existsAccessibleByName(userId, trimmed)) {
            throw new BusinessException(ErrorCode.DUPLICATE_EXERCISE);
        }
        return exerciseRepository.save(Exercise.custom(trimmed, bodyPart, userRepository.getReferenceById(userId)));
    }

    /** 사용자가 쓸 수 있는 종목(기본 종목 또는 본인 종목)만 반환한다. */
    public Exercise getAccessible(Long userId, Long exerciseId) {
        return exerciseRepository.findById(exerciseId)
                .filter(e -> e.isAccessibleBy(userId))
                .orElseThrow(() -> new BusinessException(ErrorCode.EXERCISE_NOT_FOUND));
    }

    /** 여러 종목을 한 번에 조회한다. 하나라도 쓸 수 없는 종목이면 예외. */
    public Map<Long, Exercise> getAllAccessible(Long userId, Collection<Long> exerciseIds) {
        Set<Long> ids = Set.copyOf(exerciseIds);
        Map<Long, Exercise> exercises = exerciseRepository.findAllById(ids).stream()
                .filter(e -> e.isAccessibleBy(userId))
                .collect(Collectors.toMap(Exercise::getId, Function.identity()));
        if (exercises.size() != ids.size()) {
            throw new BusinessException(ErrorCode.EXERCISE_NOT_FOUND);
        }
        return exercises;
    }

    private static String likePattern(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return "%";
        }
        String escaped = keyword.strip().toLowerCase(Locale.ROOT)
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
        return "%" + escaped + "%";
    }
}
