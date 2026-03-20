package com.careerplanner.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record AssessmentSubmitRequest(
        @NotBlank String majorCategory,
        @NotBlank String schoolTier,
        @Min(1) @Max(5) int academicReadiness,
        @Min(1) @Max(5) int englishLevel,
        @Min(1) @Max(5) int familyPressure,
        @Min(1) @Max(5) int cityFlexibility,
        @Min(1) @Max(5) int stabilityPreference,
        @Min(1) @Max(5) int incomePreference,
        @Min(1) @Max(5) int examTolerance,
        @Min(1) @Max(5) int internshipExperience
) {
}

