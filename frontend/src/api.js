import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 8000,
});

const anonymousLastReportStorageKey = 'career-compass-last-report-anonymous-v2';
const anonymousReportHistoryStorageKey = 'career-compass-report-history-anonymous-v2';
const authTokenStorageKey = 'career-compass-auth-token';
const authUserStorageKey = 'career-compass-auth-user';
const legacyLastReportStorageKey = 'career-compass-last-report-v2';
const legacyReportHistoryStorageKey = 'career-compass-report-history-v2';

function safeReadJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function safeReadString(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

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
    sourceName: '中国研究生招生信息网',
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
    sourceNote: '示例数据，正式版本应以官方公开报告和高校就业质量报告为准。',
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

function safeReadArray(key) {
  return safeReadJson(key, []);
}

function safeWrite(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function persistAuthSession(session) {
  localStorage.setItem(authTokenStorageKey, session.token);
  safeWrite(authUserStorageKey, session.user);
}

export function clearAuthSession() {
  localStorage.removeItem(authTokenStorageKey);
  localStorage.removeItem(authUserStorageKey);
}

export function clearLegacyReportCache() {
  localStorage.removeItem(legacyLastReportStorageKey);
  localStorage.removeItem(legacyReportHistoryStorageKey);
}

export function getStoredUser() {
  return safeReadJson(authUserStorageKey, null);
}

export function hasStoredAuthToken() {
  return Boolean(safeReadString(authTokenStorageKey));
}

api.interceptors.request.use((config) => {
  const token = safeReadString(authTokenStorageKey);
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

function persistAnonymousReport(report) {
  safeWrite(anonymousLastReportStorageKey, report);
  const current = safeReadArray(anonymousReportHistoryStorageKey);
  const history = [
    {
      id: report.id,
      recommendation: report.recommendation,
      secondaryRecommendation: report.secondaryRecommendation,
      summaryHeadline: report.summaryHeadline,
      createdAt: report.createdAt,
      primaryScore: Math.max(...Object.values(report.scores || {})),
      source: 'anonymous',
    },
    ...current.filter((item) => item.id !== report.id),
  ].slice(0, 8);
  safeWrite(anonymousReportHistoryStorageKey, history);
}

function topTrack(scores, index = 0) {
  const labels = {
    publicService: '考公优先',
    postgraduate: '考研优先',
    employment: '就业优先',
  };
  return labels[Object.entries(scores).sort((a, b) => b[1] - a[1])[index][0]];
}

function buildMonthlyPlan(primary, secondary) {
  const planMap = {
    考公优先: [
      { week: '第 1 周', focus: '锁定目标与约束', tasks: ['确定目标省份和岗位大类', '核对进面分与竞争度', `确认备选路线：${secondary}`] },
      { week: '第 2 周', focus: '建立备考底盘', tasks: ['配置行测申论题库', '设定每周学习节奏', '完成第一次摸底测试'] },
      { week: '第 3 周', focus: '开始密集训练', tasks: ['按模块刷题并记录错因', '整理申论素材卡片', '保留一个就业保底方案'] },
      { week: '第 4 周', focus: '复盘与纠偏', tasks: ['复盘分数变化', '缩窄岗位范围', '决定下一阶段投入强度'] },
    ],
    考研优先: [
      { week: '第 1 周', focus: '缩窄目标范围', tasks: ['把目标学校缩到 3 个层级', '确认考试科目与参考书', `确认备选路线：${secondary}`] },
      { week: '第 2 周', focus: '验证可行性', tasks: ['完成数学或专业课摸底', '评估英语短板', '判断是否需要额外辅导'] },
      { week: '第 3 周', focus: '建立周节奏', tasks: ['拆分每日学习任务', '搭建错题与知识框架', '保留春招信息接收通道'] },
      { week: '第 4 周', focus: '评估是否重仓', tasks: ['复盘学习效率', '调整学校目标', '明确下一阶段投入强度'] },
    ],
    就业优先: [
      { week: '第 1 周', focus: '搭建求职底盘', tasks: ['明确城市、行业、岗位筛选条件', '更新简历和项目表达', `确认备选路线：${secondary}`] },
      { week: '第 2 周', focus: '扩大有效投递', tasks: ['建立岗位池并分优先级', '完成首批精准投递', '准备通用面试素材'] },
      { week: '第 3 周', focus: '面试反馈闭环', tasks: ['跟进投递与内推', '复盘面试问题', '补齐岗位对应能力短板'] },
      { week: '第 4 周', focus: '形成 offer 判断', tasks: ['比较 offer 质量和城市成本', '保留一个更稳的保底岗位', '决定是否同步准备考试路线'] },
    ],
  };
  return planMap[primary];
}

function buildMilestones(primary) {
  const milestoneMap = {
    考公优先: ['7 天内完成岗位筛选清单', '14 天内完成第一次全真测试', '30 天内决定是否继续重仓考公'],
    考研优先: ['7 天内明确学校层级', '14 天内完成核心科目摸底', '30 天内决定正式备考方案'],
    就业优先: ['7 天内完成简历更新', '14 天内形成首批有效投递', '30 天内形成第一轮面试反馈'],
  };
  return milestoneMap[primary];
}

function matchLevel(score) {
  if (score >= 90) return '高匹配';
  if (score >= 78) return '中高匹配';
  if (score >= 65) return '中等匹配';
  return '需谨慎';
}

function buildComparisonCards(payload, scores) {
  return [
    {
      key: 'publicService',
      label: '考公',
      score: scores.publicService,
      matchLevel: matchLevel(scores.publicService),
      fitSummary:
        payload.stabilityPreference >= 4
          ? '你对确定性和稳定性的偏好较强，适合把公职体系作为稳态选择。'
          : '如果你更看重确定性，考公是一条可评估的路线。',
      effortLevel: payload.examTolerance >= 4 ? '中高投入' : '中等投入',
      cycleLabel: '6-12 个月',
      certaintyLabel: '较高',
      upsideLabel: '中等',
      cityFreedomLabel: payload.cityFlexibility >= 4 ? '中等' : '偏低',
      strengths: ['确定性更强', '路径标准化程度高', '适合稳定偏好用户'],
      cautions: ['竞争激烈', '准备周期长', '地域限制较明显'],
    },
    {
      key: 'postgraduate',
      label: '考研',
      score: scores.postgraduate,
      matchLevel: matchLevel(scores.postgraduate),
      fitSummary:
        payload.academicReadiness >= 4
          ? '你的学术准备度较强，读研能放大专业优势。'
          : '如果想换赛道或补学历，考研仍然是一条值得评估的路线。',
      effortLevel: '高投入',
      cycleLabel: '8-18 个月',
      certaintyLabel: '中等',
      upsideLabel: '中高',
      cityFreedomLabel: '中等',
      strengths: ['学历提升明显', '适合继续深造或换赛道', '长期收益可能更高'],
      cautions: ['延迟就业成本明显', '复试与调剂不确定性较高', '需要持续学习投入'],
    },
    {
      key: 'employment',
      label: '就业',
      score: scores.employment,
      matchLevel: matchLevel(scores.employment),
      fitSummary:
        payload.internshipExperience >= 3
          ? '你的实践经历能够更快转化成岗位机会。'
          : '如果你希望尽快拿到市场反馈，就业是回报最快的路线。',
      effortLevel: '中等投入',
      cycleLabel: '1-4 个月',
      certaintyLabel: '中等',
      upsideLabel: payload.incomePreference >= 4 ? '高' : '中高',
      cityFreedomLabel: payload.cityFlexibility >= 4 ? '较高' : '中等',
      strengths: ['反馈周期最短', '收入兑现更快', '可先就业再做二次选择'],
      cautions: ['岗位质量波动大', '窗口期明显', '需要持续迭代简历和面试能力'],
    },
  ];
}

function buildMockReport(payload) {
  const scores = {
    publicService:
      35 +
      payload.stabilityPreference * 10 +
      payload.familyPressure * 4 +
      payload.englishLevel * 2 -
      payload.incomePreference * 2 +
      (payload.schoolTier === '985/211' ? 4 : 1),
    postgraduate:
      32 +
      payload.academicReadiness * 11 +
      payload.englishLevel * 6 +
      payload.examTolerance * 6 -
      payload.familyPressure * 2,
    employment:
      34 +
      payload.internshipExperience * 11 +
      payload.incomePreference * 7 +
      payload.cityFlexibility * 4 +
      (['工学', '理学'].includes(payload.majorCategory) ? 6 : payload.majorCategory === '管理学' ? 4 : 2),
  };

  const normalized = Object.fromEntries(
    Object.entries(scores).map(([key, value]) => [key, Math.min(Math.max(value, 0), 100)]),
  );

  const recommendation = topTrack(normalized, 0);
  const secondaryRecommendation = topTrack(normalized, 1);
  const reasons = [
    payload.stabilityPreference >= 4 ? '你对确定性和稳定性的偏好较高。' : '你对稳定性的要求是中性偏理性的。',
    payload.academicReadiness >= 4 ? '你的学术准备度较强，继续深造有现实基础。' : '你的学术准备度更适合先做结果导向的选择。',
    payload.internshipExperience >= 3 ? '你已有一定实践经历，就业转化会更顺手。' : '你的实践经历还有补强空间，需要留出补位时间。',
    `当前更适合把“${recommendation}”作为主线，把“${secondaryRecommendation}”作为备选方案。`,
  ];

  const report = {
    id: Date.now(),
    recommendation,
    secondaryRecommendation,
    summaryHeadline:
      Math.abs(normalized.publicService - normalized.postgraduate) <= 6 ||
      Math.abs(normalized.postgraduate - normalized.employment) <= 6
        ? `你的三条路径分数接近，建议把“${recommendation}”作为主线，同时保留“${secondaryRecommendation}”做风险对冲。`
        : `当前最清晰的主线是“${recommendation}”，次优路径为“${secondaryRecommendation}”。`,
    scores: normalized,
    reasons,
    actionPlan: {
      考公优先: ['锁定目标省份与岗位类型', '建立 90 天行测申论节奏', '同步保留一个就业保底方案'],
      考研优先: ['把目标学校缩到 3 个层级', '优先验证数学和专业课可行性', '保留春招和实习投递通道'],
      就业优先: ['建立岗位池并按城市分层', '完善简历、作品集和自我介绍', '尽量把近期实习转成正式 offer'],
    }[recommendation],
    comparisonCards: buildComparisonCards(payload, normalized),
    monthlyPlan: buildMonthlyPlan(recommendation, secondaryRecommendation),
    nextMilestones: buildMilestones(recommendation),
    narrative:
      `系统先基于问卷完成结构化评分，再生成解释性总结。当前主推方向为“${recommendation}”，备选方向为“${secondaryRecommendation}”。` +
      ' 这份结果适合用于做路径取舍和行动规划，不适合作为唯一决策依据。',
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
  };

  persistAnonymousReport(report);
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
    heroTitle: 'Career Compass V2',
    heroSubtitle: '面向本科应届生的职业决策辅助平台',
    summary: '从“给一个结论”升级到“给三路径对比、30 天计划和备选方案”。',
    spotlightStats: [
      { label: '核心路径', value: '3 条' },
      { label: '决策视角', value: '对比 + 计划' },
      { label: '数据更新', value: '按月' },
    ],
    featuredContent: mockContent,
    timeline: [
      { month: '3 月', title: '春招与调剂并行', detail: '适合先保留双路径，避免过早单押。' },
      { month: '6 月', title: '毕业节点决策', detail: '适合根据阶段结果收缩主线。' },
      { month: '10 月', title: '秋招与国考报名', detail: '需要同时管理求职和备考节奏。' },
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
    if (!hasStoredAuthToken()) {
      persistAnonymousReport(response.data.data);
    }
    return response.data.data;
  }
  return buildMockReport(payload);
}

export async function getReport(reportId) {
  const response = await fallback(() => api.get(`/api/report/${reportId}`));
  if (response) {
    if (!hasStoredAuthToken()) {
      persistAnonymousReport(response.data.data);
    }
    return response.data.data;
  }

  if (hasStoredAuthToken()) {
    return null;
  }

  const cached = localStorage.getItem(anonymousLastReportStorageKey);
  return cached ? JSON.parse(cached) : null;
}

export function getLocalReportHistory() {
  return safeReadArray(anonymousReportHistoryStorageKey);
}

export async function getReportHistory() {
  const response = await api.get('/api/assessment/history');
  return response.data.data;
}

export async function registerUser(payload) {
  const response = await api.post('/api/auth/register', payload);
  persistAuthSession(response.data.data);
  return response.data.data;
}

export async function loginUser(payload) {
  const response = await api.post('/api/auth/login', payload);
  persistAuthSession(response.data.data);
  return response.data.data;
}

export async function fetchCurrentUser() {
  const response = await api.get('/api/auth/me');
  safeWrite(authUserStorageKey, response.data.data);
  return response.data.data;
}

export async function logoutUser() {
  try {
    await api.post('/api/auth/logout');
  } finally {
    clearAuthSession();
  }
}

export async function getAdminSnapshot() {
  const response = await fallback(() =>
    api.get('/api/home').then(() => ({
      data: {
        data: {
          contentCount: mockContent.length,
          sourceCount: 3,
          ruleCount: 1,
          note: 'V2 已把产品重心从单次测评升级为三路径对比、30 天行动计划和历史回看。',
        },
      },
    })),
  );
  return response.data.data;
}
