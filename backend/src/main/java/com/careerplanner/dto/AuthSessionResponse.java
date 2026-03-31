package com.careerplanner.dto;

public record AuthSessionResponse(
        String token,
        AuthUserResponse user
) {
}
