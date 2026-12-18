package com.liftlog.stats.application;

import io.swagger.v3.oas.annotations.media.Schema;
import com.liftlog.exercise.domain.BodyPart;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class StatsModels {

    private StatsModels() {
    }

    public enum Period {
        WEEK, MONTH
    }

    public enum ProgressRange {
        ONE_MONTH(1), THREE_MONTHS(3), ONE_YEAR(12);

        private final int months;

        ProgressRange(int months) {
            this.months = months;
        }

        public LocalDate startFrom(LocalDate today) {
            return today.minusMonths(months).plusDays(1);
        }
    }

    public record PersonalRecord(Long exerciseId, String exerciseName, BigDecimal weightKg, LocalDate achievedAt) {
    }

    public record Summary(long workoutCount, BigDecimal totalVolumeKg, int streakDays,
                          @Schema(nullable = true) PersonalRecord latestPr) {
    }

    public record VolumePoint(LocalDate periodStart, BigDecimal volumeKg) {
    }

    public record BodyPartShare(BodyPart bodyPart, BigDecimal volumeKg, double ratio) {
    }

    public record HeatmapDay(LocalDate date, BigDecimal volumeKg) {
    }

    public record ProgressPoint(LocalDate date, BigDecimal maxWeightKg, BigDecimal estimatedOneRepMaxKg) {
    }
}
