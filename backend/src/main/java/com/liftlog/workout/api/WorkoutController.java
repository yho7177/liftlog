package com.liftlog.workout.api;

import com.liftlog.global.security.CurrentUserId;
import com.liftlog.workout.api.WorkoutDtos.WorkoutRequest;
import com.liftlog.workout.application.SavedWorkout;
import com.liftlog.workout.application.WorkoutDetail;
import com.liftlog.workout.application.WorkoutPage;
import com.liftlog.workout.application.WorkoutService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "workout")
@Validated
@RestController
@RequestMapping("/api/workouts")
@RequiredArgsConstructor
public class WorkoutController {

    private final WorkoutService workoutService;

    @Operation(summary = "기록 목록 (커서 페이징, 최신순)")
    @GetMapping
    public WorkoutPage list(@CurrentUserId Long userId,
                                    @RequestParam(required = false) Long cursor,
                                    @RequestParam(defaultValue = "20") @Min(1) @Max(50) int size) {
        return workoutService.list(userId, cursor, size);
    }

    @Operation(summary = "운동 기록 저장 (세션 + 종목 + 세트 일괄)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavedWorkout create(@CurrentUserId Long userId, @Valid @RequestBody WorkoutRequest request) {
        return workoutService.create(userId, request.toCommand());
    }

    @Operation(summary = "기록 상세")
    @GetMapping("/{id}")
    public WorkoutDetail get(@CurrentUserId Long userId, @PathVariable Long id) {
        return workoutService.get(userId, id);
    }

    @Operation(summary = "기록 전체 수정")
    @PutMapping("/{id}")
    public SavedWorkout update(@CurrentUserId Long userId, @PathVariable Long id,
                                  @Valid @RequestBody WorkoutRequest request) {
        return workoutService.update(userId, id, request.toCommand());
    }

    @Operation(summary = "기록 삭제")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@CurrentUserId Long userId, @PathVariable Long id) {
        workoutService.delete(userId, id);
    }
}
