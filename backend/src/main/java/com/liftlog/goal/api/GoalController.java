package com.liftlog.goal.api;

import com.liftlog.global.security.CurrentUserId;
import com.liftlog.goal.api.GoalDtos.ExerciseGoalRequest;
import com.liftlog.goal.api.GoalDtos.WeeklyGoalRequest;
import com.liftlog.goal.application.GoalModels.GoalOverview;
import com.liftlog.goal.application.GoalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "goal")
@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
public class GoalController {

    private final GoalService goalService;

    @Operation(summary = "내 목표와 달성 현황 (이번 주 운동 횟수, 종목별 최고 무게)")
    @GetMapping
    public GoalOverview overview(@CurrentUserId Long userId) {
        return goalService.overview(userId);
    }

    @Operation(summary = "주간 운동 횟수 목표 설정")
    @PutMapping("/weekly")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setWeekly(@CurrentUserId Long userId, @Valid @RequestBody WeeklyGoalRequest request) {
        goalService.setWeekly(userId, request.targetCount());
    }

    @Operation(summary = "주간 운동 횟수 목표 해제")
    @DeleteMapping("/weekly")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearWeekly(@CurrentUserId Long userId) {
        goalService.clearWeekly(userId);
    }

    @Operation(summary = "종목별 목표 중량 설정 (이미 있으면 변경)")
    @PutMapping("/exercises/{exerciseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setExerciseGoal(@CurrentUserId Long userId, @PathVariable Long exerciseId,
                                @Valid @RequestBody ExerciseGoalRequest request) {
        goalService.setExerciseGoal(userId, exerciseId, request.targetWeightKg());
    }

    @Operation(summary = "종목별 목표 중량 삭제")
    @DeleteMapping("/exercises/{exerciseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExerciseGoal(@CurrentUserId Long userId, @PathVariable Long exerciseId) {
        goalService.deleteExerciseGoal(userId, exerciseId);
    }
}
