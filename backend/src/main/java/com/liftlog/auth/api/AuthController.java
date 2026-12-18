package com.liftlog.auth.api;

import com.liftlog.auth.api.AuthDtos.LoginRequest;
import com.liftlog.auth.api.AuthDtos.SignupRequest;
import com.liftlog.auth.api.AuthDtos.TokenResponse;
import com.liftlog.auth.application.AuthProperties;
import com.liftlog.auth.application.AuthService;
import com.liftlog.auth.application.TokenPair;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "auth")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    public static final String REFRESH_COOKIE = "refresh_token";
    private static final String COOKIE_PATH = "/api/auth";

    private final AuthService authService;
    private final AuthProperties properties;

    @Operation(summary = "회원가입")
    @PostMapping("/signup")
    public ResponseEntity<TokenResponse> signup(@Valid @RequestBody SignupRequest request) {
        TokenPair tokens = authService.signup(request.email(), request.password(), request.nickname());
        return withTokens(ResponseEntity.status(HttpStatus.CREATED), tokens);
    }

    @Operation(summary = "로그인 (Refresh 토큰은 HttpOnly 쿠키로 발급)")
    @PostMapping("/login")
    public ResponseEntity<TokenResponse> login(@Valid @RequestBody LoginRequest request) {
        return withTokens(ResponseEntity.ok(), authService.login(request.email(), request.password()));
    }

    @Operation(summary = "Access 토큰 재발급 (Refresh 토큰 회전)")
    @PostMapping("/refresh")
    public ResponseEntity<TokenResponse> refresh(
            @CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken) {
        return withTokens(ResponseEntity.ok(), authService.refresh(refreshToken));
    }

    @Operation(summary = "로그아웃")
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken) {
        authService.logout(refreshToken);
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString())
                .build();
    }

    private ResponseEntity<TokenResponse> withTokens(ResponseEntity.BodyBuilder builder, TokenPair tokens) {
        return builder
                .header(HttpHeaders.SET_COOKIE, refreshCookie(tokens.refreshToken(), tokens.refreshTokenTtl()).toString())
                .body(new TokenResponse(tokens.accessToken(), tokens.accessTokenTtl().toSeconds()));
    }

    private ResponseCookie refreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)
                .secure(properties.cookieSecure())
                .sameSite(properties.cookieSameSite())
                .path(COOKIE_PATH)
                .maxAge(maxAge)
                .build();
    }
}
