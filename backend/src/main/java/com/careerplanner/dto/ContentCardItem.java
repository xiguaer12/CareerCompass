package com.careerplanner.dto;

import java.time.LocalDate;

public record ContentCardItem(
        Long id,
        String track,
        String title,
        String summary,
        String body,
        Long sourceId,
        String sourceName,
        LocalDate publishedAt
) {
}

