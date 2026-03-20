package com.careerplanner.dto;

import java.util.List;
import java.util.Map;

public record AssessmentReportResponse(
        Long id,
        String recommendation,
        Map<String, Integer> scores,
        List<String> reasons,
        List<String> actionPlan,
        String narrative
) {
}

