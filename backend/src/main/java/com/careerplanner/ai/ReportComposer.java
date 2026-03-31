package com.careerplanner.ai;

import com.careerplanner.dto.AssessmentSubmitRequest;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ReportComposer {

    public String compose(
            String primaryRecommendation,
            String secondaryRecommendation,
            AssessmentSubmitRequest request,
            List<String> reasons
    ) {
        return "系统先基于问卷完成结构化评分，再生成解释性总结。"
                + " 当前主推方向为“" + primaryRecommendation + "”，备选方向为“" + secondaryRecommendation + "”。"
                + " 主要判断依据包括：" + String.join("；", reasons)
                + "。你的稳定性偏好为 " + request.stabilityPreference()
                + "，学术准备度为 " + request.academicReadiness()
                + "，实习经历强度为 " + request.internshipExperience()
                + "。这份结果适合用于做路径取舍和行动规划，不适合作为唯一决策依据。";
    }
}

