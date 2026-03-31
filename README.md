# Career Compass V2

面向本科应届毕业生的职业规划网站 Demo，帮助学生在 `考公`、`考研`、`就业` 三条路径之间做更清晰的选择。

当前版本已经实现：

- 学生端首页
- 考公 / 考研 / 就业 三个信息模块
- 职业评估问卷
- V2 个性化结果报告
- 三路径对比卡片
- 30 天行动计划
- 报告历史回看
- 数据看板
- 后台接口骨架
- Docker 一键启动

## 技术栈

- 前端：`React + Vite`
- 后端：`Spring Boot + MyBatis-Plus`
- 数据库：`MySQL`
- 缓存：`Redis`
- 部署：`Docker Compose + Nginx`

## 目录结构

```text
.
├─ frontend/                  前端项目
├─ backend/                   后端项目
├─ deploy/mysql/init/         MySQL 初始化脚本
├─ docker-compose.prod.yml    Docker 部署编排文件
└─ .env.production.example    生产环境变量模板
```

## 项目功能

### 1. 学生端

- 首页展示平台定位、三条路径入口和权威资讯
- 考公模块展示考公相关信息
- 考研模块展示考研相关信息
- 就业模块展示就业相关信息
- 职业评估问卷支持提交个人情况并生成推荐结果
- 数据看板展示考公、考研、就业比例和趋势说明

### 2. 后端能力

- 内容查询接口
- 职业评估接口
- 趋势数据接口
- 后台内容/规则/图表管理接口
- 管理接口基于 `X-Admin-Token` 做简单保护

### 3. 数据说明

当前仓库内置的是 `演示数据`，用于保证 Demo 能直接运行和展示。

数据来源分两类：

- 初始化演示数据：写在 SQL 脚本里
- 用户运行时数据：例如提交问卷后写入测评结果表

当前数据库主要包含这些表：

- `content_source`：信息来源
- `content_info`：内容资讯
- `stats_snapshot`：图表快照
- `trend_analysis`：趋势解读
- `rule_config`：推荐规则
- `assessment_result`：问卷测评结果

## 推荐的运行方式

最推荐使用 Docker 运行，因为：

- 不要求本机安装 Maven
- 不要求本机安装 Node 依赖
- 朋友拿到项目后也能直接启动

## 本地启动

### 方式一：Docker 启动，推荐

#### 1. 复制环境变量

Windows PowerShell：

```powershell
Copy-Item .env.production.example .env
```

macOS / Linux：

```bash
cp .env.production.example .env
```

#### 2. 启动项目

```powershell
docker compose --env-file .env -f docker-compose.prod.yml up -d --build
```

#### 3. 打开页面

浏览器访问：

```text
http://localhost
```

#### 4. 查看运行状态

```powershell
docker compose --env-file .env -f docker-compose.prod.yml ps
```

#### 5. 停止项目

```powershell
docker compose --env-file .env -f docker-compose.prod.yml down
```

如果你想连数据库卷一起删除，重新初始化演示数据：

```powershell
docker compose --env-file .env -f docker-compose.prod.yml down -v
```

## 如果发给朋友本地运行

你只需要把整个项目文件夹发给他，然后让他执行：

```powershell
Copy-Item .env.production.example .env
docker compose --env-file .env -f docker-compose.prod.yml up -d --build
```

然后打开：

```text
http://localhost
```

如果他电脑的 `80` 端口被占用，可以把 [docker-compose.prod.yml](./docker-compose.prod.yml) 中：

```yml
- "80:80"
```

改成：

```yml
- "8088:80"
```

然后访问：

```text
http://localhost:8088
```

## 环境变量说明

`.env.production.example` 里有这些变量：

- `MYSQL_DATABASE`：数据库名
- `MYSQL_USER`：数据库普通用户
- `MYSQL_PASSWORD`：数据库普通用户密码
- `MYSQL_ROOT_PASSWORD`：数据库 root 密码
- `ADMIN_TOKEN`：后台接口令牌
- `APP_CORS_ALLOWED_ORIGINS`：允许访问后端的前端域名

正式上线前建议你务必改掉：

- `MYSQL_PASSWORD`
- `MYSQL_ROOT_PASSWORD`
- `ADMIN_TOKEN`

## Docker 部署结构

当前编排包含 4 个容器：

- `frontend`：构建 React 项目并用 `nginx` 提供静态页面
- `backend`：构建并运行 Spring Boot 服务
- `mysql`：存储业务数据
- `redis`：预留缓存与任务扩展

## 数据持久化

当前 MySQL 和 Redis 都已经做了持久化：

- MySQL 使用 Docker volume：`mysql-data`
- Redis 使用 Docker volume：`redis-data`

这意味着：

- 普通 `docker compose down` 不会丢数据
- 重启容器不会丢数据
- 只有执行 `down -v` 或手动删 volume 才会清空数据

## 初始化数据说明

MySQL 初始化脚本在：

- [deploy/mysql/init/001_schema.sql](./deploy/mysql/init/001_schema.sql)
- [deploy/mysql/init/002_seed_demo.sql](./deploy/mysql/init/002_seed_demo.sql)

它们只会在 `MySQL volume 第一次创建时` 执行。

如果你已经运行过一次，再修改初始化 SQL，不会自动重新导入。  
这时需要先删除 volume 再重新启动。

## 管理接口说明

后台接口路径以 `/admin` 开头，例如：

- `POST /admin/content/save`
- `POST /admin/stats/import`
- `POST /admin/rule/save`

调用这些接口时，需要带请求头：

```text
X-Admin-Token: 你的 ADMIN_TOKEN
```

## 开发说明

### 前端单独开发

```powershell
cd frontend
cmd /c npm install
cmd /c npm run dev
```

### 后端单独开发

如果你本机有 Maven：

```powershell
cd backend
mvn spring-boot:run
```

如果你命令行里没有 `mvn`，但 IDEA 能运行项目，通常说明 IDEA 在用自己的 Maven 环境。

## 当前状态

这份 Demo 已经完成并验证过：

- Docker 镜像可成功构建
- Docker Compose 可成功启动
- 首页可访问
- 数据看板可访问
- 职业评估与报告生成功能可用
- 管理接口鉴权可用

## 后续建议

如果你后面要把它继续做成正式产品，建议下一步优先做：

1. 后台管理页面
2. 真实权威数据采集与审核流程
3. 用户登录与报告留存
4. 更细颗粒度的专业 / 省份 / 学校分析
5. 域名、HTTPS 和正式生产部署

