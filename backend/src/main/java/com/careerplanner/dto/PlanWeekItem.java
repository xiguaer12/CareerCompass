package com.careerplanner.dto;

import java.util.List;

public record PlanWeekItem(
        String week,
        String focus,
        List<String> tasks
) {
}
