package com.liftlog.exercise.api;

import com.liftlog.exercise.api.ExerciseDtos.CreateExerciseRequest;
import com.liftlog.exercise.api.ExerciseDtos.ExerciseResponse;
import com.liftlog.exercise.application.ExerciseService;
import com.liftlog.exercise.domain.BodyPart;
import com.liftlog.global.security.CurrentUserId;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "exercise")
@RestController
@RequestMapping("/api/exercises")
@RequiredArgsConstructor
public class ExerciseController {

    private final ExerciseService exerciseService;

    @Operation(summary = "종목 검색 (기본 종목 + 내 종목)")
    @GetMapping
    public List<ExerciseResponse> search(@CurrentUserId Long userId,
                                         @RequestParam(required = false) String q,
                                         @RequestParam(required = false) BodyPart bodyPart) {
        return exerciseService.search(userId, q, bodyPart).stream().map(ExerciseResponse::from).toList();
    }

    @Operation(summary = "내 종목 추가")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExerciseResponse create(@CurrentUserId Long userId, @Valid @RequestBody CreateExerciseRequest request) {
        return ExerciseResponse.from(exerciseService.create(userId, request.name(), request.bodyPart()));
    }
}
