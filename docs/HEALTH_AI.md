# Health & AI module / 健康与 AI 模块

## English

### Scope and ownership

This implements the fictional health-input flow associated with #8 and the user's additional requirement for real OpenAI analysis. It builds on `js-app-shell` snapshot `32813b9ba524805cf7c6555026f8c529a8c86807`.

- WHOOP and Apple Health buttons load deterministic, synthetic 30-day fixtures. They do not authenticate or request device access. They are normalized demo records, not copies of either vendor's response schema.
- Three fictional people illustrate a busy routine, a return to movement, and a steady active routine. WHOOP fixtures expose a recovery score and omit steps; Apple fixtures expose steps and omit the vendor recovery score.
- Manual mode is a single fictional day. Blank metrics remain unknown, and a single day never creates a trend.
- Users can decline health processing and continue to Explore. Consent is explicit, unchecked by default and revocable.
- AI uses a genuine server-side OpenAI Responses API request, strict JSON Schema output and `store: false`. There is no fabricated success fallback. Timeouts, refusals, quota errors and missing keys are visible.
- This module produces **activity preferences**, not actual events. Event collection, catalogue verification, eligibility checks and ranking remain owned by teammates. No named hospital, massage service, trip, physiotherapy provider or price is invented by AI.

Only three existing integration points changed: add the `health` route in `src/app.js`, add a navigation link in `appShell.js`, and load a scoped stylesheet in `index.html`. Profile/sign-in and Explore feature work remain separate.

### Run and configure

Use Node 22+, create `.env.local` from the example without overwriting existing secrets, set `OPENAI_API_KEY`, then run `node server/index.js`. Open `http://127.0.0.1:4173/#/health`. No npm packages or database are required. `zsh start-demo.command` also looks for this Mac's existing Codex-bundled Node.

`OPENAI_MODEL` defaults to `gpt-4.1-mini`; choose a model your project can access that supports structured outputs. Restart after changing `.env.local`. The status endpoint verifies configuration presence, not key validity, billing status or actual model access. A response ID in a completed live analysis establishes that a call returned, not that the health interpretation is correct.

The server binds to loopback by default. This is a local hackathon demo, not a public authenticated service. A static host alone cannot run `/api/health/*`. For teammate deployment, mount `analyzeHealth` in the chosen server environment and supply the key there; add authentication and per-user usage controls before exposing a paid API publicly.

### Request contract

`POST /api/health/analyze`, `Content-Type: application/json`, from the app's own origin. Maximum body: 40 KB. At most two analyses are in flight on the local server. The default upstream deadline is 25 seconds; the UI deadline is 32 seconds. No retries occur automatically.

```js
{
  profile: {
    schemaVersion: '1.0',
    isDemo: true,
    source: 'whoop_demo', // 'apple_demo' or 'manual'
    daily: [{
      date: '2026-11-27',
      sleepMinutes: 340,
      restingHeartRateBpm: 75,
      steps: null,
      recoveryPercent: 42
    }], // 1–30 unique dates; null means unknown
    checkIn: { energy: 'low', stress: 'high', notes: 'Fictional context only.' },
    preferences: { city: 'Bangkok', budgetTHB: 2500 }
  },
  consent: { aiProcessing: true },
  answers: [{ question: 'A question from the first analysis', answer: 'A fictional answer' }]
}
```

City enum: `Bangkok`, `Phuket`, `Chiang Mai`, `Anywhere in Thailand`. Energy: `low`, `okay`, `high`. Stress: `low`, `moderate`, `high`. Budget `0` means free options only. Validation ranges are input sanity limits, not medical safety thresholds.

The server strips unknown fields and sends descriptive summaries, check-in text, preferences and answers to OpenAI. It does not send fixture names, identifiers or the full daily history. Notes must still be fictional; this is not anonymization of arbitrary free text.

### Response and failure contract

Success returns `{ analysis, recommendationContext, evidence, meta }`.

