package com.careerplanner.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.careerplanner.dto.AuthLoginRequest;
import com.careerplanner.dto.AuthRegisterRequest;
import com.careerplanner.dto.AuthSessionResponse;
import com.careerplanner.dto.AuthUserResponse;
import com.careerplanner.entity.AppUser;
import com.careerplanner.entity.AuthSession;
import com.careerplanner.mapper.AppUserMapper;
import com.careerplanner.mapper.AuthSessionMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private static final String USER_ROLE = "USER";
    private static final String BEARER_PREFIX = "Bearer ";

    private final AppUserMapper appUserMapper;
    private final AuthSessionMapper authSessionMapper;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            AppUserMapper appUserMapper,
            AuthSessionMapper authSessionMapper,
            PasswordEncoder passwordEncoder
    ) {
        this.appUserMapper = appUserMapper;
        this.authSessionMapper = authSessionMapper;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthSessionResponse register(AuthRegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        if (findByEmail(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "email already registered");
        }

        AppUser user = new AppUser();
        user.setNickname(request.nickname().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(USER_ROLE);
        user.setCreatedAt(LocalDateTime.now());
        appUserMapper.insert(user);

        return createSession(user);
    }

    public AuthSessionResponse login(AuthLoginRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        AppUser user = findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid email or password"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid email or password");
        }
        return createSession(user);
    }

    public AuthUserResponse me(HttpServletRequest request) {
        return toUserResponse(requireUser(request));
    }

    public void logout(HttpServletRequest request) {
        extractBearerToken(request).ifPresent(token ->
                authSessionMapper.delete(new QueryWrapper<AuthSession>().lambda().eq(AuthSession::getToken, token))
        );
    }

    public AppUser requireUser(HttpServletRequest request) {
        return resolveUser(request)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "login required"));
    }

    public Optional<AppUser> resolveUser(HttpServletRequest request) {
        Optional<String> token = extractBearerToken(request);
        if (token.isEmpty()) {
            return Optional.empty();
        }

        AuthSession session = authSessionMapper.selectOne(new LambdaQueryWrapper<AuthSession>()
                .eq(AuthSession::getToken, token.get())
                .last("limit 1"));
        if (session == null) {
            return Optional.empty();
        }

        if (session.getExpiresAt() != null && session.getExpiresAt().isBefore(LocalDateTime.now())) {
            authSessionMapper.deleteById(session.getId());
            return Optional.empty();
        }

        return Optional.ofNullable(appUserMapper.selectById(session.getUserId()));
    }

    private Optional<AppUser> findByEmail(String email) {
        return Optional.ofNullable(appUserMapper.selectOne(new LambdaQueryWrapper<AppUser>()
                .eq(AppUser::getEmail, email)
                .last("limit 1")));
    }

    private AuthSessionResponse createSession(AppUser user) {
        AuthSession session = new AuthSession();
        session.setUserId(user.getId());
        session.setToken(UUID.randomUUID().toString());
        session.setCreatedAt(LocalDateTime.now());
        session.setExpiresAt(LocalDateTime.now().plusDays(30));
        authSessionMapper.insert(session);
        return new AuthSessionResponse(session.getToken(), toUserResponse(user));
    }

    private AuthUserResponse toUserResponse(AppUser user) {
        return new AuthUserResponse(user.getId(), user.getEmail(), user.getNickname());
    }

    private Optional<String> extractBearerToken(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            return Optional.empty();
        }
        String token = header.substring(BEARER_PREFIX.length()).trim();
        return token.isEmpty() ? Optional.empty() : Optional.of(token);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
