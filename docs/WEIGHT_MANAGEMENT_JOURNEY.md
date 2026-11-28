# Weight-management journey demo

The demo supports people living with obesity through recorded progress and practical, non-judgemental support. Four inputs are insufficient for a medical diagnosis. BMI is calculated deterministically for adults and is presented without a diagnostic category; under-18 records do not use adult BMI interpretation.

## Product responsibilities

- **Collect data:** age, gender, height and a fresh weight entry are required for every health check. Age, gender and height are prefilled for confirmation. A new record is appended, with a user-entered measurement time and an automatic browser-save/upload timestamp.
- **View data:** a compact overview with three plain list entrances: Measurements & trends (`#/health/data/records`), AI progress review (`#/health/data/review`) and Activity history (`#/health/data/activities`). Charts, the check-in timeline and AI output appear on their own pages. Adding an activity opens a separate form (`#/health/data/activities/add`) and returns to activity history after saving. Supporting AI evidence and unconfirmed registrations use expandable details. Registrations never count as attendance.
- **AI assistance:** direct conversation using the same history and, when available, the previous progress review. This screen does not contain a separate event-recommendation or report feature.
- **Snake/Snack Challenge:** the teammate-owned challenge layout remains the integration surface for future AI activity recommendations. Recommendation UI and ranking are deferred until the teammate's changes are ready. Day 1, Day 7 and Day 14 check-in tasks open Collect data and complete only after a new four-field record is saved. Normal task completions are explicitly self-reported and timestamped.

## Persistence and migration

`src/health/journey.js` owns `wellday-health-journey-v1`. Its records are separate from temporary wearable snapshots and the session-only chat. Existing profile data migrates once using its original `updatedAt`; a missing date is not replaced with an invented baseline. Writes are validated before storage, and a failed write or corrupt saved history never displays a fake success or overwrites earlier records. Earlier partial challenge measurements remain visible under Measurements & trends and are excluded from AI review; missing age and gender are not invented. Ending a session keeps its records. A new profile starts empty; Alex is a separate, labelled fictional sample profile. Switching profiles also clears in-memory AI context.

Health checks contain `id`, `age`, `gender`, `heightCm`, `weightKg`, `measuredAt`, `uploadedAt`, `kind` and optional `questDay` (0, 6 or 13: Days 1, 7 and 14). Optional fictional health history is retained when supplied during onboarding. Participation records contain a title, category, actual activity date, upload time, `participation: self_reported` and a source. A quest plan is not proof of attending its suggested class. Same-day activities have unknown within-day ordering.

## AI review and conversation

Both use the existing `POST /api/health/analyze` endpoint and require explicit AI-sharing consent. Requests can include a fictional `journey` without wearable data; missing wearable readings, energy and stress remain unknown. The server validates and whitelists records, calculates changes itself and sends a descriptive summary to OpenAI. No raw names or account identifiers are needed.

The AI context contains the first and most recent checks (up to 24 total), plus 24 recent self-reported activities. The entire history remains stored locally. Observations may cite `journey` and `activities` only when supplied. AI describes facts, concurrent activities, missing context and manageable next steps. It must not infer that an activity caused a weight change, equate lower weight with success, diagnose disease, prescribe medication or set calorie/weight-loss targets. Reports are invalidated when the underlying history changes. AI errors remain explicit; no synthetic success report is substituted.

## Future Challenge recommendation interface

Read `readJourney()`, `journeyContext()` and `summarizeJourney()` from `src/health/journey.js` after the teammate's final Challenge structure is available. These provide dated measurements, first/previous changes and self-reported activity context. Pair this with the actual shared activity catalogue and the user's preferences and restrictions. Return existing catalogue IDs with a short reason, availability and price uncertainty; do not generate fictional providers or call a recommendation medical clearance. Reward participation and consistency, not weight loss. Do not connect this interface to the pending teammate UI until their version is ready.

## Source baseline and validation

This feature was integrated against main at `18876ff20d11cacab4d2906039a8e93787c060bf` on 28 November 2026. PICCA DUO branding, switchable Quest weeks the new activity categories and the existing programme listings are preserved. Legacy category labels remain readable. Quest health-check actions now open the four-field collection flow; week selection and completion state are kept per local profile.

Health, profile isolation, community and registration regressions pass with `node --test tests/journey.test.js tests/health.test.js tests/health-metrics.test.js tests/health-recommendations.test.js tests/server.test.js tests/profile-session.test.js tests/community.test.js tests/activity-guests.test.mjs`. AI tests mock the upstream API; a passing mock is not proof of a live call. The main source snapshot also has three unrelated older test files incompatible with its removed Guide/changed Explore modules; they are not silently skipped or rewritten by this feature.

Reference: [NICE NG246 — identifying and assessing overweight and obesity](https://www.nice.org.uk/guidance/ng246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity). BMI is a practical size measure and does not by itself establish an individual's health status. Use non-stigmatising, person-centred language as described in [NICE general principles of care](https://www.nice.org.uk/guidance/ng246/chapter/General-principles-of-care).
