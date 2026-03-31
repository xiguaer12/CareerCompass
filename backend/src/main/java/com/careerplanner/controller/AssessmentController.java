package com.careerplanner.controller;

import com.careerplanner.dto.ApiResponse;
import com.careerplanner.dto.AssessmentReportResponse;
import com.careerplanner.dto.AssessmentSubmitRequest;
import com.careerplanner.dto.ReportHistoryItem;
import com.careerplanner.service.impl.AuthService;
import com.careerplanner.service.impl.AssessmentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class AssessmentController {

    private final AssessmentService assessmentService;
    private final AuthService authService;

    public AssessmentController(AssessmentService assessmentService, AuthService authService) {
        this.assessmentService = assessmentService;
        this.authService = authService;
    }

    @PostMapping("/assessment/submit")
    public ApiResponse<AssessmentReportResponse> submit(
            @Valid @RequestBody AssessmentSubmitRequest request,
            HttpServletRequest httpServletRequest
    ) {
        Long userId = authService.resolveUser(httpServletRequest).map(user -> user.getId()).orElse(null);
        return ApiResponse.success(assessmentService.submit(request, userId));
    }

    @GetMapping("/assessment/result/{id}")
    public ApiResponse<AssessmentReportResponse> result(@PathVariable Long id, HttpServletRequest request) {
        Long userId = authService.resolveUser(request).map(user -> user.getId()).orElse(null);
        return ApiResponse.success(assessmentService.getReport(id, userId));
    }

    @GetMapping("/report/{id}")
    public ApiResponse<AssessmentReportResponse> report(@PathVariable Long id, HttpServletRequest request) {
        Long userId = authService.resolveUser(request).map(user -> user.getId()).orElse(null);
        return ApiResponse.success(assessmentService.getReport(id, userId));
    }

    @GetMapping("/assessment/history")
    public ApiResponse<List<ReportHistoryItem>> history(HttpServletRequest request) {
        Long userId = authService.requireUser(request).getId();
        return ApiResponse.success(assessmentService.listHistory(userId));
    }
}
