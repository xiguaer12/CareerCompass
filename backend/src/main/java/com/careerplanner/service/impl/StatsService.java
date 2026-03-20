package com.careerplanner.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.careerplanner.entity.StatsSnapshot;
import com.careerplanner.entity.TrendAnalysis;
import com.careerplanner.mapper.StatsSnapshotMapper;
import com.careerplanner.mapper.TrendAnalysisMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatsService {

    private static final String PUBLIC_SERVICE_LABEL = "\u8003\u516c";
    private static final String POSTGRADUATE_LABEL = "\u8003\u7814";
    private static final String EMPLOYMENT_LABEL = "\u5c31\u4e1a";

    private final StatsSnapshotMapper statsSnapshotMapper;
    private final TrendAnalysisMapper trendAnalysisMapper;

    public StatsService(StatsSnapshotMapper statsSnapshotMapper, TrendAnalysisMapper trendAnalysisMapper) {
        this.statsSnapshotMapper = statsSnapshotMapper;
        this.trendAnalysisMapper = trendAnalysisMapper;
    }

    public Map<String, Object> getOverview() {
        List<Map<String, Object>> ratios = statsSnapshotMapper.selectList(new LambdaQueryWrapper<StatsSnapshot>()
                        .eq(StatsSnapshot::getChartKey, "ratio-2026")
                        .orderByAsc(StatsSnapshot::getId))
                .stream()
                .map(item -> {
                    Map<String, Object> ratio = new LinkedHashMap<>();
                    ratio.put("label", item.getDimensionLabel());
                    ratio.put("value", item.getMetricValue());
                    return ratio;
                })
                .toList();

        TrendAnalysis analysis = trendAnalysisMapper.selectOne(new LambdaQueryWrapper<TrendAnalysis>()
                .eq(TrendAnalysis::getAnalysisKey, "overview")
                .last("limit 1"));

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("headline", analysis == null ? "No trend summary yet" : analysis.getTitle());
        payload.put("ratios", ratios);
        payload.put("sourceNote", analysis == null ? "No source note yet" : analysis.getSourceName());
        return payload;
    }

    public Map<String, Object> getTrend() {
        List<StatsSnapshot> series = statsSnapshotMapper.selectList(new LambdaQueryWrapper<StatsSnapshot>()
                .eq(StatsSnapshot::getChartKey, "trend")
                .orderByAsc(StatsSnapshot::getSnapshotYear)
                .orderByAsc(StatsSnapshot::getId));

        TrendAnalysis analysis = trendAnalysisMapper.selectOne(new LambdaQueryWrapper<TrendAnalysis>()
                .eq(TrendAnalysis::getAnalysisKey, "trend")
                .last("limit 1"));

        List<String> years = series.stream()
                .map(StatsSnapshot::getSnapshotYear)
                .distinct()
                .sorted(Comparator.naturalOrder())
                .toList();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("years", years);
        payload.put("publicService", valuesByLabel(series, PUBLIC_SERVICE_LABEL));
        payload.put("postgraduate", valuesByLabel(series, POSTGRADUATE_LABEL));
        payload.put("employment", valuesByLabel(series, EMPLOYMENT_LABEL));
        payload.put("analysis", analysis == null ? "No trend summary yet" : analysis.getBody());
        payload.put("source", analysis == null ? "No source yet" : analysis.getSourceName());
        payload.put("updatedAt", analysis == null ? "" : analysis.getUpdatedAt().toLocalDate().toString());
        return payload;
    }

    private List<Object> valuesByLabel(List<StatsSnapshot> snapshots, String label) {
        List<Object> values = new ArrayList<>();
        snapshots.stream()
                .filter(item -> label.equals(item.getDimensionLabel()))
                .map(StatsSnapshot::getMetricValue)
                .forEach(values::add);
        return values;
    }
}
