# Thailand Wellness Activities Demo

## English

An English-language, front-end-only foundation for a Thailand health and wellness activity discovery demo. The current activity and guide content is fictional placeholder content; Thai-speaking teammates should replace and verify local details.

### Run locally

No package installation is required. From the project folder, run:

```bash
python3 -m http.server 4173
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

See [the community demo guide](docs/COMMUNITY.md) for the no-login walkthrough, local data boundaries, and tests. Community development is on `hmz-community`, based on `js-app-shell`.

社区演示无需登录；操作流程、数据边界和验证方法见[社区演示说明](docs/COMMUNITY.md)。社区开发在 `hmz-community` 分支，基于 `js-app-shell`。

