# Challenge activity recommendations

## English

This is an **isolated module prepared for integration** with the teammate-owned challenge. It does not edit the challenge page, app bootstrap, existing stores, or main server. Keep the pull request in draft until that work is finished. The tests and preview were validated against an initial main snapshot with Git tree `253cf964b6cac423035951f6a7a4430ba847bdb5`. Main continued to change during development; refresh and verify the integration against the completed teammate version before merging.

The panel offers up to three existing catalogue activities with evidence-based reasons. Local matching works immediately. OpenAI selection runs only after explicit consent and a button press. A failed/missing AI connection keeps clearly labelled local matches. The server owns the catalogue; AI can select candidate IDs and evidence IDs, and cannot generate new event facts or reasons. The frontend validates the returned selection again. No packages are added.

### Preview and checks

```bash
node server/recommendationsPreview.js
# http://127.0.0.1:4187/recommendations-preview

node --test tests/challenge-recommendations.test.js tests/challenge-recommendations-server.test.js
# Optional: use the team's existing Playwright/Chrome runtime; no installation required.
node tests/challenge-recommendations-browser.mjs
```

The preview uses an in-memory fictional history. It never seeds the user's local storage. The preview server uses the same `OPENAI_API_KEY` and `OPENAI_MODEL` environment variables as the existing server. If needed, use an existing server-side `.env.local`; do not commit it. No credentials are bundled or copied into this branch. Tests use mocked AI responses, not paid live calls. Without a configured key the preview deliberately shows a connection error and keeps local matches. `PLAYWRIGHT_MODULE` and `CHROME_EXECUTABLE` can point to an already available browser testing runtime.

### Integrate after the challenge is ready

1. Add `<link rel="stylesheet" href="/src/challengeRecommendations/styles.css">` to the app document.
2. Add a container where recommendations belong in the finalized challenge, or append it from the route binder. Avoid replacing the teammate's page.
3. Mount the panel using current, active-profile data. Import paths below assume `src/app.js`.

```js
import { mountChallengeRecommendations } from './challengeRecommendations/panel.js';
import { buildChallengeRecommendationContext } from './challengeRecommendations/model.js';
import { getExploreActivities } from './data/activityCatalogue.js';
import { getHealthRecommendationContext } from './health/page.js';

const disposeRecommendations = mountChallengeRecommendations(container, {
  getActivities: getExploreActivities,
  getContext: () => buildChallengeRecommendationContext({
    preferences: readCurrentProfilePreferences(), // Host-owned accessor.
    journey: readCurrentProfileJourney(),        // Host-owned accessor, when available.
    challenge: getCurrentChallengeState(),       // Host-owned accessor.
    completedTasks: getExplicitlyCompletedTasks(),
    healthBrief: getHealthRecommendationContext(),
    isDemo: true,
  }),
  // Optional: only connect this to the finalized planning action.
  // onAddActivity: id => addToChallengePlan(id),
});
```

The four host-owned accessor names in the example are integration placeholders, not exports provided by this module. Use the final teammate branch's real APIs. For example, the separate local journey/profile work exposes `readJourney()` and profile-scoped storage; these APIs were not yet present in the GitHub base used for this draft. Never fall back from a new profile to another profile's legacy records. Include `disposeRecommendations()` in the existing route cleanup. Remount when the active profile, shared health brief or catalogue changes, including a `health-profile:updated` event. Unmounting aborts pending requests; consent and AI results do not persist across mounts. A changed context also invalidates any in-flight result.

4. In the Node server, create the handler once with the same configuration as the existing health handler, then invoke it before static serving:

```js
import { createChallengeRecommendationHandler } from './challengeRecommendations.js';

// Inside createApp({ apiKey, model, ... }):
const handleRecommendations = createChallengeRecommendationHandler({ apiKey, model });
// Inside its request callback, before servePublicFile(...):
if (await handleRecommendations(req, res)) return;
```

