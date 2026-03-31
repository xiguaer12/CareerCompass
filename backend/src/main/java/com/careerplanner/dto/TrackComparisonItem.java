package com.careerplanner.dto;

import java.util.List;

public record TrackComparisonItem(
        String key,
        String label,
        int score,
        String matchLevel,
        String fitSummary,
        String effortLevel,
        String cycleLabel,
        String certaintyLabel,
        String upsideLabel,
        String cityFreedomLabel,
        List<String> strengths,
        List<String> cautions
) {
}

