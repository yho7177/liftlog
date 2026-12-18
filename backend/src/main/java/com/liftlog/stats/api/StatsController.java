package com.liftlog.stats.api;

import com.liftlog.global.security.CurrentUserId;
import com.liftlog.stats.application.StatsModels.BodyPartShare;
import com.liftlog.stats.application.StatsModels.HeatmapDay;
import com.liftlog.stats.application.StatsModels.Period;
import com.liftlog.stats.application.StatsModels.ProgressPoint;
import com.liftlog.stats.application.StatsModels.ProgressRange;
import com.liftlog.stats.application.StatsModels.Summary;
import com.liftlog.stats.application.StatsModels.VolumePoint;
import com.liftlog.stats.application.StatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "stats")
@Validated
@RestController
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @Operation(summary = "기간 요약 (운동 횟수, 총 볼륨, 연속 운동일, 최근 PR)")
    @GetMapping("/api/stats/summary")
    public Summary summary(@CurrentUserId Long userId,
                           @RequestParam LocalDate from, @RequestParam LocalDate to) {
        return statsService.summary(userId, from, to);
    }

    @Operation(summary = "주간 또는 월간 볼륨 추이 (빈 구간은 0)")
    @GetMapping("/api/stats/volume")
    public List<VolumePoint> volume(@CurrentUserId Long userId,
                                    @RequestParam(defaultValue = "week") String period,
                                    @RequestParam LocalDate from, @RequestParam LocalDate to) {
        return statsService.volume(userId, parsePeriod(period), from, to);
    }

    @Operation(summary = "부위별 볼륨 비중")
    @GetMapping("/api/stats/body-parts")
    public List<BodyPartShare> bodyParts(@CurrentUserId Long userId,
                                         @RequestParam LocalDate from, @RequestParam LocalDate to) {
        return statsService.bodyParts(userId, from, to);
    }

    @Operation(summary = "날짜별 운동량 (캘린더 히트맵)")
    @GetMapping("/api/stats/heatmap")
    public List<HeatmapDay> heatmap(@CurrentUserId Long userId,
                                    @RequestParam @Min(2000) @Max(2100) int year) {
        return statsService.heatmap(userId, year);
    }

    @Operation(summary = "종목별 날짜별 최고 무게, 추정 1RM 추이")
    @GetMapping("/api/exercises/{id}/progress")
    public List<ProgressPoint> progress(@CurrentUserId Long userId, @PathVariable Long id,
                                        @RequestParam(defaultValue = "3m") String range) {
        return statsService.progress(userId, id, parseRange(range));
    }

    private static Period parsePeriod(String value) {
        return switch (value) {
            case "week" -> Period.WEEK;
            case "month" -> Period.MONTH;
            default -> throw new InvalidParameterException("period");
        };
    }

    private static ProgressRange parseRange(String value) {
        return switch (value) {
            case "1m" -> ProgressRange.ONE_MONTH;
            case "3m" -> ProgressRange.THREE_MONTHS;
            case "1y" -> ProgressRange.ONE_YEAR;
            default -> throw new InvalidParameterException("range");
        };
    }
}
