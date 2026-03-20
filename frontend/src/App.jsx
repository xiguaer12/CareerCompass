import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';
import { PieChart, LineChart, RadarChart } from 'echarts/charts';
import { GridComponent, LegendComponent, RadarComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import {
  getAdminSnapshot,
  getContentList,
  getDashboardData,
  getHomeData,
  getReport,
  submitAssessment,
} from './api';

echarts.use([PieChart, LineChart, RadarChart, GridComponent, LegendComponent, RadarComponent, TooltipComponent, CanvasRenderer]);

const tracks = {
  'public-service': {
    title: '考公规划',
    accent: '稳态上岸',
    description: '围绕公告、岗位条件、考试节奏与备考策略，帮学生看清投入产出。',
  },
  postgraduate: {
    title: '考研规划',
    accent: '深造判断',
    description: '用院校层级、学术准备度和延迟就业成本，帮助学生评估深造是否值得。',
  },
  employment: {
    title: '就业规划',
    accent: '机会转化',
    description: '结合行业趋势、岗位要求和个人经历，把“想法”转成可执行的求职路径。',
  },
};

function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">CC</span>
          <div>
            <div className="brand-name">Career Compass</div>
            <div className="brand-copy">应届生职业规划平台</div>
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/">首页</NavLink>
          <NavLink to="/track/public-service">考公</NavLink>
          <NavLink to="/track/postgraduate">考研</NavLink>
          <NavLink to="/track/employment">就业</NavLink>
          <NavLink to="/assessment">职业评估</NavLink>
          <NavLink to="/dashboard">数据看板</NavLink>
          <NavLink to="/admin">后台概览</NavLink>
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/track/:trackKey" element={<TrackPage />} />
          <Route path="/assessment" element={<AssessmentPage />} />
          <Route path="/report/:reportId" element={<ReportPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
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
          <p className="eyebrow">面向本科应届毕业生</p>
          <h1>{data.heroTitle}</h1>
          <p className="lead">{data.summary}</p>
          <div className="cta-row">
            <NavLink className="button primary" to="/assessment">
              开始职业评估
            </NavLink>
            <NavLink className="button secondary" to="/dashboard">
              查看趋势数据
            </NavLink>
          </div>
        </div>
        <div className="hero-card">
          <h3>产品定位</h3>
          <p>{data.heroSubtitle}</p>
          <div className="stat-grid">
            {data.spotlightStats.map((item) => (
              <article key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="grid two">
        <div className="panel">
          <div className="section-head">
            <h2>三条主路径</h2>
            <p>把抽象选择拆成可比较的投入、风险与回报。</p>
          </div>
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
          <div className="section-head">
            <h2>决策时间轴</h2>
            <p>帮助学生预判高密度决策期，而不是被信息推着走。</p>
          </div>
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
        <div className="section-head">
          <h2>最新权威资讯</h2>
          <p>首版支持对接官方公开信息，并保留来源与时间戳。</p>
        </div>
        <div className="content-list">
          {data.featuredContent.map((item) => (
            <article className="content-card" key={item.id}>
              <div className="tag">{item.sourceName}</div>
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
    <section className="panel">
      <div className="section-head">
        <p className="eyebrow">{track.accent}</p>
        <h1>{track.title}</h1>
        <p>{track.description}</p>
      </div>
      <div className="content-list">
        {items.map((item) => (
          <article className="content-card" key={item.id}>
            <div className="tag">{item.sourceName}</div>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <footer>{item.publishedAt}</footer>
          </article>
        ))}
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

  const fields = [
    ['academicReadiness', '学术准备度'],
    ['englishLevel', '英语水平'],
    ['familyPressure', '家庭经济压力'],
    ['cityFlexibility', '城市接受度'],
    ['stabilityPreference', '稳定性偏好'],
    ['incomePreference', '收入上限偏好'],
    ['examTolerance', '长期备考承受力'],
    ['internshipExperience', '实习经历强度'],
  ];

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    const result = await submitAssessment(form);
    navigate(`/report/${result.id}`);
  }

  return (
    <section className="panel">
      <div className="section-head">
        <p className="eyebrow">轻量评估</p>
        <h1>职业规划问卷</h1>
        <p>首版采用 10 项结构化信息做规则评分，再生成解释型报告。</p>
      </div>

      <form className="assessment-form" onSubmit={handleSubmit}>
        <label>
          <span>专业大类</span>
          <select
            value={form.majorCategory}
            onChange={(event) => setForm({ ...form, majorCategory: event.target.value })}
          >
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

        {fields.map(([key, label]) => (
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
          {submitting ? '生成中...' : '生成报告'}
        </button>
      </form>
    </section>
  );
}

function ReportPage() {
  const { reportId } = useParams();
  const [report, setReport] = useState(null);

  useEffect(() => {
    getReport(reportId).then(setReport);
  }, [reportId]);

  const chartOption = useMemo(() => {
    if (!report) {
      return {};
    }

    return {
      tooltip: {},
      radar: {
        radius: '60%',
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
              value: [
                report.scores.publicService,
                report.scores.postgraduate,
                report.scores.employment,
              ],
              areaStyle: { color: 'rgba(241, 123, 80, 0.24)' },
              lineStyle: { color: '#f17b50' },
            },
          ],
        },
      ],
    };
  }, [report]);

  if (!report) {
    return <section className="panel">正在生成或加载报告...</section>;
  }

  return (
    <section className="grid two">
      <div className="panel">
        <p className="eyebrow">推荐结果</p>
        <h1>{report.recommendation}</h1>
        <p className="lead">{report.narrative}</p>
        <ReactEChartsCore echarts={echarts} option={chartOption} style={{ height: 320 }} />
      </div>

      <div className="panel">
        <div className="section-head">
          <h2>关键判断依据</h2>
          <p>结果来自规则评分，不把生成式文本当作决策源头。</p>
        </div>
        <ul className="bullet-list">
          {report.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>

        <div className="section-head">
          <h2>下一步行动</h2>
          <p>把建议变成未来 2 到 6 周内可以执行的动作。</p>
        </div>
        <ul className="bullet-list">
          {report.actionPlan.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboardData().then(setData);
  }, []);

  const pieOption = useMemo(() => {
    if (!data) {
      return {};
    }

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
    if (!data) {
      return {};
    }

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
        <div className="section-head">
          <h2>近年趋势对比</h2>
          <p>首版先按全国口径展示，后续可扩展到专业或省份维度。</p>
        </div>
        <ReactEChartsCore echarts={echarts} option={lineOption} style={{ height: 360 }} />
      </section>
    </>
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
      <div className="section-head">
        <p className="eyebrow">管理端预览</p>
        <h1>内容、规则与图表快照</h1>
        <p>这里保留了首版后台入口，方便后续接入权限和管理流程。</p>
      </div>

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

export default App;
