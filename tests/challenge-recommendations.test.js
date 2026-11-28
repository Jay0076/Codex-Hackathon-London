import test from 'node:test';
import assert from 'node:assert/strict';
import { matchChallengeActivities, normalizeRecommendationContext, buildChallengeRecommendationContext } from '../src/challengeRecommendations/model.js';
import { recommendChallengeActivities } from '../server/challengeRecommendations.js';

const now = Date.parse('2026-11-28T18:00:00Z');
const activity = (id = 'walk', extra = {}) => ({ id, title: `Activity ${id}`, category: 'Movement', startDate: '2026-12-02', city: 'Bangkok', intensity: 'gentle', format: 'in-person', pricingMode: 'free', priceTHB: null, interestTags: ['movement'], isDemo: true, ...extra });
const context = (extra = {}) => ({ isDemo: true, preferences: { interests: ['Movement'], intensity: 'gentle', city: 'Bangkok', budgetTHB: 0 }, history: [], ...extra });
const request = value => ({ context: value, consent: { aiProcessing: true } });
const apiResponse = (recommendations, extra = {}) => ({ ok: true, json: async () => ({ id: 'resp_fixture_only', status: 'completed', model: 'TEST FIXTURE', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ recommendations }) }] }], ...extra }) });

test('only participation and explicit completed tasks affect history; private fields are removed', () => {
  const normalized = normalizeRecommendationContext(context({ name: 'SECRET NAME', weightKg: 88, history: [
    { id: 'reg', category: 'Movement', participation: 'registered' },
    { id: 'save', category: 'Movement', participation: 'saved' },
    { id: 'self', category: 'Movement', participation: 'self_reported', title: 'PRIVATE TITLE' },
    { id: 'task', category: 'Movement', participation: 'task_completed' },
  ] }));
  assert.deepEqual(normalized.history.map(h => h.id), ['self', 'task']);
  assert.doesNotMatch(JSON.stringify(normalized), /SECRET|PRIVATE|weightKg/);
});

test('host adapter reads explicit history without changing challenge progress or inventing attendance', () => {
  const source = { preferences: { interests: ['Movement'] }, journey: { activities: [{ id: 'a', category: 'Movement', participation: 'self_reported' }] }, challenge: { activityIds: ['planned'], completedActivityIds: ['done'] }, completedTasks: [{ id: 'task', category: 'Mindfulness', participation: 'task_completed' }] };
  const before = structuredClone(source), built = buildChallengeRecommendationContext(source);
  assert.deepEqual(built.excludedActivityIds, ['planned', 'done']);
  assert.equal(built.history.length, 2);
  assert.deepEqual(source, before);
  const [task] = matchChallengeActivities(context({ history: [source.completedTasks[0]] }), [activity('mind', { category: 'Mindfulness' })], { now });
  assert.match(task.evidence.find(e => e.id === 'tasks').text, /completed mindfulness tasks/);
  assert.doesNotMatch(task.evidence.find(e => e.id === 'tasks').text, /attendance|participation history/);
});

test('hard constraints exclude past, malformed, already planned, expensive and unknown-price or unknown-pace activities', () => {
  const list = [activity(), activity('past', { startDate: '2026-11-27' }), activity('bad-date', { startDate: '2026-02-30' }), activity('plan'), activity('paid', { pricingMode: 'paid', priceTHB: 1 }), activity('unknown-price', { pricingMode: 'unknown' }), activity('unknown-pace', { intensity: null }), activity('high', { intensity: 'high' }), activity('wrong-city', { city: 'Phuket' }), activity('medical', { category: 'Medical & Healthcare', byAppointment: true })];
  assert.deepEqual(matchChallengeActivities(context({ excludedActivityIds: ['plan'] }), list, { now }).map(c => c.activity.id), ['walk']);
  assert.equal(matchChallengeActivities(context({ history: [{ id: 'walk', category: 'Movement', participation: 'self_reported' }] }), [activity()], { now }).length, 0);
});

test('ongoing multi-day events and online options survive; Bangkok day boundaries and unknown fields stay explicit', () => {
  const list = [activity('ongoing', { startDate: '2026-11-27', endDate: '2026-11-30' }), activity('online', { format: 'online', city: 'Online' })];
  assert.equal(matchChallengeActivities(context(), list, { now }).length, 2);
  assert.equal(matchChallengeActivities(context(), [activity('yesterday', { startDate: '2026-11-28' })], { now }).length, 0); // Already Nov 29 in Bangkok.
  const [unknown] = matchChallengeActivities({ preferences: {} }, [activity('unknown', { sourceKind: 'catalogue', startDate: null, intensity: null, pricingMode: 'unknown' })], { now });
  assert.deepEqual(unknown.notes, ['Confirm the next session with the provider.', 'Price is not listed.', 'Intensity is not listed.']);
});

