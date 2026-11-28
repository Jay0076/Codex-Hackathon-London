# Thailand Wellness Activities Demo

## English

An English-language Thailand health and wellness activity discovery demo. The app shell is dependency-free JavaScript. The optional Health & AI module adds synthetic wearable data, fictional manual entry, follow-up questions, and a real server-side OpenAI integration. Activity and guide content remains fictional placeholder content for Thai teammates to replace and verify.

### Run locally

For the complete app including AI, use Node.js 22+ (no npm packages to install):

1. Create `.env.local` using `.env.example` as a reference. Keep an existing configuration if one is already present.
2. Set `OPENAI_API_KEY` to your own OpenAI project key. A promotional credit code is not an API key. `OPENAI_MODEL` defaults to `gpt-4.1-mini` and can be changed to an accessible model with structured-output support.
3. Run:

```bash
node server/index.js
```

Open <http://127.0.0.1:4173/#/health>. On this Mac, `zsh start-demo.command` can also use the existing Codex-bundled Node runtime. No system configuration is changed.

For the original static app shell without AI, this still works:

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>. The AI endpoints require the Node server above.

### Validation

```bash
node --test tests/*.test.js
```

Tests mock OpenAI at the HTTP boundary and cover input validation, consent, missing data, urgent-wording guards, structured output, follow-up answers, API failures, timeouts and secret-file protection. A passing mocked test is not proof of a live OpenAI call. Check the real response ID in the app's Analysis details after configuring a valid funded API project.

### Project structure

- `index.html` — document shell and entry point
- `src/main.js` — app bootstrap
- `src/app.js` — hash-based page routing and shared interactions
- `src/components/` — reusable navigation shell, activity card, and illustrative map panel
- `src/pages/` — Explore, Thailand Guide, My Challenge, and Profile/Sign In screens
- `src/data/activityTypes.js` — shared activity data contract
- `src/data/demoActivities.js` — fictional placeholder activity records
- `src/styles.css` — design tokens, responsive layout, and component styles
- `src/health/` — demo sources, shared health contract, in-memory UI and scoped styles
- `server/` — localhost static server and server-side OpenAI Responses API integration
- `docs/HEALTH_AI.md` — health/API contract, recommendation handoff and demo walkthrough
- `tests/` — dependency-free Node tests; no external API charges

### Handoff notes

- Keep all visible demo interface copy in English.
- Replace fictional activity and guide content with locally verified information; keep the shared activity fields stable where possible.
- Map, location, authentication and payment remain demo placeholders. Health inputs are fictional; WHOOP and Apple Health are not connected. OpenAI analysis is real only after a valid server-side API key is configured.
- Health-derived activity preferences are published only when the user chooses **Use this activity brief**. The teammate-owned ranking module can read the `health-profile:updated` event or `getHealthRecommendationContext()`; this branch does not change Explore ranking.
- Registration and organizer-confirmed attendance should remain separate states when feature work is added.

## 中文

这是一个英文界面的泰国健康活动 Demo。原有前端无需依赖；新增的 Health & AI 模块提供模拟设备数据、虚构手动输入、AI 追问及真实 OpenAI 后台接口。活动和指南仍是虚构占位内容，交由泰国队友核验与替换。

### 本地运行

完整版本需要 Node.js 22+，无需安装 npm 包。参照 `.env.example` 创建 `.env.local`，已有配置请保留；在 `OPENAI_API_KEY=` 后填写自己的项目密钥，再运行：

```bash
node server/index.js
```

打开 <http://127.0.0.1:4173/#/health>。在这台 Mac 上也可以运行 `zsh start-demo.command`，使用现有 Codex 自带的 Node，不改系统设置。兑换码用于领取额度，不能直接当作 API Key。

只看原有静态外壳仍可运行：

```bash
python3 -m http.server 4173
```

然后打开 <http://localhost:4173>；AI 接口需要上述 Node 服务。

### 测试

运行 `node --test tests/*.test.js`。自动测试使用模拟 OpenAI 响应，不产生真实 API 费用；通过测试不等于已完成真实联调。真实调用后，页面 Analysis details 会显示 OpenAI 返回的 response ID。

### 项目结构

- `index.html` — 页面外壳和入口
- `src/main.js` — 应用启动
- `src/app.js` — 基于 hash 的页面路由和共享交互
- `src/components/` — 可复用导航外壳、活动卡片和示意地图
- `src/pages/` — Explore、Thailand Guide、My Challenge、Profile/Sign In 页面
- `src/data/activityTypes.js` — 共享活动数据契约
- `src/data/demoActivities.js` — 虚构的活动占位数据
- `src/styles.css` — 设计变量、响应式布局和组件样式
- `src/health/` — 模拟数据、统一数据格式、页面和独立样式
- `server/` — 本地服务与真实 OpenAI 接口
- `docs/HEALTH_AI.md` — 中英双语接口说明、队友交接和演示步骤

### 交接说明

- 所有 Demo 可见界面文案保持英文。
- 使用泰国本地队友核验过的信息替换虚构活动/指南内容；尽量保持共享活动字段稳定。
- 地图、定位、认证和支付仍是占位功能；WHOOP 与 Apple 健康使用虚构数据，没有真实设备连接。OpenAI 需要配置有效密钥和额度才能真实调用。
- 用户点击 Use this activity brief 后才会发布活动需求；队友可监听 `health-profile:updated` 或读取 `getHealthRecommendationContext()`。本分支不改 Explore 排序逻辑。
- 后续功能应继续区分报名状态与主办方确认的实际参与状态。

