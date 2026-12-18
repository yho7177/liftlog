package com.liftlog.user.api;

import com.liftlog.user.domain.Unit;
import com.liftlog.user.domain.User;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class UserDtos {

    private UserDtos() {
    }

    public record UserResponse(Long id, String email, String nickname, Unit unit) {

        public static UserResponse from(User user) {
            return new UserResponse(user.getId(), user.getEmail(), user.getNickname(), user.getUnit());
        }
    }

    public record UpdateUserRequest(
            @Size(min = 1, max = 50) @Pattern(regexp = ".*\\S.*", message = "공백만 입력할 수 없습니다.") String nickname,
            Unit unit
    ) {
    }
}
