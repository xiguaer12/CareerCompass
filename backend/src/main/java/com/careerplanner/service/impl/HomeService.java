package com.careerplanner.service.impl;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class HomeService {

    private final ContentService contentService;

    public HomeService(ContentService contentService) {
        this.contentService = contentService;
    }

    public Map<String, Object> buildHomePayload() {
        return Map.of(
                "heroTitle", "Career Compass",
                "heroSubtitle", "面向本科应届生的职业路径规划平台",
                "summary", "用权威信息、结构化问卷和可解释报告，帮助学生在考公、考研和就业之间做出更稳的选择。",
                "spotlightStats", List.of(
                        Map.of("label", "重点模块", "value", "3 大路径"),
                        Map.of("label", "问卷长度", "value", "10 题"),
                        Map.of("label", "数据更新", "value", "按月")
                ),
                "featuredContent", contentService.featured(),
                "timeline", List.of(
                        Map.of("month", "3 月", "title", "春招与调剂并行", "detail", "学生需要同时保留就业与升学备选。"),
                        Map.of("month", "6 月", "title", "毕业节点决策", "detail", "适合根据结果做最终去向确认。"),
                        Map.of("month", "10 月", "title", "秋招与国考报名", "detail", "高密度决策期，要控制信息焦虑。")
                )
        );
    }
}

