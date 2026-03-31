package com.careerplanner.dto;

public record ReportHistoryItem(
        Long id,
        String recommendation,
        String secondaryRecommendation,
        String summaryHeadline,
        String createdAt
) {
}
