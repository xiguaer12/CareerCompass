package com.careerplanner.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("assessment_result")
public class AssessmentResult {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String reportCode;
    private String majorCategory;
    private String schoolTier;
    private Integer academicReadiness;
    private Integer englishLevel;
    private Integer familyPressure;
    private Integer cityFlexibility;
    private Integer stabilityPreference;
    private Integer incomePreference;
    private Integer examTolerance;
    private Integer internshipExperience;
    private Integer publicServiceScore;
    private Integer postgraduateScore;
    private Integer employmentScore;
    private String recommendation;
    private String reasonsJson;
    private String actionPlanJson;
    private String narrative;
    private LocalDateTime createdAt;
}
