SET NAMES utf8mb4;

DELETE FROM content_info;
DELETE FROM content_source;
DELETE FROM stats_snapshot;
DELETE FROM trend_analysis;
DELETE FROM rule_config;

INSERT INTO content_source (id, name, url, collected_at, published_at, note) VALUES
(1, '国家公务员局', 'https://www.scs.gov.cn', NOW(), '2026-02-14', '官方考公信息源'),
(2, '教育部阳光高考平台', 'https://gaokao.chsi.com.cn', NOW(), '2026-02-26', '官方升学信息源'),
(3, '国家大学生就业服务平台', 'https://www.ncss.cn', NOW(), '2026-03-02', '官方就业信息源');

INSERT INTO content_info (track, title, summary, body, source_id, published_at, created_at, updated_at) VALUES
('public-service', '2026 国考时间线梳理', '覆盖公告发布时间、报名窗口、笔试与面试准备节点。', '首版以时间线和岗位条件解读为主，后续可扩展到岗位订阅。', 1, '2026-02-14', NOW(), NOW()),
('postgraduate', '考研复试与调剂节奏建议', '帮助应届生平衡准备时间与就业备选方案。', '首版强调信息整合与行动建议，不做未经验证的录取预测。', 2, '2026-02-26', NOW(), NOW()),
('employment', '春招重点行业与岗位观察', '结合招聘平台公开报告梳理互联网、制造与新能源机会。', '首版按行业趋势和岗位要求做结构化展示。', 3, '2026-03-02', NOW(), NOW());

INSERT INTO stats_snapshot (chart_key, snapshot_year, dimension_label, metric_value, source_name, note, updated_at) VALUES
('ratio-2026', '2026', '考公', 29.00, '示例权威口径', '首版总览比例', NOW()),
('ratio-2026', '2026', '考研', 24.00, '示例权威口径', '首版总览比例', NOW()),
('ratio-2026', '2026', '就业', 47.00, '示例权威口径', '首版总览比例', NOW()),
('trend', '2022', '考公', 19.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2022', '考研', 31.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2022', '就业', 50.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2023', '考公', 22.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2023', '考研', 29.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2023', '就业', 49.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2024', '考公', 25.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2024', '考研', 27.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2024', '就业', 48.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2025', '考公', 27.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2025', '考研', 26.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2025', '就业', 47.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2026', '考公', 29.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2026', '考研', 24.00, '示例权威口径', '全国趋势', NOW()),
('trend', '2026', '就业', 47.00, '示例权威口径', '全国趋势', NOW());

INSERT INTO trend_analysis (analysis_key, title, body, source_name, updated_at) VALUES
('overview', '从“冲热门”转向“求确定性”，成为近三年最显著的毕业选择变化。', '首版趋势说明强调解释性而非因果证明，建议结合政策窗口、行业景气度和深造成本做综合判断。', '官方公开数据整理示例', NOW()),
('trend', '三路径趋势解读', '考公比例上升主要反映了稳定性偏好的增强；考研比例回落与延迟就业成本上升有关；就业比例保持高位，说明多数学生仍会回归就业市场，但对岗位质量与城市选择更为谨慎。', '官方公开数据整理示例', NOW());

INSERT INTO rule_config (rule_key, weight_json, description, enabled) VALUES
('default-assessment', '{"publicService":{"stabilityPreference":10,"familyPressure":4,"englishLevel":2,"incomePreference":-2},"postgraduate":{"academicReadiness":11,"englishLevel":6,"examTolerance":6,"familyPressure":-2},"employment":{"internshipExperience":11,"incomePreference":7,"cityFlexibility":4}}', '首版推荐规则配置', 1);
