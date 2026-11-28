# WellDay Health & AI / 健康与 AI

## English

This feature implements Issue #8 plus real server-side OpenAI analysis and conversation. It integrates with the team's WellDay main at `093986ebc3e963c359735babd1816ada1c097c15`, preserving community, messages, demo sign-in and the current shared styles. Work belongs on `hmz-health-ai`; shared branches are not modified directly.

The heart shortcut in the header opens Health; the five existing primary navigation items remain unchanged. Health and community each dispose their own page listeners when navigating away. The AI server reuses the main branch's public-file handler, so community images and seekable video work alongside the health API with the same secret-file restrictions.

The activity guest-list dialog and calendar support from PR #16 are retained. Community, guest-list and health styles load together. Explore cards keep one guest-list button plus their image/title links to the activity detail page; the health server also serves the exact public calendar/catalogue paths. The optional browser checks cover the new dialog and its Escape/focus behavior before opening the detail page.

### Separate pages

| Route | Purpose |
| --- | --- |
| `#/health` | Three clear entry points: collect, view, talk |
| `#/health/collect` | Choose WHOOP / Apple Health / manual entry and save fictional data |
| `#/health/data` | Read metric summaries, switch trends, inspect daily records |
| `#/health/chat` | Compact assistant home with three entry cards |
| `#/health/chat/insights` | Standalone health report and its analysis action |
| `#/health/chat/events` | Catalogue matches, with a direct action to generate them |
| `#/health/chat/conversation` | Conversation with snapshot and report context |

Collection does not send data to AI. A source choice edits a draft; **Load demo data** or **Save manual entry** validates and saves it in memory, then opens View data. Saving a new profile clears the previous conversation, applied brief and AI consent. The consent checkbox on each AI feature page covers explicit requests for health insights and conversation messages. **Analyze my data** runs a standalone assessment through the existing validated analysis endpoint, without inserting a synthetic user message into the conversation. The three feature pages share session data, reports and consent. A compact navigation lets users switch directly; returning to the assistant home shows only the three entry cards. Feature navigation uses hash routes so browser Back works. There is no automatic analysis when a page opens.

WHOOP and Apple Health load deterministic synthetic 30-day records, not vendor API responses. No wearable login or device access occurs. Manual entry is one fictional day. Missing metrics remain null, and a single record does not create a trend. Profile and conversation state survive navigation, but clear on reload or **Clear demo**. Nothing is written to health-related localStorage, cookies, files or a database. The existing teammate-owned general preference storage is separate.

### Richer data collection

The optional daily schema now supports ten indicators, grouped into sleep/recovery, heart/breathing/temperature, and movement. Each wearable-style fixture provides nine; WHOOP demo leaves steps unknown and Apple demo leaves the WHOOP score unknown. These synthetic fields are not a promise of actual device compatibility.

| Evidence ID | Optional daily field | Unit |
| --- | --- | --- |
| `hrv` | `hrvMs` | milliseconds, method labelled by source |
| `spo2` | `bloodOxygenPercent` | percent |
| `respiration` | `respiratoryRate` | breaths/minute |
| `temperature` | `skinTempDeviationC` | Celsius deviation from personal baseline |
| `active` | `activeMinutes` | minutes/day |
| `efficiency` | `sleepEfficiencyPercent` | percent |

The original `sleepMinutes`, `restingHeartRateBpm`, `steps` and `recoveryPercent` remain supported. New fields are optional under schema version 1.0. Old payloads remain valid and absent readings remain null. Input bounds detect unit mistakes, not medical safety or clinical thresholds. Skin-temperature deviation is not an absolute body-temperature reading.

