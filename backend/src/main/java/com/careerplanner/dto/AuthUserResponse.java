package com.careerplanner.dto;

public record AuthUserResponse(
        Long id,
        String email,
        String nickname
) {
}
