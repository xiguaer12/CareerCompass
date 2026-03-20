package com.careerplanner.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("content_source")
public class ContentSource {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String url;
    private LocalDateTime collectedAt;
    private LocalDate publishedAt;
    private String note;
}

