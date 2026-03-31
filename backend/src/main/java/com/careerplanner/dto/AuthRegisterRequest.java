package com.careerplanner.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AuthRegisterRequest(
        @NotBlank @Size(max = 32) String nickname,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, max = 64) String password
) {
}
