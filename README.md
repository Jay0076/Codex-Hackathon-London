# Thailand Wellness Activities Demo

**Live demo:** [WellDay on Render](https://picca-qqy8.onrender.com/)

## English

An English-language, interactive front-end demo for WellDay, a Thailand health and wellness activity platform. The main member journey is Welcome/Login → Profile → Snack Challenge → Explore. Current activity details are fictional placeholders; Thai-speaking teammates should replace and verify local details.

## Live Demo

The current demo is live at:
https://picca-qqy8.onrender.com

Hosted on Render from the `main` branch of this repository.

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
- `src/pages/` — Welcome/Login, Profile, Snack Challenge, Explore, Community, and event screens
- `src/data/activityTypes.js` — shared activity data contract
- `src/data/demoActivities.js` — fictional placeholder activity records
- `src/styles.css` — design tokens, responsive layout, and component styles

### Handoff notes

- Keep all visible demo interface copy in English.
- Replace fictional activity and guide content with locally verified information; keep the shared activity fields stable where possible.
- Login and registration are simulated. Profile, preferences, and Snack Challenge progress are saved in this browser; no account backend is connected.
- Explore can request browser location permission for distance sorting and radius filters. Demo District remains available without sharing location.
- Activity registration and organizer-confirmed attendance are separate demo states. Registration or payment never lights a challenge step; no payment is collected.
- Health details stay in this browser. The demo does not read wearable or phone-health data and does not diagnose or promise treatment.
- The Thailand Guide page has been removed. Keep map and directions links attached to activities.

## 中文

**线上演示：** [WellDay on Render](https://picca-qqy8.onrender.com/)

这是一个英文界面的 WellDay 泰国健康活动交互式前端 Demo。主要用户流程为：欢迎／登录 → 个人资料 → Snack Challenge → 活动探索。当前活动信息为虚构占位内容；请由泰国队友替换并核验本地信息。

## 在线演示

当前 Demo 已上线：
https://picca-qqy8.onrender.com

网站由 Render 托管，并从此仓库的 `main` 分支自动部署。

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
- `src/pages/` — 欢迎／登录、Profile、Snack Challenge、活动探索、社区和活动详情页面
- `src/data/activityTypes.js` — 共享活动数据契约
- `src/data/demoActivities.js` — 虚构的活动占位数据
- `src/styles.css` — 设计变量、响应式布局和组件样式

### 交接说明

- 所有 Demo 可见界面文案保持英文。
- 使用泰国本地队友核验过的信息替换虚构活动/指南内容；尽量保持共享活动字段稳定。
- 登录和注册为演示流程。Profile、偏好和 Snack Challenge 进度保存在当前浏览器，没有账号后端。
- Explore 可申请浏览器定位权限，用于距离排序和半径筛选；不分享位置时可选 Demo District。
- 活动报名与主办方确认打卡是两个独立的演示状态；报名不会点亮挑战，也不收取费用。
- 健康资料保存在当前浏览器。Demo 不读取手机或穿戴设备健康数据，也不提供医疗诊断或治疗承诺。
- Thailand Guide 页面已移除；地图和交通入口保留在活动中。

## Community demo / 社区演示

The `hmz-community` branch fits the latest WellDay UI and adds a searchable two-column feed, 16 fictional stories, 57 sample comments, mixed photo/video uploads, local persistence, event guest lists, and demo messages. No login is required. See [the community guide](docs/COMMUNITY.md) for media limits, stock-photo credits, the event-team interface, and tests. Run `node serve-demo.mjs` for video seeking support; no packages are needed.

社区适配最新 WellDay UI：双列信息流、搜索、16 条虚构帖子与 57 条样例评论、图片／视频混合发布、活动报名者和演示私信。无需登录；详见[社区说明](docs/COMMUNITY.md)。使用 `node serve-demo.mjs` 启动可拖动进度的视频预览，无需安装依赖。

## Health & AI module / 健康与 AI

### Sample profile and fresh start / 演示用户与新用户

- **Continue as Alex** loads a fictional month-long journey on first use: five health checks, six self-reported activities, seven completed quest steps, sample registrations, a community post and a demo message. Returning to Alex preserves edits rather than loading the sample again.
- **Create account** creates a new local profile with empty personal history, preferences, progress, registrations and messages. Public activities and community stories remain available. Even a new profile named Alex starts empty.
- Each profile has separate browser storage. Ending a session keeps its records and clears the active AI conversation, consent and recommendations. Profile changes also update other open tabs.
- These are local demo profiles, not authenticated accounts or cross-device storage. AI calls still require explicit consent and a configured server-side API key; opening Alex never calls AI automatically.
- Profile regression checks: `node --test tests/profile-session.test.js`. Optional UI checks: `node tests/profile-browser.mjs` with an existing Playwright installation (or set `PLAYWRIGHT_MODULE` and `CHROME_EXECUTABLE`). The UI checks use labelled fixtures and do not call OpenAI.

点击 **Continue as Alex** 会载入一套虚构使用历史；通过 **Create account** 创建的资料从空白个人记录开始，仍可浏览公共活动与社区。各资料独立保存在当前浏览器，退出保留记录，切换资料会清空当前 AI 对话与授权。这里只提供本地演示身份；线上 AI 仍需部署服务并配置密钥。

The health feature follows the latest WellDay shell and has separate Collect data, View data and AI conversation pages under `#/health`. Wearable values are fictional; chat uses the real OpenAI Responses API when configured. Explicit consent is required before sending a message. Conversations include bounded recent context; no automatic AI call happens on page load.

For the full app, use Node.js 22+, create `.env.local` using `.env.example` as a reference (preserve existing secrets), set `OPENAI_API_KEY`, then run:

```bash
node server/index.js
```

Open `http://127.0.0.1:4173/#/health`. If another demo uses this port, choose another: `PORT=48762 node server/index.js`. No npm dependencies or database are required. A static Python server still serves the original shell, but cannot run AI endpoints. A promotional code is not an API key; configure a valid funded OpenAI project key and restart after changing it.

Run `node --test tests/*.test.js tests/*.test.mjs` to include health, community and activity guest-list regression tests. Tests mock OpenAI and do not prove a live call. Optional browser QA uses `tests/browser-smoke.mjs` with an existing Playwright installation. See [the bilingual health handoff](docs/HEALTH_AI.md) for routes, request/response fields, consent, limits and the recommendation event contract. Actual event collection, verified provider suitability and activity ranking remain teammate-owned.

健康模块已适配最新 WellDay，并拆成收集、查看、AI 对话三个页面。收集和查看不会调用 AI；用户同意并发消息后才会真实调用 OpenAI。设备数据为虚构数据，不读取真实健康资料。按 `.env.example` 配置 `.env.local` 后用上述 Node 命令运行；无需安装 npm 包。兑换码不是 API Key，真实联调需要有效密钥和额度。自动测试使用模拟响应，不代表真实 API 已调用。队友通过 `health-profile:updated` 事件接收用户明确应用的活动需求，详细中英说明见上述文档。
