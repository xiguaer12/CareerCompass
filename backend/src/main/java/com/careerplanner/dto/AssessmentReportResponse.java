package com.careerplanner.dto;

import java.util.List;
import java.util.Map;

public record AssessmentReportResponse(
        Long id,
        String recommendation,
        String secondaryRecommendation,
        String summaryHeadline,
        Map<String, Integer> scores,
        List<String> reasons,
        List<String> actionPlan,
        List<TrackComparisonItem> comparisonCards,
        List<PlanWeekItem> monthlyPlan,
        List<String> nextMilestones,
        String narrative,
        String createdAt
) {
}

