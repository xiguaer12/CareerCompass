package com.careerplanner.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.careerplanner.ai.ReportComposer;
import com.careerplanner.dto.AssessmentReportResponse;
import com.careerplanner.dto.AssessmentSubmitRequest;
import com.careerplanner.dto.PlanWeekItem;
import com.careerplanner.dto.ReportHistoryItem;
import com.careerplanner.dto.TrackComparisonItem;
import com.careerplanner.entity.AssessmentResult;
import com.careerplanner.mapper.AssessmentResultMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AssessmentService {

    private static final DateTimeFormatter REPORT_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final AssessmentResultMapper assessmentResultMapper;
    private final ReportComposer reportComposer;
    private final ObjectMapper objectMapper;

    public AssessmentService(
            AssessmentResultMapper assessmentResultMapper,
            ReportComposer reportComposer,
            ObjectMapper objectMapper
    ) {
        this.assessmentResultMapper = assessmentResultMapper;
        this.reportComposer = reportComposer;
        this.objectMapper = objectMapper;
    }

    public AssessmentReportResponse submit(AssessmentSubmitRequest request, Long userId) {
        Map<String, Integer> scores = calculateScores(request);
        String recommendation = topTrack(scores, 0);
        String secondaryRecommendation = topTrack(scores, 1);
        List<String> reasons = buildReasons(request, recommendation, secondaryRecommendation);
        List<String> actionPlan = buildActionPlan(recommendation);
        String narrative = reportComposer.compose(recommendation, secondaryRecommendation, request, reasons);

        AssessmentResult entity = new AssessmentResult();
        entity.setUserId(userId);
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
        entity.setPublicServiceScore(scores.get("publicService"));
        entity.setPostgraduateScore(scores.get("postgraduate"));
        entity.setEmploymentScore(scores.get("employment"));
        entity.setRecommendation(recommendation);
        entity.setReasonsJson(writeJson(reasons));
        entity.setActionPlanJson(writeJson(actionPlan));
        entity.setNarrative(narrative);
        entity.setCreatedAt(LocalDateTime.now());
        assessmentResultMapper.insert(entity);

        return toResponse(entity);
    }

    public AssessmentReportResponse getReport(Long id, Long viewerUserId) {
        AssessmentResult result = assessmentResultMapper.selectById(id);
        if (result == null) {
            return null;
        }
        if (result.getUserId() != null && !result.getUserId().equals(viewerUserId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "report not found");
        }
        return toResponse(result);
    }

    public List<ReportHistoryItem> listHistory(Long userId) {
        return assessmentResultMapper.selectList(new LambdaQueryWrapper<AssessmentResult>()
                        .eq(AssessmentResult::getUserId, userId)
                        .orderByDesc(AssessmentResult::getCreatedAt)
                        .orderByDesc(AssessmentResult::getId)
                        .last("limit 12"))
                .stream()
                .map(this::toHistoryItem)
                .toList();
    }

    private AssessmentReportResponse toResponse(AssessmentResult entity) {
        Map<String, Integer> scores = new LinkedHashMap<>();
        scores.put("publicService", entity.getPublicServiceScore());
        scores.put("postgraduate", entity.getPostgraduateScore());
        scores.put("employment", entity.getEmploymentScore());

        String recommendation = topTrack(scores, 0);
        String secondaryRecommendation = topTrack(scores, 1);

        AssessmentSubmitRequest request = new AssessmentSubmitRequest(
                entity.getMajorCategory(),
                entity.getSchoolTier(),
                entity.getAcademicReadiness(),
                entity.getEnglishLevel(),
                entity.getFamilyPressure(),
                entity.getCityFlexibility(),
                entity.getStabilityPreference(),
                entity.getIncomePreference(),
                entity.getExamTolerance(),
                entity.getInternshipExperience()
        );

        List<String> reasons = readJsonList(entity.getReasonsJson());
        List<String> actionPlan = readJsonList(entity.getActionPlanJson());

        return new AssessmentReportResponse(
                entity.getId(),
                recommendation,
                secondaryRecommendation,
                buildSummaryHeadline(scores, recommendation, secondaryRecommendation),
                scores,
                reasons,
                actionPlan,
                buildComparisonCards(request, scores),
                buildMonthlyPlan(recommendation, secondaryRecommendation),
                buildMilestones(recommendation),
                entity.getNarrative(),
                entity.getCreatedAt() == null ? "" : entity.getCreatedAt().format(REPORT_TIME_FORMATTER)
        );
    }

    private Map<String, Integer> calculateScores(AssessmentSubmitRequest request) {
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
        return scores;
    }

    private String topTrack(Map<String, Integer> scores, int index) {
        return scores.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder()))
                .skip(index)
                .findFirst()
                .map(Map.Entry::getKey)
                .map(this::labelFor)
                .orElse("就业优先");
    }

    private List<String> buildReasons(
            AssessmentSubmitRequest request,
            String recommendation,
            String secondaryRecommendation
    ) {
        return List.of(
                request.stabilityPreference() >= 4 ? "你对确定性和稳定性的偏好较高。" : "你对稳定性的要求是中性偏理性的。",
                request.academicReadiness() >= 4 ? "你的学术准备度较强，继续深造有现实基础。" : "你的学术准备度更适合先做结果导向的选择。",
                request.internshipExperience() >= 3 ? "你已有一定实践经历，就业转化会更顺手。" : "你的实践经历还有补强空间，需要留出补位时间。",
                "当前更适合把“" + recommendation + "”作为主线，把“" + secondaryRecommendation + "”作为备选方案。"
        );
    }

    private List<String> buildActionPlan(String recommendation) {
        return switch (recommendation) {
            case "考公优先" -> List.of("锁定目标省份与岗位类型", "建立 90 天行测申论节奏", "同步保留一个就业保底方案");
            case "考研优先" -> List.of("把目标学校缩到 3 个层级", "优先验证数学和专业课可行性", "保留春招和实习投递通道");
            default -> List.of("建立岗位池并按城市分层", "完善简历、作品集和自我介绍", "尽量把近期实习转成正式 offer");
        };
    }

    private String buildSummaryHeadline(
            Map<String, Integer> scores,
            String recommendation,
            String secondaryRecommendation
    ) {
        List<Integer> orderedScores = scores.values().stream()
                .sorted(Comparator.reverseOrder())
                .toList();
        int gap = orderedScores.size() > 1 ? orderedScores.get(0) - orderedScores.get(1) : 0;

        if (gap >= 8) {
            return "当前最清晰的主线是“" + recommendation + "”，次优路径为“" + secondaryRecommendation + "”。";
        }
        return "你的三条路径分数接近，建议把“" + recommendation + "”作为主线，同时保留“" + secondaryRecommendation + "”做风险对冲。";
    }

    private List<TrackComparisonItem> buildComparisonCards(
            AssessmentSubmitRequest request,
            Map<String, Integer> scores
    ) {
        return List.of(
                new TrackComparisonItem(
                        "publicService",
                        "考公",
                        scores.get("publicService"),
                        matchLevel(scores.get("publicService")),
                        request.stabilityPreference() >= 4 ? "你对确定性偏好较强，适合把公职体系作为稳态选择。" : "如果你更看重确定性，考公是可评估的路线。",
                        request.examTolerance() >= 4 ? "中高投入" : "中等投入",
                        "6-12 个月",
                        "较高",
                        "中等",
                        request.cityFlexibility() >= 4 ? "中等" : "偏低",
                        List.of("确定性更强", "路径标准化程度高", "适合稳定偏好用户"),
                        List.of("竞争激烈", "准备周期长", "地域限制较明显")
                ),
                new TrackComparisonItem(
                        "postgraduate",
                        "考研",
                        scores.get("postgraduate"),
                        matchLevel(scores.get("postgraduate")),
                        request.academicReadiness() >= 4 ? "你的学术准备度不错，读研能放大专业优势。" : "如果想换赛道或补学历，考研仍然有价值。",
                        "高投入",
                        "8-18 个月",
                        "中等",
                        "中高",
                        "中等",
                        List.of("学历提升明显", "适合继续深造和换赛道", "长期收益可能更高"),
                        List.of("延迟就业成本明显", "复试与调剂不确定性较高", "需要持续学习投入")
                ),
                new TrackComparisonItem(
                        "employment",
                        "就业",
                        scores.get("employment"),
                        matchLevel(scores.get("employment")),
                        request.internshipExperience() >= 3 ? "你的实践经历能够更快转化成 offer。" : "如果你希望尽快拿到反馈，就业是回报最快的路线。",
                        "中等投入",
                        "1-4 个月",
                        "中等",
                        request.incomePreference() >= 4 ? "高" : "中高",
                        request.cityFlexibility() >= 4 ? "较高" : "中等",
                        List.of("反馈周期最短", "收入兑现更快", "可先就业再做二次选择"),
                        List.of("岗位质量波动大", "秋招春招窗口明显", "需要持续迭代简历和面试能力")
                )
        );
    }

    private List<PlanWeekItem> buildMonthlyPlan(String recommendation, String secondaryRecommendation) {
        return switch (recommendation) {
            case "考公优先" -> List.of(
                    new PlanWeekItem("第 1 周", "锁定目标与约束", List.of("确定目标省份、岗位大类和专业限制", "核对近三年进面分与竞争度", "明确备用路线：" + secondaryRecommendation)),
                    new PlanWeekItem("第 2 周", "建立备考底盘", List.of("配置行测申论题库", "设定工作日与周末学习节奏", "完成第一次全真摸底")),
                    new PlanWeekItem("第 3 周", "开始密集训练", List.of("按模块刷题并记录错因", "建立申论素材卡片", "同步保留简历或春招渠道")),
                    new PlanWeekItem("第 4 周", "复盘与纠偏", List.of("对比首周分数变化", "决定是否继续加码", "修正岗位范围与备选路径"))
            );
            case "考研优先" -> List.of(
                    new PlanWeekItem("第 1 周", "缩窄目标范围", List.of("把目标学校缩到 3 个层级", "确认考试科目与参考书", "明确备用路线：" + secondaryRecommendation)),
                    new PlanWeekItem("第 2 周", "验证可行性", List.of("完成数学或专业课摸底", "评估英语短板", "判断是否需要报班或结伴学习")),
                    new PlanWeekItem("第 3 周", "建立周节奏", List.of("拆分每日学习任务", "搭建错题与知识框架", "保留校招信息接收通道")),
                    new PlanWeekItem("第 4 周", "评估是否继续重仓", List.of("复盘学习效率与分数提升", "判断学校目标是否需要调整", "明确下一阶段投入强度"))
            );
            default -> List.of(
                    new PlanWeekItem("第 1 周", "搭建求职底盘", List.of("明确城市、行业和岗位三层筛选条件", "更新简历和项目表达", "明确备用路线：" + secondaryRecommendation)),
                    new PlanWeekItem("第 2 周", "扩大有效投递", List.of("建立岗位池并分优先级", "完成首批精准投递", "准备通用自我介绍和八股题")),
                    new PlanWeekItem("第 3 周", "密集面试反馈", List.of("跟进投递反馈与内推渠道", "复盘面试问题", "补齐岗位对应的能力短板")),
                    new PlanWeekItem("第 4 周", "形成 offer 决策能力", List.of("比较 offer 质量、城市成本和成长性", "保留一个更稳的保底岗位", "决定是否同步准备考试路径"))
            );
        };
    }

    private List<String> buildMilestones(String recommendation) {
        return switch (recommendation) {
            case "考公优先" -> List.of("7 天内完成岗位筛选清单", "14 天内完成第一次全真测验", "30 天内决定是否继续重仓考公");
            case "考研优先" -> List.of("7 天内确定学校层级", "14 天内完成核心科目摸底", "30 天内确定正式备考方案");
            default -> List.of("7 天内完成简历更新", "14 天内完成首批有效投递", "30 天内形成第一轮面试与 offer 反馈");
        };
    }

    private String matchLevel(int score) {
        if (score >= 90) {
            return "高匹配";
        }
        if (score >= 78) {
            return "中高匹配";
        }
        if (score >= 65) {
            return "中等匹配";
        }
        return "需谨慎";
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
            return objectMapper.readValue(value, new TypeReference<>() {
            });
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("failed to deserialize report payload", exception);
        }
    }

    private ReportHistoryItem toHistoryItem(AssessmentResult entity) {
        Map<String, Integer> scores = new LinkedHashMap<>();
        scores.put("publicService", entity.getPublicServiceScore());
        scores.put("postgraduate", entity.getPostgraduateScore());
        scores.put("employment", entity.getEmploymentScore());
        String recommendation = topTrack(scores, 0);
        String secondaryRecommendation = topTrack(scores, 1);
        return new ReportHistoryItem(
                entity.getId(),
                recommendation,
                secondaryRecommendation,
                buildSummaryHeadline(scores, recommendation, secondaryRecommendation),
                entity.getCreatedAt() == null ? "" : entity.getCreatedAt().format(REPORT_TIME_FORMATTER)
        );
    }
}
