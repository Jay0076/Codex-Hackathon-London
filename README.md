# Thailand Wellness Activities Demo

**Live demo:** [WellDay on Render](https://picca-qqy8.onrender.com/)

## English

An English-language, front-end-only foundation for a Thailand health and wellness activity discovery demo. The activity catalogue includes fictional placeholder content. Thailand Guide provides in-app city introductions and provider-listed regular experiences with locally bundled photographs; Thai-speaking teammates should review changeable local details.

### Run locally

No package installation is required. From the project folder, run:

```bash
node serve-demo.mjs
```

Then open <http://localhost:4173>.

### Project structure

- `index.html` — document shell and entry point
- `src/main.js` — app bootstrap
- `src/app.js` — hash-based page routing and shared interactions
- `src/components/` — reusable navigation shell, activity card, and illustrative map panel
- `src/pages/` — Explore, Thailand Guide, My Challenge, and Profile/Sign In screens
- `src/data/activityTypes.js` — shared activity data contract
- `src/data/demoActivities.js` — fictional placeholder activity records
- `src/styles.css` — design tokens, responsive layout, and component styles

### Handoff notes

- Keep all visible demo interface copy in English.
- Replace fictional activity and guide content with locally verified information; keep the shared activity fields stable where possible.
- The map, location, authentication, payment, and health-data integrations are visual/demo placeholders. No real location permission, account, payment, or health data is used.
- Registration and organizer-confirmed attendance should remain separate states when feature work is added.

## 中文

**线上演示：** [WellDay on Render](https://picca-qqy8.onrender.com/)

这是一个英文界面的泰国健康活动发现 Demo 前端基础框架。当前活动和指南内容均为虚构占位数据；请由泰国队友替换并核验本地信息。

### 本地运行

无需安装依赖。在项目文件夹中运行：

```bash
python3 -m http.server 4173
```

然后打开 <http://localhost:4173>。

### 项目结构

- `index.html` — 页面外壳和入口
- `src/main.js` — 应用启动
- `src/app.js` — 基于 hash 的页面路由和共享交互
- `src/components/` — 可复用导航外壳、活动卡片和示意地图
- `src/pages/` — Explore、Thailand Guide、My Challenge、Profile/Sign In 页面
- `src/data/activityTypes.js` — 共享活动数据契约
- `src/data/demoActivities.js` — 虚构的活动占位数据
- `src/styles.css` — 设计变量、响应式布局和组件样式

### 交接说明

- 所有 Demo 可见界面文案保持英文。
- 使用泰国本地队友核验过的信息替换虚构活动/指南内容；尽量保持共享活动字段稳定。
- 地图、定位、认证、支付和健康数据集成目前都是视觉/演示占位，不会访问真实定位、账号、支付或健康数据。
- 后续功能应继续区分报名状态与主办方确认的实际参与状态。

## Community demo / 社区演示

The `hmz-community` branch fits the latest WellDay UI and adds a searchable two-column feed, 16 fictional stories, 57 sample comments, mixed photo/video uploads, local persistence, event guest lists, and demo messages. No login is required. See [the community guide](docs/COMMUNITY.md) for media limits, stock-photo credits, the event-team interface, and tests. Run `node serve-demo.mjs` for video seeking support; no packages are needed.

社区适配最新 WellDay UI：双列信息流、搜索、16 条虚构帖子与 57 条样例评论、图片／视频混合发布、活动报名者和演示私信。无需登录；详见[社区说明](docs/COMMUNITY.md)。使用 `node serve-demo.mjs` 启动可拖动进度的视频预览，无需安装依赖。

## Health & AI module / 健康与 AI

The health feature follows the latest WellDay shell and has separate Collect data, View data and AI conversation pages under `#/health`. Wearable values are fictional; chat uses the real OpenAI Responses API when configured. Explicit consent is required before sending a message. Conversations include bounded recent context; no automatic AI call happens on page load.

For the full app, use Node.js 22+, create `.env.local` using `.env.example` as a reference (preserve existing secrets), set `OPENAI_API_KEY`, then run:

```bash
node server/index.js
```

Open `http://127.0.0.1:4173/#/health`. If another demo uses this port, choose another: `PORT=48762 node server/index.js`. No npm dependencies or database are required. A static Python server still serves the original shell, but cannot run AI endpoints. A promotional code is not an API key; configure a valid funded OpenAI project key and restart after changing it.

Run `node --test tests/*.test.js tests/*.test.mjs` to include health, community and activity guest-list regression tests. Tests mock OpenAI and do not prove a live call. Optional browser QA uses `tests/browser-smoke.mjs` with an existing Playwright installation. See [the bilingual health handoff](docs/HEALTH_AI.md) for routes, request/response fields, consent, limits and the recommendation event contract. Actual event collection, verified provider suitability and activity ranking remain teammate-owned.

健康模块已适配最新 WellDay，并拆成收集、查看、AI 对话三个页面。收集和查看不会调用 AI；用户同意并发消息后才会真实调用 OpenAI。设备数据为虚构数据，不读取真实健康资料。按 `.env.example` 配置 `.env.local` 后用上述 Node 命令运行；无需安装 npm 包。兑换码不是 API Key，真实联调需要有效密钥和额度。自动测试使用模拟响应，不代表真实 API 已调用。队友通过 `health-profile:updated` 事件接收用户明确应用的活动需求，详细中英说明见上述文档。

## Thailand Guide

- Thailand Guide (`#/guide`) is a compact hub with six entries in order: cities, transport, food, travel, experiences and healthcare. Four city pages have Discover, Plan your time and Events sections, covering local character, food, areas to stay and a suggested day. Eight provider-listed regular experiences have in-app details, city/interest filters and a device-local saved shortlist. Existing profile interests and pace influence recommendation order within each city. Region/search filters survive navigation back to the city list. Edit `src/data/thailandGuide.js` for topics and sources, `src/data/guideJourneys.js` for city stories and experiences, and `src/guide.css` for scoped styles. Photo covers, illustrated city stories, local dishes and activity images are bundled in `assets/guide/`; `src/data/guidePhotos.js` holds photo mappings, descriptions and licenses. Credits are inside the collapsed sources footer, and activity images are explicitly illustrative rather than claimed provider photos. Provider information was checked on 28 November 2026; availability is not live, and saving does not book a place. Local teammates should review changeable details before release.

### 中文

- Thailand Guide（`#/guide`）首页提供城市、交通、食物、旅行、特色项目、医疗六个入口（按此顺序排列）。四座城市均有 Discover、Plan your time、Events 三个分区，介绍当地特色、食物、住宿区域和建议行程。8 个供应商公布的常设体验均有 app 内详情，可按城市和兴趣筛选、保存在本机；已有个人兴趣及活动强度偏好会影响同城推荐排序。返回城市列表时保留地区与搜索条件。分类与来源在 `src/data/thailandGuide.js`，城市内容和体验在 `src/data/guideJourneys.js`，独立样式在 `src/guide.css`。入口封面、城市图文、菜品与活动图片均保存在 `assets/guide/`，`src/data/guidePhotos.js` 记录图片对应关系、描述与授权；署名与来源折叠在页面底部。活动配图明确标为示意，不冒充商家现场照。供应商信息核查日期为 2026 年 11 月 28 日；没有实时库存，收藏不等于预订。发布前应由本地队友复核会变化的信息。