test('shared brief enforces the stricter city, budget and pace, and pauses unresolved restrictions', () => {
  const brief = { careLevel: 'wellness', requiresProfessionalClearance: false, categories: ['Movement'], preferredIntensity: 'gentle', city: 'Bangkok', budgetTHB: 100, avoid: [] };
  assert.equal(matchChallengeActivities(context({ healthBrief: brief }), [activity('paid', { pricingMode: 'paid', priceTHB: 50 })], { now }).length, 0);
  assert.equal(matchChallengeActivities(context({ healthBrief: { ...brief, requiresProfessionalClearance: true } }), [activity()], { now }).length, 0);
  assert.equal(matchChallengeActivities(context({ healthBrief: { ...brief, careLevel: 'urgent' } }), [activity()], { now }).length, 0);
  assert.equal(matchChallengeActivities(context({ healthBrief: { ...brief, avoid: ['Avoid impact'] } }), [activity()], { now }).length, 0);
});

test('recorded history changes ranking and input arrays stay unchanged', () => {
  const list = [activity('walk'), activity('breathe', { category: 'Mindfulness', interestTags: ['mindfulness'] })];
  const before = structuredClone(list);
  const value = context({ preferences: {}, history: [{ category: 'Mindfulness', participation: 'self_reported' }] });
  assert.equal(matchChallengeActivities(value, list, { now })[0].activity.id, 'breathe');
  assert.deepEqual(list, before);
  const [catalogue] = matchChallengeActivities({ preferences: { interests: ['Food'] } }, [activity('nutrition', { category: 'Nutrition & Healthy Eating' })], { now });
  assert.equal(catalogue.evidence[0].id, 'interest');
});

test('AI requires consent, fictional data and a configured key; empty/paused results make no provider request', async () => {
  let calls = 0;
  const options = { activities: [activity()], now, apiKey: '', fetchImpl: async () => { calls++; throw Error('must not call'); } };
  await assert.rejects(recommendChallengeActivities({ context: context() }, options), { code: 'CONSENT_REQUIRED' });
  await assert.rejects(recommendChallengeActivities(request({ isDemo: false }), options), { code: 'DEMO_ONLY' });
  await assert.rejects(recommendChallengeActivities(request(context()), options), { code: 'API_KEY_MISSING' });
  assert.equal((await recommendChallengeActivities(request(context()), { ...options, activities: [] })).mode, 'empty');
  assert.equal((await recommendChallengeActivities(request(context({ healthBrief: { careLevel: 'urgent' } })), options)).mode, 'paused');
  assert.equal(calls, 0);
});

test('AI sees a bounded summary and server-owned candidates, and returns only evidence-backed reasons', async () => {
  let outbound;
  const result = await recommendChallengeActivities(request(context({ name: 'PRIVATE NAME', profile: { weightKg: 99 } })), {
    activities: [activity()], now, apiKey: 'test-key', fetchImpl: async (url, options) => { outbound = JSON.parse(options.body); return apiResponse([{ activityId: 'walk', evidenceIds: ['interest', 'pace'] }]); },
  });
  assert.equal(result.meta.responseId, 'resp_fixture_only');
  assert.deepEqual(result.recommendations[0].reasons, ['Matches your interest in movement.', 'Listed gentle intensity fits your selected pace.']);
  assert.equal(outbound.store, false);
  assert.doesNotMatch(JSON.stringify(outbound), /PRIVATE NAME|weightKg/);
  assert.deepEqual(JSON.parse(outbound.input[0].content).candidates.map(c => c.id), ['walk']);
});

test('AI cannot inject an activity, duplicate a selection, invent a reason or cite another candidate’s evidence', async () => {
  for (const recommendations of [
    [{ activityId: 'invented', evidenceIds: ['interest'] }],
    [{ activityId: 'walk', evidenceIds: ['interest'] }, { activityId: 'walk', evidenceIds: ['interest'] }],
    [{ activityId: 'walk', evidenceIds: ['cures-illness'] }],
    [{ activityId: 'breathe', evidenceIds: ['history'] }],
  ]) await assert.rejects(recommendChallengeActivities(request(context({ history: [{ category: 'Movement', participation: 'self_reported' }] })), { activities: [activity(), activity('breathe', { category: 'Mindfulness' })], now, apiKey: 'test', fetchImpl: async () => apiResponse(recommendations) }), { code: 'INVALID_AI_RESPONSE' });
});

test('provider errors, incomplete responses and timeouts produce explicit failures', async () => {
  const options = { activities: [activity()], now, apiKey: 'test' };
  await assert.rejects(recommendChallengeActivities(request(context()), { ...options, fetchImpl: async () => ({ ok: false, status: 429 }) }), { status: 429 });
  await assert.rejects(recommendChallengeActivities(request(context()), { ...options, fetchImpl: async () => apiResponse([], { status: 'incomplete' }) }), { code: 'INVALID_AI_RESPONSE' });
  await assert.rejects(recommendChallengeActivities(request(context()), { ...options, timeoutMs: 5, fetchImpl: async (_url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(Error('aborted')))) }), { code: 'AI_TIMEOUT' });
});
