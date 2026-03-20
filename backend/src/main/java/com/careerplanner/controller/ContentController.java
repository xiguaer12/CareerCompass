package com.careerplanner.controller;

import com.careerplanner.dto.ApiResponse;
import com.careerplanner.entity.ContentInfo;
import com.careerplanner.service.impl.ContentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/content")
public class ContentController {

    private final ContentService contentService;

    public ContentController(ContentService contentService) {
        this.contentService = contentService;
    }

    @GetMapping("/list")
    public ApiResponse<List<ContentInfo>> list(@RequestParam String track) {
        return ApiResponse.success(contentService.listByTrack(track));
    }

    @GetMapping("/detail/{id}")
    public ApiResponse<ContentInfo> detail(@PathVariable Long id) {
        return ApiResponse.success(contentService.getById(id));
    }
}

