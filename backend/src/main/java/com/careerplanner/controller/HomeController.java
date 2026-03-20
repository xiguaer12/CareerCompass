package com.careerplanner.controller;

import com.careerplanner.dto.ApiResponse;
import com.careerplanner.service.impl.HomeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/home")
public class HomeController {

    private final HomeService homeService;

    public HomeController(HomeService homeService) {
        this.homeService = homeService;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> home() {
        return ApiResponse.success(homeService.buildHomePayload());
    }
}

