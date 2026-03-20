package com.careerplanner.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("content_info")
public class ContentInfo {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String track;
    private String title;
    private String summary;
    private String body;
    private Long sourceId;
    private LocalDate publishedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

