package com.liftlog.user.application;

import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;
import com.liftlog.user.domain.Unit;
import com.liftlog.user.domain.User;
import com.liftlog.user.domain.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }

    @Transactional
    public User updateProfile(Long userId, String nickname, Unit unit) {
        User user = getUser(userId);
        user.updateProfile(nickname == null ? null : nickname.strip(), unit);
        return user;
    }
}
