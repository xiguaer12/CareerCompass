package com.careerplanner.controller;

import com.careerplanner.dto.ApiResponse;
import com.careerplanner.service.impl.StatsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/overview")
    public ApiResponse<Map<String, Object>> overview() {
        return ApiResponse.success(statsService.getOverview());
    }

    @GetMapping("/trend")
    public ApiResponse<Map<String, Object>> trend() {
        return ApiResponse.success(statsService.getTrend());
    }
}

