package com.liftlog.auth.application;

import com.liftlog.auth.domain.RefreshToken;
import com.liftlog.auth.domain.RefreshTokenRepository;
import com.liftlog.global.error.BusinessException;
import com.liftlog.global.error.ErrorCode;
import com.liftlog.user.domain.User;
import com.liftlog.user.domain.UserRepository;
import java.time.Clock;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenProvider tokenProvider;
    private final AuthProperties properties;
    private final Clock clock;

    public TokenPair signup(String email, String rawPassword, String nickname) {
        String normalizedEmail = normalize(email);
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BusinessException(ErrorCode.DUPLICATE_EMAIL);
        }
        User user = userRepository.save(User.create(normalizedEmail, passwordEncoder.encode(rawPassword), nickname.strip()));
        return issueTokens(user);
    }

    public TokenPair login(String email, String rawPassword) {
        User user = userRepository.findByEmail(normalize(email))
                .filter(u -> passwordEncoder.matches(rawPassword, u.getPasswordHash()))
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS));
        return issueTokens(user);
    }

    /** Refresh 토큰 회전: 사용한 토큰은 폐기하고 새 토큰을 발급한다. */
    public TokenPair refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN);
        }
        RefreshToken stored = refreshTokenRepository.findByTokenHash(TokenProvider.hash(rawRefreshToken))
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN));
        refreshTokenRepository.delete(stored);
        if (stored.isExpired(clock.instant())) {
            throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN);
        }
        return issueTokens(stored.getUser());
    }

    public void logout(String rawRefreshToken) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            refreshTokenRepository.deleteByTokenHash(TokenProvider.hash(rawRefreshToken));
        }
    }

    private TokenPair issueTokens(User user) {
        String refreshToken = tokenProvider.createRefreshToken();
        refreshTokenRepository.save(new RefreshToken(
                user, TokenProvider.hash(refreshToken), clock.instant().plus(properties.refreshTokenTtl())));
        return new TokenPair(
                tokenProvider.createAccessToken(user.getId()), properties.accessTokenTtl(),
                refreshToken, properties.refreshTokenTtl());
    }

    private static String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
