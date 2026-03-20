package com.careerplanner.controller;

import com.careerplanner.dto.ApiResponse;
import com.careerplanner.entity.ContentInfo;
import com.careerplanner.entity.RuleConfig;
import com.careerplanner.entity.StatsSnapshot;
import com.careerplanner.service.impl.AdminService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/content/save")
    public ApiResponse<ContentInfo> saveContent(@RequestBody ContentInfo contentInfo) {
        return ApiResponse.success(adminService.saveContent(contentInfo));
    }

    @PostMapping("/stats/import")
    public ApiResponse<StatsSnapshot> saveStats(@RequestBody StatsSnapshot statsSnapshot) {
        return ApiResponse.success(adminService.importSnapshot(statsSnapshot));
    }

    @PostMapping("/rule/save")
    public ApiResponse<RuleConfig> saveRule(@RequestBody RuleConfig ruleConfig) {
        return ApiResponse.success(adminService.saveRule(ruleConfig));
    }
}

