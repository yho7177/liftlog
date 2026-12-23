package com.liftlog.routine.api;

import com.liftlog.global.security.CurrentUserId;
import com.liftlog.routine.api.RoutineDtos.RoutineRequest;
import com.liftlog.routine.application.RoutineDetail;
import com.liftlog.routine.application.RoutineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "routine")
@RestController
@RequestMapping("/api/routines")
@RequiredArgsConstructor
public class RoutineController {

    private final RoutineService routineService;

    @Operation(summary = "내 루틴 전체 (이름순)")
    @GetMapping
    public List<RoutineDetail> list(@CurrentUserId Long userId) {
        return routineService.list(userId);
    }

    @Operation(summary = "루틴 저장 (종목 + 세트 일괄)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoutineDetail create(@CurrentUserId Long userId, @Valid @RequestBody RoutineRequest request) {
        return routineService.create(userId, request.toCommand());
    }

    @Operation(summary = "루틴 상세")
    @GetMapping("/{id}")
    public RoutineDetail get(@CurrentUserId Long userId, @PathVariable Long id) {
        return routineService.get(userId, id);
    }

    @Operation(summary = "루틴 전체 수정")
    @PutMapping("/{id}")
    public RoutineDetail update(@CurrentUserId Long userId, @PathVariable Long id,
                                @Valid @RequestBody RoutineRequest request) {
        return routineService.update(userId, id, request.toCommand());
    }

    @Operation(summary = "루틴 삭제")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@CurrentUserId Long userId, @PathVariable Long id) {
        routineService.delete(userId, id);
    }
}
