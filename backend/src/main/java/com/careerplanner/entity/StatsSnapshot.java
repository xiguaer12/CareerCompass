package com.careerplanner.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("stats_snapshot")
public class StatsSnapshot {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String chartKey;
    private String snapshotYear;
    private String dimensionLabel;
    private BigDecimal metricValue;
    private String sourceName;
    private String note;
    private LocalDateTime updatedAt;
}

