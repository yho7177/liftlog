package com.liftlog.user.api;

import com.liftlog.global.security.CurrentUserId;
import com.liftlog.user.api.UserDtos.UpdateUserRequest;
import com.liftlog.user.api.UserDtos.UserResponse;
import com.liftlog.user.application.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "user")
@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {

    private final UserService userService;

    @Operation(summary = "내 정보")
    @GetMapping
    public UserResponse me(@CurrentUserId Long userId) {
        return UserResponse.from(userService.getUser(userId));
    }

    @Operation(summary = "닉네임, 단위 변경")
    @PatchMapping
    public UserResponse update(@CurrentUserId Long userId, @Valid @RequestBody UpdateUserRequest request) {
        return UserResponse.from(userService.updateProfile(userId, request.nickname(), request.unit()));
    }
}
