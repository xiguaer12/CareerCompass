package com.careerplanner.service.impl;

import com.careerplanner.entity.ContentInfo;
import com.careerplanner.entity.RuleConfig;
import com.careerplanner.entity.StatsSnapshot;
import com.careerplanner.mapper.ContentInfoMapper;
import com.careerplanner.mapper.RuleConfigMapper;
import com.careerplanner.mapper.StatsSnapshotMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AdminService {

    private final ContentInfoMapper contentInfoMapper;
    private final StatsSnapshotMapper statsSnapshotMapper;
    private final RuleConfigMapper ruleConfigMapper;

    public AdminService(ContentInfoMapper contentInfoMapper, StatsSnapshotMapper statsSnapshotMapper, RuleConfigMapper ruleConfigMapper) {
        this.contentInfoMapper = contentInfoMapper;
        this.statsSnapshotMapper = statsSnapshotMapper;
        this.ruleConfigMapper = ruleConfigMapper;
    }

    public ContentInfo saveContent(ContentInfo contentInfo) {
        contentInfo.setUpdatedAt(LocalDateTime.now());
        if (contentInfo.getCreatedAt() == null) {
            contentInfo.setCreatedAt(LocalDateTime.now());
        }
        if (contentInfo.getId() == null) {
            contentInfoMapper.insert(contentInfo);
        } else {
            contentInfoMapper.updateById(contentInfo);
        }
        return contentInfo;
    }

    public StatsSnapshot importSnapshot(StatsSnapshot snapshot) {
        snapshot.setUpdatedAt(LocalDateTime.now());
        if (snapshot.getId() == null) {
            statsSnapshotMapper.insert(snapshot);
        } else {
            statsSnapshotMapper.updateById(snapshot);
        }
        return snapshot;
    }

    public RuleConfig saveRule(RuleConfig ruleConfig) {
        if (ruleConfig.getId() == null) {
            ruleConfigMapper.insert(ruleConfig);
        } else {
            ruleConfigMapper.updateById(ruleConfig);
        }
        return ruleConfig;
    }
}

