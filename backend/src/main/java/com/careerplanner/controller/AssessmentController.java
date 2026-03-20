package com.careerplanner.controller;

import com.careerplanner.dto.ApiResponse;
import com.careerplanner.dto.AssessmentReportResponse;
import com.careerplanner.dto.AssessmentSubmitRequest;
import com.careerplanner.service.impl.AssessmentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AssessmentController {

    private final AssessmentService assessmentService;

    public AssessmentController(AssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @PostMapping("/assessment/submit")
    public ApiResponse<AssessmentReportResponse> submit(@Valid @RequestBody AssessmentSubmitRequest request) {
        return ApiResponse.success(assessmentService.submit(request));
    }

    @GetMapping("/assessment/result/{id}")
    public ApiResponse<AssessmentReportResponse> result(@PathVariable Long id) {
        return ApiResponse.success(assessmentService.getReport(id));
    }

    @GetMapping("/report/{id}")
    public ApiResponse<AssessmentReportResponse> report(@PathVariable Long id) {
        return ApiResponse.success(assessmentService.getReport(id));
    }
}

