import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 8000,
});

const mockContent = [
  {
    id: 1,
    track: 'public-service',
    title: '2026 国考时间线梳理',
    summary: '覆盖公告发布时间、报名窗口、笔试与面试准备节点。',
    sourceName: '国家公务员局',
    publishedAt: '2026-02-14',
  },
  {
    id: 2,
    track: 'postgraduate',
    title: '考研复试与调剂节奏建议',
    summary: '帮助应届生平衡准备时间与就业备选方案。',
    sourceName: '教育部阳光高考平台',
    publishedAt: '2026-02-26',
  },
  {
    id: 3,
    track: 'employment',
    title: '春招重点行业与岗位观察',
    summary: '结合招聘平台公开报告梳理互联网、制造与新能源机会。',
    sourceName: '国家大学生就业服务平台',
    publishedAt: '2026-03-02',
  },
];

const mockDashboard = {
  overview: {
    headline: '从“冲热门”转向“求确定性”，成为近三年最显著的毕业选择变化。',
    ratios: [
      { label: '考公', value: 29 },
      { label: '考研', value: 24 },
      { label: '就业', value: 47 },
    ],
    sourceNote: '示例数据，实际应以官方公开报告与高校就业质量报告为准。',
  },
  trend: {
    years: ['2022', '2023', '2024', '2025', '2026'],
    publicService: [19, 22, 25, 27, 29],
    postgraduate: [31, 29, 27, 26, 24],
    employment: [50, 49, 48, 47, 47],
    analysis:
      '考公比例上升主要反映了稳定性偏好的增强；考研比例回落与延迟就业成本上升有关；就业比例保持高位，说明多数学生仍会回归就业市场，但对岗位质量与城市选择更为谨慎。',
    source: '示例趋势数据',
    updatedAt: '2026-03-01',
  },
};

const assessmentStorageKey = 'career-compass-last-report';

function buildMockReport(payload) {
  const scores = {
    publicService:
      45 +
      payload.stabilityPreference * 8 +
      payload.familyPressure * 3 -
      payload.incomePreference * 2,
    postgraduate:
      40 +
      payload.academicReadiness * 9 +
      payload.examTolerance * 4 -
      payload.familyPressure * 2,
    employment:
      42 +
      payload.internshipExperience * 10 +
      payload.incomePreference * 6 +
      payload.cityFlexibility * 4,
  };

  const normalized = Object.fromEntries(
    Object.entries(scores).map(([key, value]) => [key, Math.min(Math.max(value, 0), 100)]),
  );

  const topTrack = Object.entries(normalized).sort((a, b) => b[1] - a[1])[0][0];
  const labels = {
    publicService: '考公优先',
    postgraduate: '考研优先',
    employment: '就业优先',
  };

  const reasons = [
    payload.stabilityPreference >= 4 ? '你对稳定性的偏好较高。' : '你对稳定性的要求没有压倒性优势。',
    payload.internshipExperience >= 3 ? '你已有一定实习经历，能更快切入就业市场。' : '你的实践经历还有补强空间。',
    payload.academicReadiness >= 4 ? '你的学术准备度较强，继续深造具备现实基础。' : '你的学术准备度适合务实决策。',
  ];

  const report = {
    id: Date.now(),
    recommendation: labels[topTrack],
    scores: normalized,
    reasons,
    actionPlan: {
      publicService: ['锁定目标省份与岗位类型', '建立 90 天行测申论计划', '同步准备一个就业保底方案'],
      postgraduate: ['先缩小到 3 个目标院校层级', '在 6 周内验证数学/专业课可行性', '保留春招信息接收通道'],
      employment: ['按城市和行业做岗位池', '补齐简历和作品集', '把秋招前的实习转为正式 offer'],
    }[topTrack],
    narrative:
      '这份报告采用规则评分与解释生成结合的方式，先根据你的基本信息完成三方向评分，再输出更可执行的规划建议。首版结果强调可解释和可执行，不把模型输出包装成绝对结论。',
  };

  localStorage.setItem(assessmentStorageKey, JSON.stringify(report));
  return report;
}

async function fallback(handler) {
  try {
    return await handler();
  } catch (error) {
    return null;
  }
}

export async function getHomeData() {
  const response = await fallback(() => api.get('/api/home'));
  if (response) {
    return response.data.data;
  }

  return {
    heroTitle: 'Career Compass',
    heroSubtitle: '面向本科应届生的职业路径规划平台',
    summary:
      '用权威信息、结构化问卷和可解释报告，帮助学生在考公、考研和就业之间做出更稳的选择。',
    spotlightStats: [
      { label: '重点模块', value: '3 大路径' },
      { label: '问卷长度', value: '10 题' },
      { label: '数据更新', value: '按月' },
    ],
    featuredContent: mockContent,
    timeline: [
      { month: '3 月', title: '春招与调剂并行', detail: '学生需要同时保留就业与升学备选。' },
      { month: '6 月', title: '毕业节点决策', detail: '适合根据结果做最终去向确认。' },
      { month: '10 月', title: '秋招与国考报名', detail: '高密度决策期，要控制信息焦虑。' },
    ],
  };
}

export async function getContentList(track) {
  const response = await fallback(() => api.get('/api/content/list', { params: { track } }));
  if (response) {
    return response.data.data;
  }
  return mockContent.filter((item) => item.track === track);
}

export async function getDashboardData() {
  const [overviewResponse, trendResponse] = await Promise.all([
    fallback(() => api.get('/api/stats/overview')),
    fallback(() => api.get('/api/stats/trend')),
  ]);

  return {
    overview: overviewResponse?.data?.data || mockDashboard.overview,
    trend: trendResponse?.data?.data || mockDashboard.trend,
  };
}

export async function submitAssessment(payload) {
  const response = await fallback(() => api.post('/api/assessment/submit', payload));
  if (response) {
    return response.data.data;
  }
  return buildMockReport(payload);
}

export async function getReport(reportId) {
  const response = await fallback(() => api.get(`/api/report/${reportId}`));
  if (response) {
    return response.data.data;
  }

  const cached = localStorage.getItem(assessmentStorageKey);
  return cached ? JSON.parse(cached) : null;
}

export async function getAdminSnapshot() {
  const response = await fallback(() =>
    api.get('/api/home').then((result) => ({
      data: {
        data: {
          contentCount: mockContent.length,
          sourceCount: 3,
          ruleCount: 1,
          note: '后台模块已预留，首版建议先接入内容录入、规则配置与图表快照维护。',
        },
      },
    })),
  );
  return response.data.data;
}