- `analysis`: summary, evidence-linked observations, suggestions, up to three optional follow-up questions, activity preferences and care guidance.
- `evidence`: final-seven-calendar-day metric summaries, sample counts, earlier non-overlapping averages where available, and check-in context. These are descriptions, not clinical flags or validated risk scores.
- `meta`: `provider`, `model`, `responseId`, `isDemoData`, `generatedAt`. `provider: 'openai'` is emitted only after a complete, validated upstream response. `provider: 'safety_guard'` means a local keyword check; no AI call occurred.
- After follow-up answers, the model receives the updated request and the backend removes further follow-up questions to keep the demo bounded.
- Errors return `{ error: { code, message } }` with an appropriate HTTP status. Examples: `INVALID_INPUT`, `API_KEY_MISSING`, `OPENAI_AUTH`, `OPENAI_LIMIT`, `AI_REFUSAL`, `INVALID_AI_RESPONSE`, `AI_TIMEOUT`, `NETWORK_ERROR`.

### Recommendation handoff

No event ranking is silently applied. The user reviews the activity brief and clicks **Use this activity brief**. A clone of this object is published:

```js
{
  schemaVersion: '1.0', isDemo: true, country: 'Thailand',
  city: 'Bangkok', budgetTHB: 2500,
  categories: ['Mindfulness', 'Wellness'],
  interestTags: ['relaxation', 'beginner-friendly'],
  preferredIntensity: 'gentle', // 'moderate' or 'any'
  avoid: ['A short activity constraint'],
  requiresProfessionalClearance: false,
  careLevel: 'wellness', // or 'professional_review'
  explanation: 'A brief rationale'
}
```

```js
import { getHealthRecommendationContext } from './health/page.js';

// Read on mounting the teammate-owned recommendation component.
const context = getHealthRecommendationContext();

// Listen while mounted. Remove the listener when the component unmounts.
window.addEventListener('health-profile:updated', event => {
  const context = event.detail; // null means revoke/clear the previous preference override
  // Feed context to the existing ranking module; preserve guest browsing and full catalogue access.
});
```

The existing activity fields (`category`, `interestTags`, `intensity`, `city`, `priceTHB`) can be compared to the brief. Teammates should enforce known suitability, professional clearance, location, budget and verified provider constraints. Do not treat a tag match as evidence of medical appropriateness. A null budget/price in an activity means unknown; it does not prove affordability. Urgent guidance returns `recommendationContext: null` and offers no activity handoff.

Editing source/profile/preferences, changing follow-up answers, revoking consent, resetting or leaving via **Continue without health data** clears a previously applied context. Raw data and results are in memory, not localStorage, cookies, files or a database. Export is an explicit JSON download of the activity brief, not the raw profile. The server does not log request bodies or secrets. OpenAI's own API retention policies still apply; `store: false` does not mean zero retention everywhere.

### Demo walkthrough

1. Open **Health & AI**. State clearly that wearable inputs are simulated and AI calls are real when configured.
2. Choose WHOOP / Apple Health and Nok / Emma / Ploy. Show the source-specific metrics and 30-day snapshot.
3. Optionally choose **Fill it in** and change fictional values. Show that unknown metrics can be blank.
4. Read the consent statement, tick it and choose **Ask AI to make sense of it**.
5. Show the explanation and its evidence labels; answer a follow-up and choose **Update with my answers**.
6. Review the activity brief; apply or export it for the teammate-owned catalogue module. **Browse all activities** still shows all sample activities; it does not claim this branch has implemented personalized ranking.
7. Optionally type the fictional phrase `chest pain` to demonstrate the local safety interruption. Reset before the next person.

### Safety and verification limits

The prompt prohibits diagnoses, disease-risk scoring, treatment promises, invented facts and automatic post-surgery clearance. Output shape and evidence IDs are checked, but semantic medical correctness is not guaranteed. The keyword guard is deliberately conservative and incomplete: negation/history can yield false alarms; unlisted or multilingual wording can be missed. No clinical triage, diagnosis, validated disease rule or clinical validation is claimed.

