import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';
import { PieChart, LineChart, RadarChart } from 'echarts/charts';
import { GridComponent, LegendComponent, RadarComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import {
  clearLegacyReportCache,
  clearAuthSession,
  fetchCurrentUser,
  getAdminSnapshot,
  getContentList,
  getDashboardData,
  getHomeData,
  getLocalReportHistory,
  getReport,
  getReportHistory,
  getStoredUser,
  hasStoredAuthToken,
  loginUser,
  logoutUser,
  registerUser,
  submitAssessment,
} from './api';

echarts.use([PieChart, LineChart, RadarChart, GridComponent, LegendComponent, RadarComponent, TooltipComponent, CanvasRenderer]);

const tracks = {
  'public-service': {
    title: '考公规划',
    accent: '稳态路径',
    description: '围绕考试节点、岗位限制、竞争强度和确定性，帮助用户判断是否要重仓考公。',
    audience: ['看重稳定性', '能接受中长期准备', '愿意围绕岗位约束做选择'],
    output: ['岗位条件解读', '时间线提醒', '备考策略与保底方案'],
  },
  postgraduate: {
    title: '考研规划',
    accent: '深造路径',
    description: '围绕学术准备度、换赛道意愿和延迟就业成本，帮助用户判断深造是否值得。',
    audience: ['有学术基础', '希望换赛道或提升学历', '愿意承担较长准备周期'],
    output: ['院校层级判断', '科目可行性评估', '深造与就业并行策略'],
  },
  employment: {
    title: '就业规划',
    accent: '落地路径',
    description: '围绕岗位机会、实践经历和城市选择，把求职从想法转成节奏明确的执行方案。',
    audience: ['希望尽快拿反馈', '已有一定实习或项目经历', '更看重现金流和成长速度'],
    output: ['岗位池搭建', '求职节奏建议', 'offer 比较与保底策略'],
  },
};

const assessmentSliders = [
  ['academicReadiness', '学术准备度'],
  ['englishLevel', '英语水平'],
  ['familyPressure', '家庭经济压力'],
  ['cityFlexibility', '城市接受度'],
  ['stabilityPreference', '稳定性偏好'],
  ['incomePreference', '收入上限偏好'],
  ['examTolerance', '长期备考承受力'],
  ['internshipExperience', '实习经历强度'],
];

function App() {
  const [currentUser, setCurrentUser] = useState(getStoredUser());
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    clearLegacyReportCache();

    if (!hasStoredAuthToken()) {
      setAuthReady(true);
      return;
    }

    fetchCurrentUser()
      .then((user) => setCurrentUser(user))
      .catch(() => {
        clearAuthSession();
        setCurrentUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  async function handleLogout() {
    await logoutUser();
    setCurrentUser(null);
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">CC</span>
          <div>
            <div className="brand-name">Career Compass V2</div>
            <div className="brand-copy">应届生职业决策辅助平台</div>
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/">首页</NavLink>
          <NavLink to="/track/public-service">考公</NavLink>
          <NavLink to="/track/postgraduate">考研</NavLink>
          <NavLink to="/track/employment">就业</NavLink>
          <NavLink to="/assessment">职业评估</NavLink>
          <NavLink to="/dashboard">数据看板</NavLink>
          <NavLink to="/history">报告历史</NavLink>
          <NavLink to="/admin">后台概览</NavLink>
          {authReady && currentUser ? (
            <>
              <span className="nav-user">{currentUser.nickname}</span>
              <button className="button secondary nav-button" type="button" onClick={handleLogout}>
                退出登录
              </button>
            </>
          ) : (
            authReady && (
              <NavLink to="/auth">登录 / 注册</NavLink>
            )
          )}
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/track/:trackKey" element={<TrackPage />} />
          <Route path="/assessment" element={<AssessmentPage />} />
          <Route path="/report/:reportId" element={<ReportPage currentUser={currentUser} />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/history" element={<HistoryPage currentUser={currentUser} />} />
          <Route path="/auth" element={<AuthPage currentUser={currentUser} onAuthSuccess={setCurrentUser} />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}

function HomePage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getHomeData().then(setData);
  }, []);

  if (!data) {
    return <section className="panel">正在加载首页内容...</section>;
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">V2 决策引擎</p>
          <h1>{data.heroTitle}</h1>
          <p className="lead">{data.summary}</p>
          <div className="cta-row">
            <NavLink className="button primary" to="/assessment">
              开始职业评估
            </NavLink>
            <NavLink className="button secondary" to="/history">
              查看历史报告
            </NavLink>
          </div>
        </div>
        <div className="hero-card">
          <h3>本轮升级重点</h3>
          <div className="feature-list">
            <div>
              <strong>三路径对比</strong>
              <span>不只给一个结论，同时给主推和备选方案。</span>
            </div>
            <div>
              <strong>30 天计划</strong>
              <span>把职业建议变成接下来 4 周能执行的动作。</span>
            </div>
            <div>
              <strong>历史追踪</strong>
              <span>支持回看最近报告，观察自己判断变化。</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <SectionHead
          title="如何使用这套 V2 能力"
          description="先做决策，再看数据，最后进入执行。整个流程应该服务于取舍，而不是制造更多信息噪音。"
        />
        <div className="step-grid">
          {[
            { step: '01', title: '完成评估', detail: '系统基于偏好、能力和约束，计算三条路径的适配度。' },
            { step: '02', title: '比较主备方案', detail: '重点看主推路径和备选路径的成本、周期、风险差异。' },
            { step: '03', title: '进入 30 天行动', detail: '把建议变成四周计划，避免只看结果不推进。' },
          ].map((item) => (
            <article className="step-card" key={item.step}>
              <span>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid two">
        <div className="panel">
          <SectionHead title="三条主路径" description="所有页面都围绕同一件事：帮助应届生做更低后悔概率的职业选择。" />
          <div className="track-grid">
            {Object.entries(tracks).map(([key, value]) => (
              <NavLink className="track-card" key={key} to={`/track/${key}`}>
                <span>{value.accent}</span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </NavLink>
            ))}
          </div>
        </div>

        <div className="panel">
          <SectionHead title="近期关键节点" description="不是所有时间点都该重仓同一路线，V2 更强调节奏管理和备用方案。" />
          <div className="timeline">
            {data.timeline.map((item) => (
              <div className="timeline-item" key={item.month}>
                <span>{item.month}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <SectionHead title="最近权威信息" description="V2 仍然坚持白名单信源和结构化展示，不走全网信息堆砌路线。" />
        <div className="content-list">
          {data.featuredContent.map((item) => (
            <article className="content-card" key={item.id}>
              <div className="tag">{item.sourceName || '官方来源'}</div>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <footer>{item.publishedAt}</footer>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function TrackPage() {
  const { trackKey } = useParams();
  const [items, setItems] = useState([]);

  useEffect(() => {
    getContentList(trackKey).then(setItems);
  }, [trackKey]);

  const track = tracks[trackKey] || tracks.employment;

  return (
    <section className="grid two">
      <div className="panel">
        <p className="eyebrow">{track.accent}</p>
        <h1>{track.title}</h1>
        <p className="lead">{track.description}</p>
        <div className="mini-section">
          <h3>更适合谁</h3>
          <ul className="bullet-list">
            {track.audience.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="mini-section">
          <h3>你会得到什么</h3>
          <ul className="bullet-list">
            {track.output.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel">
        <SectionHead title="相关信息" description="当前内容仍然是演示级别，但已经保持了来源、时间和路径分类的一致性。" />
        <div className="content-list">
          {items.map((item) => (
            <article className="content-card" key={item.id}>
              <div className="tag">{item.sourceName || '官方来源'}</div>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <footer>{item.publishedAt}</footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AssessmentPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    majorCategory: '工学',
    schoolTier: '普通本科',
    academicReadiness: 3,
    englishLevel: 3,
    familyPressure: 3,
    cityFlexibility: 3,
    stabilityPreference: 4,
    incomePreference: 3,
    examTolerance: 3,
    internshipExperience: 2,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    const result = await submitAssessment(form);
    navigate(`/report/${result.id}`);
  }

  return (
    <section className="grid assessment-layout">
      <div className="panel">
        <SectionHead title="职业评估 V2" description="评估不再只输出一个结论，而是输出主推路径、备选路径、三路径对比和 30 天行动计划。" />
        <form className="assessment-form" onSubmit={handleSubmit}>
          <label>
            <span>专业大类</span>
            <select value={form.majorCategory} onChange={(event) => setForm({ ...form, majorCategory: event.target.value })}>
              <option>工学</option>
              <option>管理学</option>
              <option>文学</option>
              <option>法学</option>
              <option>理学</option>
            </select>
          </label>

          <label>
            <span>学校层级</span>
            <select value={form.schoolTier} onChange={(event) => setForm({ ...form, schoolTier: event.target.value })}>
              <option>985/211</option>
              <option>普通本科</option>
              <option>民办本科</option>
            </select>
          </label>

          {assessmentSliders.map(([key, label]) => (
            <label key={key}>
              <span>
                {label}
                <strong>{form[key]}</strong>
              </span>
              <input
                type="range"
                min="1"
                max="5"
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: Number(event.target.value) })}
              />
            </label>
          ))}

          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? '生成中...' : '生成 V2 报告'}
          </button>
        </form>
      </div>

      <div className="panel">
        <SectionHead title="你将得到什么" description="登录后，报告会自动归档到账号里，方便跨设备回看。" />
        <div className="feature-list">
          <div>
            <strong>主推 + 备选</strong>
            <span>系统会告诉你当前主线应该押哪条，同时保留哪条做风险对冲。</span>
          </div>
          <div>
            <strong>三路径卡片对比</strong>
            <span>每条路径都给出匹配度、投入、周期、风险和适合理由。</span>
          </div>
          <div>
            <strong>30 天行动计划</strong>
            <span>结果会直接拆成四周任务，而不是停在“建议”层面。</span>
          </div>
          <div>
            <strong>账号历史同步</strong>
            <span>登录后生成的报告会进入你的账号历史，而不只保存在当前浏览器。</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReportPage({ currentUser }) {
  const { reportId } = useParams();
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [reportData, historyData] = await Promise.all([
        getReport(reportId),
        currentUser ? getReportHistory().catch(() => []) : Promise.resolve(getLocalReportHistory()),
      ]);

      if (cancelled) {
        return;
      }

      setReport(reportData);
      setHistory(historyData);
      setMissing(!reportData);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [currentUser, reportId]);

  const chartOption = useMemo(() => {
    if (!report) {
      return {};
    }
    return {
      tooltip: {},
      radar: {
        radius: '64%',
        indicator: [
          { name: '考公', max: 100 },
          { name: '考研', max: 100 },
          { name: '就业', max: 100 },
        ],
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [report.scores.publicService, report.scores.postgraduate, report.scores.employment],
              areaStyle: { color: 'rgba(241, 123, 80, 0.22)' },
              lineStyle: { color: '#f17b50' },
            },
          ],
        },
      ],
    };
  }, [report]);

  if (!report && !missing) {
    return <section className="panel">正在加载 V2 报告...</section>;
  }

  if (missing) {
    return (
      <section className="panel">
        <SectionHead title="报告不存在或无权访问" description="如果这是登录后生成的报告，请先确认你当前登录的是生成该报告的账号。" />
      </section>
    );
  }

  return (
    <>
      <section className="grid report-hero">
        <div className="panel">
          <p className="eyebrow">主推路径</p>
          <h1>{report.recommendation}</h1>
          <p className="lead">{report.summaryHeadline}</p>
          <div className="dual-recommendation">
            <div>
              <span>主线</span>
              <strong>{report.recommendation}</strong>
            </div>
            <div>
              <span>备选</span>
              <strong>{report.secondaryRecommendation}</strong>
            </div>
            <div>
              <span>生成时间</span>
              <strong>{report.createdAt}</strong>
            </div>
          </div>
          <p className="report-narrative">{report.narrative}</p>
        </div>

        <div className="panel">
          <SectionHead title="三路径分数" description="这张图适合快速看差距，但真正的决策仍然要结合下方的路径卡片和行动计划。" />
          <ReactEChartsCore echarts={echarts} option={chartOption} style={{ height: 320 }} />
        </div>
      </section>

      <section className="panel">
        <SectionHead title="三路径对比" description="V2 的核心不再是只给一个答案，而是把三条路摆出来进行比较。" />
        <div className="comparison-grid">
          {report.comparisonCards.map((card) => (
            <article className={`comparison-card ${report.recommendation.startsWith(card.label) ? 'is-primary' : ''}`} key={card.key}>
              <div className="comparison-head">
                <div>
                  <span className="tag">{card.matchLevel}</span>
                  <h3>{card.label}</h3>
                </div>
                <strong>{card.score}</strong>
              </div>
              <p>{card.fitSummary}</p>
              <div className="metric-grid">
                <Metric label="投入" value={card.effortLevel} />
                <Metric label="周期" value={card.cycleLabel} />
                <Metric label="确定性" value={card.certaintyLabel} />
                <Metric label="上限" value={card.upsideLabel} />
                <Metric label="城市自由度" value={card.cityFreedomLabel} />
              </div>
              <div className="comparison-columns">
                <div>
                  <h4>更适合</h4>
                  <ul className="bullet-list compact">
                    {card.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>要注意</h4>
                  <ul className="bullet-list compact">
                    {card.cautions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid two">
        <div className="panel">
          <SectionHead title="关键判断依据" description="这些内容来自规则评分，不是让 AI 直接替你做决定。" />
          <ul className="bullet-list">
            {report.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>

          <SectionHead title="立即动作" description="这部分更适合今天就开始执行。" />
          <ul className="bullet-list">
            {report.actionPlan.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <SectionHead title="关键节点" description="如果这三个节点都推进不了，说明当前主线需要重新评估。" />
          <ul className="milestone-list">
            {report.nextMilestones.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid report-bottom">
        <div className="panel">
          <SectionHead title="30 天行动计划" description="把结果落成未来 4 周的执行节奏，比一句“建议你考研”更有用。" />
          <div className="week-grid">
            {report.monthlyPlan.map((week) => (
              <article className="week-card" key={week.week}>
                <span>{week.week}</span>
                <h3>{week.focus}</h3>
                <ul className="bullet-list compact">
                  {week.tasks.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        <div className="panel">
          <SectionHead
            title="最近报告"
            description={currentUser ? '登录后生成的报告会归档到账号下，这里展示的是你的最近历史。' : '当前为匿名模式，最近报告仅保存在当前浏览器。'}
          />
          <div className="history-list">
            {history.length === 0 ? (
              <div className="note-panel">还没有历史报告。先完成一次职业评估。</div>
            ) : (
              history.map((item) => (
                <NavLink className="history-card" key={item.id} to={`/report/${item.id}`}>
                  <div>
                    <strong>{item.recommendation}</strong>
                    <p>{item.summaryHeadline}</p>
                  </div>
                  <span>{item.createdAt}</span>
                </NavLink>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboardData().then(setData);
  }, []);

  const pieOption = useMemo(() => {
    if (!data) return {};
    return {
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['45%', '72%'],
          data: data.overview.ratios.map((item) => ({ name: item.label, value: item.value })),
          label: { color: '#f6efe3' },
        },
      ],
    };
  }, [data]);

  const lineOption = useMemo(() => {
    if (!data) return {};
    return {
      tooltip: { trigger: 'axis' },
      legend: { textStyle: { color: '#f6efe3' } },
      xAxis: {
        type: 'category',
        data: data.trend.years,
        axisLabel: { color: '#d7cfbf' },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#d7cfbf', formatter: '{value}%' },
      },
      series: [
        { name: '考公', type: 'line', smooth: true, data: data.trend.publicService },
        { name: '考研', type: 'line', smooth: true, data: data.trend.postgraduate },
        { name: '就业', type: 'line', smooth: true, data: data.trend.employment },
      ],
    };
  }, [data]);

  if (!data) {
    return <section className="panel">正在加载趋势数据...</section>;
  }

  return (
    <>
      <section className="grid two">
        <div className="panel">
          <p className="eyebrow">总体去向</p>
          <h1>应届生三路径分布</h1>
          <p>{data.overview.headline}</p>
          <ReactEChartsCore echarts={echarts} option={pieOption} style={{ height: 340 }} />
          <small>{data.overview.sourceNote}</small>
        </div>

        <div className="panel accent-panel">
          <p className="eyebrow">趋势解读</p>
          <h2>为什么越来越多人选择“求稳”</h2>
          <p>{data.trend.analysis}</p>
          <div className="quote-box">
            <span>数据来源</span>
            <strong>{data.trend.source}</strong>
            <span>更新时间 {data.trend.updatedAt}</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <SectionHead title="近年趋势对比" description="V2 仍然坚持数据看板只是辅助视角，不把趋势图包装成因果结论。" />
        <ReactEChartsCore echarts={echarts} option={lineOption} style={{ height: 360 }} />
      </section>
    </>
  );
}

function HistoryPage({ currentUser }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(Boolean(currentUser));

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!currentUser) {
        setHistory(getLocalReportHistory());
        setLoading(false);
        return;
      }

      const items = await getReportHistory().catch(() => []);
      if (!cancelled) {
        setHistory(items);
        setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  return (
    <section className="panel">
      <SectionHead
        title="报告历史"
        description={currentUser ? '这里展示当前账号下的历史报告，你在不同设备登录后也可以继续回看。' : '当前未登录，因此这里只能展示当前浏览器里的匿名历史。登录后可以把后续报告归档到账号。'}
      />
      {!currentUser && (
        <div className="note-panel auth-callout">
          <strong>想要跨设备同步报告？</strong>
          <p>先去登录或注册账号，之后新生成的报告就会自动写入账号历史。</p>
          <NavLink className="button primary inline-button" to="/auth">
            去登录 / 注册
          </NavLink>
        </div>
      )}
      <div className="history-list">
        {loading ? (
          <div className="note-panel">正在加载你的报告历史...</div>
        ) : history.length === 0 ? (
          <div className="note-panel">还没有历史报告。先去完成一次职业评估。</div>
        ) : (
          history.map((item) => (
            <NavLink className="history-card" key={item.id} to={`/report/${item.id}`}>
              <div>
                <strong>{item.recommendation}</strong>
                <p>{item.summaryHeadline}</p>
              </div>
              <span>{item.createdAt}</span>
            </NavLink>
          ))
        )}
      </div>
    </section>
  );
}

function AuthPage({ currentUser, onAuthSuccess }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    nickname: '',
    email: '',
    password: '',
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const session =
        mode === 'register'
          ? await registerUser(form)
          : await loginUser({ email: form.email, password: form.password });
      onAuthSuccess(session.user);
      navigate('/history');
    } catch (submitError) {
      setError(mode === 'register' ? '注册失败，请检查邮箱是否已被使用。' : '登录失败，请检查邮箱和密码。');
    } finally {
      setSubmitting(false);
    }
  }

  if (currentUser) {
    return (
      <section className="panel">
        <SectionHead title="你已经登录" description={`当前账号：${currentUser.nickname}（${currentUser.email}）`} />
        <div className="cta-row">
          <NavLink className="button primary" to="/history">
            查看账号历史
          </NavLink>
          <NavLink className="button secondary" to="/assessment">
            继续做评估
          </NavLink>
        </div>
      </section>
    );
  }

  return (
    <section className="grid auth-layout">
      <div className="panel">
        <SectionHead title="账号中心" description="注册后，新的职业评估报告会自动归档到你的账号，方便跨设备查看和回看决策变化。" />
        <div className="tab-row">
          <button className={`tab-button ${mode === 'login' ? 'is-active' : ''}`} type="button" onClick={() => setMode('login')}>
            登录
          </button>
          <button className={`tab-button ${mode === 'register' ? 'is-active' : ''}`} type="button" onClick={() => setMode('register')}>
            注册
          </button>
        </div>
        <form className="assessment-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label>
              <span>昵称</span>
              <input value={form.nickname} onChange={(event) => setForm({ ...form, nickname: event.target.value })} />
            </label>
          )}
          <label>
            <span>邮箱</span>
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label>
            <span>密码</span>
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          {error && <div className="form-error">{error}</div>}
          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? '提交中...' : mode === 'register' ? '创建账号' : '登录'}
          </button>
        </form>
      </div>

      <div className="panel">
        <SectionHead title="登录后会发生什么" description="这轮升级先把最关键的账号闭环补上，让报告真正变成长期资产。" />
        <div className="feature-list">
          <div>
            <strong>报告归档</strong>
            <span>登录后生成的测评报告会写入账号历史，而不只存在当前浏览器。</span>
          </div>
          <div>
            <strong>跨设备查看</strong>
            <span>同一账号在不同电脑登录后，都能看到自己的最近报告。</span>
          </div>
          <div>
            <strong>便于后续扩展</strong>
            <span>后面可以在这个基础上继续接收藏、个人偏好和后台权限。</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function AdminPage() {
  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    getAdminSnapshot().then(setSnapshot);
  }, []);

  if (!snapshot) {
    return <section className="panel">正在加载后台概览...</section>;
  }

  return (
    <section className="panel">
      <SectionHead title="后台概览" description="V2 仍然保留轻量后台接口。下一阶段适合补真正的后台管理页面和数据来源审核流。" />
      <div className="stat-grid">
        <article>
          <strong>{snapshot.contentCount}</strong>
          <span>内容条目</span>
        </article>
        <article>
          <strong>{snapshot.sourceCount}</strong>
          <span>数据来源</span>
        </article>
        <article>
          <strong>{snapshot.ruleCount}</strong>
          <span>推荐规则</span>
        </article>
      </div>
      <div className="note-panel">{snapshot.note}</div>
    </section>
  );
}

function SectionHead({ title, description }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric-pill">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
