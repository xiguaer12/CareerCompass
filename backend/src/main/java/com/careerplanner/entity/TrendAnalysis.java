package com.careerplanner.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("trend_analysis")
public class TrendAnalysis {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String analysisKey;
    private String title;
    private String body;
    private String sourceName;
    private LocalDateTime updatedAt;
}

