package com.liftlog.workout.application;

import io.swagger.v3.oas.annotations.media.Schema;
import com.liftlog.exercise.domain.BodyPart;
import com.liftlog.exercise.domain.Exercise;
import com.liftlog.workout.domain.Workout;
import com.liftlog.workout.domain.WorkoutExercise;
import com.liftlog.workout.domain.WorkoutSet;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** 트랜잭션 안에서 애그리거트를 읽어 만든 운동 기록 조회 모델. */
public record WorkoutDetail(
        Long id,
        LocalDate performedAt,
        @Schema(nullable = true) String memo,
        @Schema(nullable = true) Integer durationMin,
        BigDecimal totalVolumeKg,
        List<ExerciseDetail> exercises
) {

    public record ExerciseInfo(Long id, String name, BodyPart bodyPart, boolean custom) {

        public static ExerciseInfo from(Exercise e) {
            return new ExerciseInfo(e.getId(), e.getName(), e.getBodyPart(), e.isCustom());
        }
    }

    public record SetDetail(int setNo, BigDecimal weightKg, int reps) {

        static SetDetail from(WorkoutSet s) {
            return new SetDetail(s.getSetNo(), s.getWeightKg(), s.getReps());
        }
    }

    public record ExerciseDetail(ExerciseInfo exercise, List<SetDetail> sets) {

        static ExerciseDetail from(WorkoutExercise we) {
            return new ExerciseDetail(ExerciseInfo.from(we.getExercise()), we.getSets().stream().map(SetDetail::from).toList());
        }
    }

    public static WorkoutDetail from(Workout w) {
        return new WorkoutDetail(w.getId(), w.getPerformedAt(), w.getMemo(), w.getDurationMin(), w.totalVolume(),
                w.getExercises().stream().map(ExerciseDetail::from).toList());
    }
}
