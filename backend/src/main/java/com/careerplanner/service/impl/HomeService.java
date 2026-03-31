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
                "heroTitle", "Career Compass V2",
                "heroSubtitle", "面向本科应届生的职业决策辅助平台",
                "summary", "从单次测评升级为三路径对比、主备方案判断和 30 天行动计划。",
                "spotlightStats", List.of(
                        Map.of("label", "重点模块", "value", "3 大路径"),
                        Map.of("label", "评估视角", "value", "对比 + 计划"),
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

