# 此刻校园 (Moment Campus)

> 由校园成员共同建设的校园信息共享与沉淀平台

## 项目简介

"此刻校园"是一个面向大学校园的信息共享与沉淀平台。校园中存在大量真实、有用但容易消失的信息——哪里有好吃的窗口、哪家打印店更便宜、哪里适合自习、哪里经常出现校园小猫——这些信息分散在微信群、QQ群、朋友圈和口口相传中，发布得快，消失得也快。

"此刻校园"通过地点、时间、分类、标签和有效期组织校园信息，让校园信息变得可搜索、可浏览、可验证、可更新、可收藏、可长期沉淀。

产品不是传统校园论坛，也不是普通社交平台，而是一张由校园成员共同维护的"校园生活地图"。

## 核心价值

- **信息沉淀**：让有价值的校园信息不再随时间消失
- **社区验证**：通过社区共同维护确保信息有效性
- **地图发现**：结合地图和信息流，从空间维度发现校园信息
- **轻量发布**：简单几步即可完成信息发布
- **隐私保护**：不收集用户行动轨迹，尊重用户隐私

## 当前阶段

**阶段三：完整项目开发（进行中）**

本阶段将完成从项目初始化到最终交付的完整开发流程，包括：
- 前端：React + TypeScript + Vite + Tailwind CSS
- 后端：Python + FastAPI + SQLAlchemy
- 数据库：SQLite（开发）/ PostgreSQL（生产）

## 文档目录

| 文档 | 说明 |
|------|------|
| [项目总览](docs/00_project_overview.md) | 项目背景、定位、核心价值、目标用户 |
| [产品需求文档](docs/01_product_requirements.md) | 完整 PRD，包含功能需求、非功能需求 |
| [用户角色与场景](docs/02_user_roles_and_scenarios.md) | 用户类型、需求、使用场景、用户故事 |
| [功能范围与优先级](docs/03_feature_scope_and_priority.md) | P0/P1/P2 功能分级与优先级依据 |
| [信息架构](docs/04_information_architecture.md) | 页面层级、导航结构、信息架构图 |
| [用户流程](docs/05_user_flows.md) | 核心用户流程与流程图 |
| [页面规格说明](docs/06_page_specifications.md) | 每个页面的详细功能、信息和状态说明 |
| [内容与分类设计](docs/07_content_and_category_design.md) | 内容分类、字段差异、标签体系、有效期规则 |
| [社区治理](docs/08_community_governance.md) | 审核、举报、失效确认、社区治理机制 |
| [AI 能力规划](docs/09_ai_capability_plan.md) | AI 能力边界、降级方案、实现顺序 |
| [UI/UX 设计规范](docs/10_ui_ux_design_system.md) | 颜色、字体、间距、组件规范 |
| [技术架构](docs/11_technical_architecture.md) | 前后端架构、技术选型、部署方案 |
| [数据库设计](docs/12_database_design.md) | 数据模型、字段设计、ER 图 |
| [API 接口规范](docs/13_api_specification.md) | 完整 RESTful API 文档 |
| [安全与隐私](docs/14_security_and_privacy.md) | 安全策略、权限模型、隐私保护 |
| [测试与验收](docs/15_testing_and_acceptance.md) | 测试范围、验收标准、发布检查清单 |
| [开发路线图](docs/16_development_roadmap.md) | 开发阶段、任务顺序、依赖关系 |
| [风险管理](docs/17_risk_management.md) | 产品、技术、内容、隐私风险与应对 |

## 建议阅读顺序

1. 项目总览 → 了解项目是什么
2. 产品需求文档 → 了解产品要做什么
3. 用户角色与场景 → 了解为谁而做
4. 功能范围与优先级 → 了解第一版做什么
5. 信息架构 → 了解页面结构
6. 用户流程 → 了解核心交互
7. 页面规格说明 → 了解每个页面细节
8. 内容与分类设计 → 了解数据结构
9. 数据库设计 → 了解数据模型
10. API 接口规范 → 了解接口设计
11. 技术架构 → 了解技术方案
12. UI/UX 设计规范 → 了解视觉规范
13. 安全与隐私 → 了解安全策略
14. 社区治理 → 了解运营机制
15. AI 能力规划 → 了解 AI 方案
16. 测试与验收 → 了解质量标准
17. 开发路线图 → 了解开发计划
18. 风险管理 → 了解风险与应对

## 快速启动

### 环境要求

- Node.js >= 18.0.0
- Python >= 3.10
- npm >= 9.0.0

### 前端启动

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:5173

### 后端启动

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

访问 http://localhost:8000/docs 查看 API 文档

### 数据库初始化

```bash
cd backend
alembic upgrade head
python scripts/seed_data.py
```

## 后续开发阶段

| 阶段 | 名称 | 说明 |
|------|------|------|
| 一 | 产品与技术文档 | ✅ 已完成 |
| 二 | UI/UX 设计与静态原型 | ✅ 已完成 |
| 三 | 完整项目开发 | 🔄 进行中 |
| 四 | 测试与部署 | ⏳ 待开始 |

## 项目边界

### 第一版包含

- 校园信息发布与浏览
- 地图与信息流结合
- 分类筛选与搜索
- 社区验证（有效性确认）
- 评论、点赞、收藏
- 基础管理审核
- 移动端适配

### 第一版不包含

- 多学校切换（仅支持单校）
- 关注系统与私信
- AI 语义搜索（规划但不在第一版实现）
- PWA 离线能力
- 校园实名认证
- 复杂多级组织权限

## 技术栈概览

- **前端**：React + TypeScript + Vite + Tailwind CSS + MapLibre GL JS
- **后端**：Python + FastAPI + SQLAlchemy + PostgreSQL
- **认证**：JWT
- **地图**：MapLibre GL JS / Leaflet

## 项目状态

完整项目开发进行中。阶段一（产品与技术文档）和阶段二（UI/UX 设计）已完成，当前处于阶段三（完整项目开发）。

详见 [PROJECT_STATUS.md](PROJECT_STATUS.md) 和 [DEVELOPMENT_TASKS.md](DEVELOPMENT_TASKS.md)。
