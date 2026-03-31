package com.careerplanner.controller;

import com.careerplanner.dto.ApiResponse;
import com.careerplanner.dto.ContentCardItem;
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
    public ApiResponse<List<ContentCardItem>> list(@RequestParam String track) {
        return ApiResponse.success(contentService.listByTrack(track));
    }

    @GetMapping("/detail/{id}")
    public ApiResponse<ContentCardItem> detail(@PathVariable Long id) {
        return ApiResponse.success(contentService.getById(id));
    }
}

