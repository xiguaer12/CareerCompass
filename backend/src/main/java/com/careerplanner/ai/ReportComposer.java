package com.careerplanner.ai;

import com.careerplanner.dto.AssessmentSubmitRequest;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ReportComposer {

    public String compose(String recommendation, AssessmentSubmitRequest request, List<String> reasons) {
        return "系统基于问卷信息先完成规则评分，再生成解释性文本。"
                + "当前建议偏向“" + recommendation + "”，原因主要包括："
                + String.join("；", reasons)
                + "。其中稳定性偏好=" + request.stabilityPreference()
                + "，学术准备度=" + request.academicReadiness()
                + "，实习经历强度=" + request.internshipExperience()
                + "。这份报告适合用于缩小选择范围，而不是替代最终决策。";
    }
}

