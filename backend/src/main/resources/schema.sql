SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS app_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(64) NOT NULL,
    role VARCHAR(16) NOT NULL DEFAULT 'USER',
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_session (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    token VARCHAR(128) NOT NULL UNIQUE,
    created_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    CONSTRAINT fk_auth_user FOREIGN KEY (user_id) REFERENCES app_user (id)
);

CREATE TABLE IF NOT EXISTS content_source (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    url VARCHAR(255) NOT NULL,
    collected_at DATETIME NOT NULL,
    published_at DATE,
    note VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS content_info (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    track VARCHAR(32) NOT NULL,
    title VARCHAR(150) NOT NULL,
    summary VARCHAR(300) NOT NULL,
    body TEXT,
    source_id BIGINT,
    published_at DATE NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_content_source FOREIGN KEY (source_id) REFERENCES content_source (id)
);

CREATE TABLE IF NOT EXISTS stats_snapshot (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    chart_key VARCHAR(32) NOT NULL,
    snapshot_year VARCHAR(8) NOT NULL,
    dimension_label VARCHAR(32) NOT NULL,
    metric_value DECIMAL(5,2) NOT NULL,
    source_name VARCHAR(120) NOT NULL,
    note VARCHAR(255),
    updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS trend_analysis (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    analysis_key VARCHAR(32) NOT NULL,
    title VARCHAR(150) NOT NULL,
    body TEXT NOT NULL,
    source_name VARCHAR(120) NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS rule_config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    rule_key VARCHAR(64) NOT NULL,
    weight_json TEXT NOT NULL,
    description VARCHAR(255),
    enabled TINYINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS assessment_result (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT,
    report_code VARCHAR(64) NOT NULL,
    major_category VARCHAR(32) NOT NULL,
    school_tier VARCHAR(32) NOT NULL,
    academic_readiness INT NOT NULL,
    english_level INT NOT NULL,
    family_pressure INT NOT NULL,
    city_flexibility INT NOT NULL,
    stability_preference INT NOT NULL,
    income_preference INT NOT NULL,
    exam_tolerance INT NOT NULL,
    internship_experience INT NOT NULL,
    public_service_score INT NOT NULL,
    postgraduate_score INT NOT NULL,
    employment_score INT NOT NULL,
    recommendation VARCHAR(32) NOT NULL,
    reasons_json TEXT NOT NULL,
    action_plan_json TEXT NOT NULL,
    narrative TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_assessment_user FOREIGN KEY (user_id) REFERENCES app_user (id)
);