HRV labels distinguish [WHOOP RMSSD](https://support.whoop.com/s/article/Heart-Rate-Variability-HRV-Insights-WHOOP-Metrics?language=en_US) from [HealthKit SDNN](https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn). Manual readings use an unspecified method. The assistant compares personal baselines within a source, not different HRV methods.

Optional check-in fields are `sleepQuality` (poor/okay/good), `mood` (low/neutral/positive), `discomfortScore` (0–10) and `activityRestrictions` (up to 600 characters). Omitted selections and discomfort remain null; restrictions default to an empty string. The check-in and metric summaries reach the existing AI endpoint. Urgent wording in restrictions also triggers the local guard.

Manual entry uses collapsible groups. The data page keeps three summary cards visible, folds additional metrics under **More health indicators**, and uses a metric selector for all available trends. The records table includes all supplied indicators. Synthetic data loading still requires an explicit action and does not automatically call AI.

### Run

Node.js 22+ is required; production code has no npm dependencies.

1. Create `.env.local` using `.env.example` as a reference, keeping any existing secrets.
2. Add your OpenAI project key to `OPENAI_API_KEY`. A promotion code is not an API key. Redeem credits on the intended OpenAI project/account separately.
3. Run `node server/index.js` and open `http://127.0.0.1:4173/#/health`.
4. If that port is occupied, choose another, e.g. `PORT=48762 node server/index.js`.

`zsh start-demo.command` can use the existing Codex-bundled Node runtime on the task Mac. `OPENAI_MODEL` defaults to `gpt-4.1-mini` and can be set to an accessible model supporting strict structured outputs. Restart after changing `.env.local`. The status endpoint checks whether a key is configured, not whether it is valid, funded or allowed to use a model.

The server is loopback-only by default and does not serve secrets, server files or repository metadata. A static host alone cannot run the AI API. For public deployment, mount the handler in the team's chosen backend and add authentication and per-user usage limits. Do not expose a paid, unauthenticated API publicly.

### API contract

`POST /api/health/analyze` uses JSON, same-origin requests, a 40 KB body limit and at most two in-flight analyses on the local server. Upstream timeout: 25 seconds; UI timeout: 32 seconds. No automatic paid retries.

```js
{
  profile: {
    schemaVersion: '1.0', isDemo: true,
    source: 'apple_demo', // 'whoop_demo' or 'manual'
    daily: [{ date: '2026-11-27', sleepMinutes: 340,
      restingHeartRateBpm: 75, steps: 4750, recoveryPercent: null }],
    checkIn: { energy: 'low', stress: 'high', notes: 'Fictional context only.' },
    preferences: { city: 'Bangkok', budgetTHB: 2500 }
  },
  consent: { aiProcessing: true },
  answers: [], // original follow-up contract remains supported
  message: 'What should I consider before choosing an activity?',
  history: [
    { role: 'user', content: 'I would like a relaxing afternoon.' },
    { role: 'assistant', content: 'What kind of activity would you enjoy?' }
  ]
}
```

Only `user` / `assistant` history roles are accepted. The current message is limited to 1,200 characters, history to the most recent eight messages of up to 4,000 characters each. History and notes are sent as untrusted data in the context, not as privileged system instructions. Failed or cancelled messages are excluded from future history. The UI shows at most 30 messages; **New conversation** clears the conversation while retaining the saved profile. Leaving during a request cancels it and keeps the message available to resend.

A profile has 1–30 unique valid dates. Allowed cities: Bangkok, Phuket, Chiang Mai, Anywhere in Thailand. Energy: low / okay / high. Stress: low / moderate / high. Budget 0 means free activities only. Input sanity ranges are not medical safety thresholds.

The server whitelists fields, strips fixture names and unknown fields, and sends descriptive final-seven-calendar-day metric summaries plus check-in, preferences, current message and recent history. The full daily history is not forwarded. Free-text notes must still be fictional; this is not anonymization of arbitrary text.

### Output and failure handling

Success: `{ analysis, recommendationContext, evidence, meta }`.

- `analysis`: conversational summary, optional evidence-linked observations/suggestions, follow-up questions, activity preferences and care guidance. Data notes are collapsed in the chat to keep replies readable.
- `evidence`: descriptive metric averages, dates, sample counts and check-in context. These are not clinical risk scores.
- `meta`: provider, model, response ID, generation time and demo-data flag. `provider: openai` is emitted only after a complete upstream response passes validation. A local urgent-wording interruption uses `provider: safety_guard` and does not call AI.
- Errors return `{ error: { code, message } }`: missing key, authentication, rate/quota limits, refusal, malformed output, timeout and network failures are explicit. No fake AI fallback exists. Retry is an explicit user action.

The OpenAI Responses API uses strict JSON Schema and `store: false`. Response shape, required fields, categories and evidence IDs are validated. `store: false` does not mean zero retention everywhere; OpenAI's own API policies apply.

Each request restricts the schema's evidence-ID enum to supplied data and requires at least one citation per observation. Chat replies allow at most one follow-up question. The same request-specific schema is checked again after the API returns.

### Activity handoff

The AI suggests activity types, not invented providers, events, prices or bookings. The AI page uses these preferences to shortlist up to three existing records from `getCommunityActivities()`, with matching reasons and links to the existing event detail pages. **Use activity preferences** remains an explicit action before publishing a brief to other pages. Catalogue maintenance remains with the event team.

```js
import { getHealthRecommendationContext } from './health/page.js';
const initialContext = getHealthRecommendationContext();
window.addEventListener('health-profile:updated', event => {
  const context = event.detail; // null revokes the prior preference override
  // Feed into the existing ranking module; retain the complete activity catalogue.
});
```

```js
{
  schemaVersion: '1.0', isDemo: true, country: 'Thailand',
  city: 'Bangkok', budgetTHB: 2500,
  categories: ['Mindfulness', 'Wellness'],
  interestTags: ['relaxation', 'beginner-friendly'],
  preferredIntensity: 'gentle', // 'moderate' or 'any'
  avoid: ['A short suitability constraint'],
  requiresProfessionalClearance: false,
  careLevel: 'wellness', // or 'professional_review'
  explanation: 'A brief rationale'
}
```

Saving new health data, changing activity preferences, revoking consent, starting a new conversation or clearing the demo revokes the old applied context. The in-flight snapshot cannot be edited while a chat request is active. Export is a user-initiated JSON download of the activity brief only. An urgent response has no activity brief.

The shortlist requires an upcoming date, a matching category or tag, known gentle/moderate intensity within the requested level, and a free or known affordable price. Real in-person venues must match the selected city; online events may cross cities. The shared fictional Demo City records are allowed only as labelled demo examples, with an explicit unverified-city note. Unknown prices, unknown intensity, expired events, urgent results, professional review, and required medical clearance do not yield recommendations. A tag match does not establish medical appropriateness. Free-text restrictions are displayed for review and are not treated as verified provider restrictions. Explore ranking is unchanged.

The standalone health report shows the AI summary, evidence-linked observations, general next steps and care guidance. Evidence badges include recorded averages and personal baselines where available. Vendor recovery-score observations use a factual server-side template, preventing invented clinical bands or claims about healing, bodily stress or activity readiness. A subsequent chat request includes the report as bounded assistant context, so the user can ask about a specific finding. Chat replies can update the event preferences; a reply requiring professional review also replaces the visible report with that warning. Reports and matches are cleared when data or preferences change or consent is revoked. New conversation clears chat while retaining the snapshot report; an urgent/professional-review report continues to block event recommendations.

### Demo and validation

1. Open Health, choose Collect data, select a demo source/person and load it.
2. View data: switch the trend metric and optionally expand the daily records.
3. Open AI conversation, consent and send a free-text message.
4. Answer a quick reply or type another message; the next call includes recent context.
5. Review/apply/export the activity brief for the teammate-owned recommendation module.
6. Optionally type a fictional urgent phrase such as `chest pain` to show the local interruption. Start a new conversation afterward.

Run `node --test tests/*.test.js tests/*.test.mjs` for dependency-free health, community and guest-list tests; `npm test` runs the same suites when npm is available. Optional browser QA is `node tests/browser-smoke.mjs` when Playwright and a browser are already available; `PLAYWRIGHT_MODULE` and `CHROME_EXECUTABLE` can point to existing installations. Do not install Playwright just to run the product. Browser success replies are explicitly labelled test fixtures and create no OpenAI charges. A live round trip still requires a valid funded key; inspect Response details for its returned response ID.

The prompt prohibits diagnosis, disease-risk scoring, treatment promises, invented facts and automatic post-surgery clearance. Output validation does not establish clinical accuracy. The conservative keyword guard is incomplete and can misread negation/history or miss unlisted wording. This demo is not clinical triage or a validated medical system.

When activity preferences require professional clearance, the backend enforces at least `professional_review` guidance. The prompt explicitly separates vendor recovery scores from postoperative healing or rehabilitation progress; stable wearable values cannot establish those outcomes. Live integration checks still do not constitute clinical validation.

Official references: [OpenAI quickstart](https://developers.openai.com/api/docs/quickstart), [structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [WHOOP overview](https://developer.whoop.com/docs/developing/overview/), [HealthKit authorization](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data), [Thailand government emergency contacts](https://thailand.go.th/public/useful-information-detail/009-017).

## 中文

本模块对应 Issue #8，并加入真实 OpenAI 对话。已适配 main 的 `093986ebc3e963c359735babd1816ada1c097c15`，保留社区、消息、模拟登录与最新公共样式；开发分支为 `hmz-health-ai`，不直接修改共享分支。

顶部爱心快捷入口打开健康页面，原来的五个主导航保持不变。离开页面时，健康与社区分别清理自己的监听和请求。AI 服务器复用 main 的公共文件服务，同时支持社区图片、视频拖动播放和健康接口，密钥与后台文件仍不对外提供。

同时保留 PR #16 的活动名单弹窗和日历支持，加载社区、名单及健康三组样式。Explore 卡片保留一个名单按钮以及图片、标题到详情页的跳转；健康服务器支持日历和指定的公开活动数据路径。浏览器检查同步覆盖名单弹窗、Escape 关闭和焦点返回。

### 三个独立入口

- **Collect data / 收集数据**：选择模拟 WHOOP、Apple 健康或手动填写，保存后进入数据页。这里不调用 AI。
- **View data / 查看数据**：只展示数据摘要、趋势切换和每日记录，不混入填写表单或聊天。
- **AI conversation / AI 对话**：聊天气泡、消息输入、可选快捷回答、数据上下文和活动需求摘要。

WHOOP / Apple 健康使用 30 天虚构数据，不连接真实设备；手动填写代表一天，空值保留为未知，不伪造趋势。资料和对话保存在本次页面会话的内存中，切换页面仍保留，刷新或 Clear demo 清空。保存新的资料会清空旧对话及需求，并重新请求 AI 处理同意。New conversation 只清空对话，不删除已保存的资料。

### API 与密钥

参照 `.env.example` 配置本地 `.env.local`，填写自己的 `OPENAI_API_KEY`，然后运行 `node server/index.js`。无需安装 npm 包。默认地址为 `http://127.0.0.1:4173/#/health`；端口占用时可设置其他 `PORT`。兑换码是额度，不是 API Key；兑换与密钥创建仍需在 OpenAI 平台完成。修改密钥后需要重启。

请求格式见上方英文示例。聊天接口仍为 `POST /api/health/analyze`；新增 `message` 和 `history`，最多发送最近 8 条对话。用户同意后才会发送虚构摘要、补充描述和聊天内容。密钥留在后台；完整每日记录不发送给模型。缺密钥、超时、拒绝和额度问题都会明确提示，不显示假成功。

### 给推荐模块的交接

用户点击 Use activity preferences 后才通过 `health-profile:updated` 发布需求；`getHealthRecommendationContext()` 可读取当前需求，`null` 表示撤回。需求包含城市、预算、类别、兴趣、强度、需回避事项和是否需要专业确认，不含原始健康记录。保存新数据、修改活动偏好、撤回同意或清空对话都会撤回旧需求。

活动目录、真实机构核验、适合性判断和排序由队友负责，本模块不重写 Explore 排序，也不生成真实医院、活动、价格或预约。AI 输出没有临床验证；安全关键词提醒也不是完整医疗分诊。

### 测试

`node --test tests/*.test.js tests/*.test.mjs` 运行健康、社区和名单全部回归测试，使用模拟上游响应，不产生真实费用；有 npm 时，`npm test` 运行相同测试。有现成 Playwright 环境时还可运行 `tests/browser-smoke.mjs`。模拟测试通过不等于已完成真实 OpenAI 调用；实际联调需要有效且有额度的项目密钥。
