package com.liftlog.workout.application;

import com.liftlog.workout.application.WorkoutDetail.ExerciseDetail;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** 저장(생성, 수정) 응답: 기록 상세 + 이번 저장으로 갱신된 개인 최고기록. */
public record SavedWorkout(
        Long id,
        LocalDate performedAt,
        @Schema(nullable = true) String memo,
        @Schema(nullable = true) Integer durationMin,
        BigDecimal totalVolumeKg,
        List<ExerciseDetail> exercises,
        List<NewRecord> newRecords
) {

    /** 이전 날짜까지의 최고 무게를 넘어선 종목. 첫 기록은 비교 대상이 없어 제외. */
    public record NewRecord(Long exerciseId, String exerciseName, BigDecimal weightKg, BigDecimal previousBestKg) {
    }

    static SavedWorkout of(WorkoutDetail detail, List<NewRecord> newRecords) {
        return new SavedWorkout(detail.id(), detail.performedAt(), detail.memo(), detail.durationMin(),
                detail.totalVolumeKg(), detail.exercises(), newRecords);
    }
}