5. Confirm end-to-end with the finished challenge and a teammate review, then merge the PR. Do not enable auto-merge or push directly to main. A live provider call is still needed to verify the deployment's key, model and credit access.

### Data rules

- Input is `{ isDemo, preferences, history, excludedActivityIds, healthBrief }`. Preferences support `interests`, `intensity`, `city` and `budgetTHB`. History records have `id`, `category` and `participation`.
- Only `self_reported`, `organizer_confirmed` and `task_completed` history records are accepted. Registration, saved activities, planned actions, invitations and rewards do not become attendance. The host must supply explicit completed tasks as `{ id, category, participation: 'task_completed' }`. The UI labels tasks separately. It does not infer completed exercise from a generic quest-day number.
- Existing plans and completed activity IDs are excluded. Previous participation in an activity ID also excludes that ID. Activity categories map Fitness / Fitness & Physical Wellness to Movement, Wellness Events to Wellness, Nutrition / Nutrition & Healthy Eating to Food, and Mental & Emotional Wellness to Mindfulness for matching. No activity metadata is inferred from its title.
- Past events, malformed dates and appointment/medical-service categories are excluded. Date-only listings use the Bangkok calendar day; precise timestamps use their own absolute time. Ongoing multi-day listings remain eligible. Regular/undated provider listings are explicitly marked for session confirmation.
- Both profile preferences and a voluntarily shared health brief apply; the stricter city, budget and pace wins. Unknown fees cannot meet a numeric budget; unknown intensity cannot meet a selected pace. Fictional Demo City is never treated as a real city match. General discovery may show unknown facts with visible notes.
- Professional review, urgent care, required clearance, or unresolved free-text restrictions in the shared brief pause suggestions. Free-text restrictions are not automatically interpreted. This module does not interpret body measurements, diagnose conditions, promise weight changes or change the user's care status.
- The request normalizer excludes names, raw health measurements, free-text health notes and activity titles from history. It sends only bounded preference/category history and a shared activity brief. Only fictional data is supported by the AI endpoint in this prototype.
- Viewing an activity uses the existing `#/activity/:id` route. The optional planning callback does not write participation or complete a challenge step. The host must enforce its own plan capacity and persistence rules.

### Validation status

- 11 focused Node tests passed: filtering, history semantics, privacy boundaries, consent, invalid model outputs, timeout/error paths and HTTP validation.
- 5 browser scenarios passed: consent and missing-key fallback, fixture AI selection, consent revocation, changed-context rejection and desktop/375px/landscape layout. Screenshots are local QA artifacts in ignored `tmp/`.
- Live OpenAI was not called during verification. Existing main already has unrelated import failures: `organizerPage.js` imports missing `pastDemoActivities`, a Node test imports `bangkokCalendar.js` without `HTMLElement`, and `guide.test.js` imports the removed `guidePage.js`. This draft leaves those files unchanged. Some baseline server tests additionally require permission to bind a local port in restricted environments.

## 中文

本模块先独立开发，等待队友完成 challenge 后再接入 GitHub main；当前不修改他们的页面、入口或数据存储。PR 保持草稿状态，不自动合并。

推荐会结合已记录参与情况、明确完成的任务、兴趣与强度偏好，以及用户主动分享的健康活动 brief，最多展示 3 个已有活动和推荐理由。报名、收藏、计划和邀请不会被算作实际参加；任务也会单独标明。缺失价格、强度和日期保持未知，不伪造。规则匹配始终可用，用户明确同意并点击后才请求 OpenAI。AI 只能选择服务端已有的活动及有证据的理由。

上面的英文接入示例中的宿主数据读取函数，需要替换成队友最终版本的实际接口。挂载样式和容器、传入当前用户的数据、把清理函数接到路由销毁流程、接入服务端 handler 后，再进行完整联调和队友审阅。当前测试使用模拟 AI 响应，尚未验证真实 API 密钥、额度或线上部署。
