package com.liftlog.routine.application;

import com.liftlog.routine.domain.Routine;
import com.liftlog.routine.domain.RoutineExercise;
import com.liftlog.routine.domain.RoutineSet;
import com.liftlog.workout.application.WorkoutDetail.ExerciseInfo;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.util.List;

/** 트랜잭션 안에서 애그리거트를 읽어 만든 루틴 조회 모델. */
public record RoutineDetail(Long id, String name, List<RoutineExerciseDetail> exercises) {

    public record RoutineSetDetail(int setNo, @Schema(nullable = true) BigDecimal weightKg, int reps) {

        static RoutineSetDetail from(RoutineSet s) {
            return new RoutineSetDetail(s.getSetNo(), s.getWeightKg(), s.getReps());
        }
    }

    public record RoutineExerciseDetail(ExerciseInfo exercise, List<RoutineSetDetail> sets) {

        static RoutineExerciseDetail from(RoutineExercise re) {
            return new RoutineExerciseDetail(ExerciseInfo.from(re.getExercise()),
                    re.getSets().stream().map(RoutineSetDetail::from).toList());
        }
    }

    public static RoutineDetail from(Routine routine) {
        return new RoutineDetail(routine.getId(), routine.getName(),
                routine.getExercises().stream().map(RoutineExerciseDetail::from).toList());
    }
}
