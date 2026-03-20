package com.careerplanner.service.impl;

import com.careerplanner.ai.ReportComposer;
import com.careerplanner.dto.AssessmentReportResponse;
import com.careerplanner.dto.AssessmentSubmitRequest;
import com.careerplanner.entity.AssessmentResult;
import com.careerplanner.mapper.AssessmentResultMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AssessmentService {

    private final AssessmentResultMapper assessmentResultMapper;
    private final ReportComposer reportComposer;
    private final ObjectMapper objectMapper;

    public AssessmentService(AssessmentResultMapper assessmentResultMapper, ReportComposer reportComposer, ObjectMapper objectMapper) {
        this.assessmentResultMapper = assessmentResultMapper;
        this.reportComposer = reportComposer;
        this.objectMapper = objectMapper;
    }

    public AssessmentReportResponse submit(AssessmentSubmitRequest request) {
        int publicServiceScore = clamp(
                35 + request.stabilityPreference() * 10
                        + request.familyPressure() * 4
                        + request.englishLevel() * 2
                        - request.incomePreference() * 2
                        + schoolBonus(request.schoolTier())
        );
        int postgraduateScore = clamp(
                32 + request.academicReadiness() * 11
                        + request.englishLevel() * 6
                        + request.examTolerance() * 6
                        - request.familyPressure() * 2
        );
        int employmentScore = clamp(
                34 + request.internshipExperience() * 11
                        + request.incomePreference() * 7
                        + request.cityFlexibility() * 4
                        + majorBonus(request.majorCategory())
        );

        Map<String, Integer> scores = new LinkedHashMap<>();
        scores.put("publicService", publicServiceScore);
        scores.put("postgraduate", postgraduateScore);
        scores.put("employment", employmentScore);

        String recommendation = scores.entrySet().stream()
                .max(Comparator.comparingInt(Map.Entry::getValue))
                .map(Map.Entry::getKey)
                .map(this::labelFor)
                .orElse("就业优先");

        List<String> reasons = List.of(
                request.stabilityPreference() >= 4 ? "你对稳定性的偏好较高。" : "你对稳定性的要求相对理性。",
                request.academicReadiness() >= 4 ? "你的学术准备度较强，继续深造有现实基础。" : "你更适合尽快走向结果导向的路径。",
                request.internshipExperience() >= 3 ? "你已有一定实践经历，转向就业会更容易形成正反馈。" : "你的实践经历仍有补强空间。",
                "当前建议为“" + recommendation + "”，仍建议保留第二选择作为风险对冲。"
        );

        List<String> actionPlan = switch (recommendation) {
            case "考公优先" -> List.of("锁定省份和岗位方向", "建立 90 天行测申论节奏", "同步保留一个就业保底方案");
            case "考研优先" -> List.of("收敛到 3 个目标院校层级", "先验证数学和专业课可行性", "继续接收春招信息避免单线下注");
            default -> List.of("建立岗位池并按城市分层", "完善简历与项目表达", "把近期实习尽量转成正式 offer");
        };

        String narrative = reportComposer.compose(recommendation, request, reasons);

        AssessmentResult entity = new AssessmentResult();
        entity.setReportCode("RPT-" + System.currentTimeMillis());
        entity.setMajorCategory(request.majorCategory());
        entity.setSchoolTier(request.schoolTier());
        entity.setAcademicReadiness(request.academicReadiness());
        entity.setEnglishLevel(request.englishLevel());
        entity.setFamilyPressure(request.familyPressure());
        entity.setCityFlexibility(request.cityFlexibility());
        entity.setStabilityPreference(request.stabilityPreference());
        entity.setIncomePreference(request.incomePreference());
        entity.setExamTolerance(request.examTolerance());
        entity.setInternshipExperience(request.internshipExperience());
        entity.setPublicServiceScore(publicServiceScore);
        entity.setPostgraduateScore(postgraduateScore);
        entity.setEmploymentScore(employmentScore);
        entity.setRecommendation(recommendation);
        entity.setReasonsJson(writeJson(reasons));
        entity.setActionPlanJson(writeJson(actionPlan));
        entity.setNarrative(narrative);
        entity.setCreatedAt(LocalDateTime.now());
        assessmentResultMapper.insert(entity);

        return new AssessmentReportResponse(entity.getId(), recommendation, scores, reasons, actionPlan, narrative);
    }

    public AssessmentReportResponse getReport(Long id) {
        AssessmentResult result = assessmentResultMapper.selectById(id);
        if (result == null) {
            return null;
        }

        return new AssessmentReportResponse(
                result.getId(),
                result.getRecommendation(),
                Map.of(
                        "publicService", result.getPublicServiceScore(),
                        "postgraduate", result.getPostgraduateScore(),
                        "employment", result.getEmploymentScore()
                ),
                readJsonList(result.getReasonsJson()),
                readJsonList(result.getActionPlanJson()),
                result.getNarrative()
        );
    }

    private int majorBonus(String majorCategory) {
        return switch (majorCategory) {
            case "工学", "理学" -> 6;
            case "管理学" -> 4;
            default -> 2;
        };
    }

    private int schoolBonus(String schoolTier) {
        return "985/211".equals(schoolTier) ? 4 : 1;
    }

    private int clamp(int score) {
        return Math.max(0, Math.min(100, score));
    }

    private String labelFor(String key) {
        return switch (key) {
            case "publicService" -> "考公优先";
            case "postgraduate" -> "考研优先";
            default -> "就业优先";
        };
    }

    private String writeJson(List<String> value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("failed to serialize report payload", exception);
        }
    }

    private List<String> readJsonList(String value) {
        try {
            return objectMapper.readValue(value, new TypeReference<>() {});
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("failed to deserialize report payload", exception);
        }
    }
}