Automated tests use upstream stubs. They cover contracts, missing data, follow-ups, failures, urgent interruptions and HTTP isolation; a live call still requires a valid funded project key. Browser QA should additionally exercise consent, manual errors, reset during a pending request, navigation and a 375px viewport.

Official references: [OpenAI quickstart](https://developers.openai.com/api/docs/quickstart), [structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [model support](https://developers.openai.com/api/docs/models/gpt-4.1-mini), [WHOOP integration overview](https://developer.whoop.com/docs/developing/overview/), [HealthKit authorization](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data), [Thailand government emergency contacts](https://thailand.go.th/public/useful-information-detail/009-017).

## 中文

### 已实现的内容

本模块基于 `js-app-shell`，对应健康资料任务 #8，并加入本次要求的真实 OpenAI 调用。WHOOP 和 Apple 健康加载可重复生成的 30 天虚构数据，不连接设备；手动填写只代表一天，空值不变成零，也不会伪造趋势。用户先明确同意，再发送摘要、虚构描述和追问答案给 OpenAI；密钥留在服务端。

API 返回解释、依据、追问和活动需求，不编造真实医院、活动、价格或预约。队友负责活动目录、适合性判断和排序。用户点击 **Use this activity brief** 后，才通过 `health-profile:updated` 事件发布需求；`getHealthRecommendationContext()` 可读取当前需求。修改资料、修改追问答案、撤回同意或重置会清空之前的需求。事件的 `null` 表示撤回，推荐模块应恢复普通偏好排序。

### 启动与密钥

无需安装 npm 包。使用 Node.js 22+，参照 `.env.example` 创建 `.env.local`（保留已有配置），填写 `OPENAI_API_KEY`，运行 `node server/index.js`，打开 `http://127.0.0.1:4173/#/health`。这台 Mac 也可运行 `zsh start-demo.command`。修改密钥后需要重启。兑换码不是 API Key。

`/api/health/status` 只检查是否填了密钥，不验证密钥、额度或模型权限。完成真实调用后，Analysis details 会显示上游 response ID。前端静态托管不能运行 AI 后台；队友部署时要把 `analyzeHealth` 接到所选后台，并配置服务器环境变量。本地默认仅监听本机；公开服务还需要认证和每用户额度控制。

### 交接接口

完整请求与响应格式见上方英文示例。核心接口为 `POST /api/health/analyze`；必须包含 `profile.isDemo: true` 和 `consent.aiProcessing: true`。输入中 `null` 代表未知，预算 `0` 代表仅免费活动。响应包含 `analysis`、`recommendationContext`、`evidence` 和 `meta`。`provider: openai` 表示真实上游响应；`safety_guard` 表示本地安全关键词提示，没有调用 AI。

活动需求包含泰国城市、预算、既有类别、兴趣标签、强度、需回避事项、是否需要专业人士确认等，不含原始健康记录。队友可对照活动的 `category`、`interestTags`、`intensity`、`city`、`priceTHB` 做匹配；标签匹配不能证明活动具有医疗适合性。本分支不改 Explore 排序，也不实现预约。

### 演示与限制

选择虚构人物和来源 → 查看数据 → 同意 AI 处理 → 真实分析 → 回答追问 → 更新分析 → 审阅并应用/导出活动需求。API 缺密钥、超时、拒绝、额度不足都会明确提示，没有假成功兜底。OpenAI 本身的数据保留政策仍适用。

运行 `node --test tests/*.test.js` 做自动测试；这些测试使用模拟 API 响应，不产生费用，也不等于已验证真实调用。关键词安全提示不是完整医疗分诊，可能误报或漏报；AI 解释也没有临床验证。页面只提供健康信息和活动偏好，不作诊断或治疗承诺。疑似紧急情况会停止活动匹配。
