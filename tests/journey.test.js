import test from 'node:test';
import assert from 'node:assert/strict';
import { JOURNEY_KEY, PROFILE_KEY, saveCheckIn, saveParticipation, readJourney, migrateLegacyProfile, latestHealthProfile, summarizeJourney, journeyContext, validateJourneyContext, bmi } from '../src/health/journey.js';
import { validateRequest, summarizeProfile } from '../src/health/model.js';
import { analyzeHealth } from '../server/analysis.js';
import { getQuestCompleted, currentQuestDay, QUEST_KEY } from '../src/data/questStore.js';
import { analysisFixture, fakeResponse, responseFixture } from './fixtures.js';
import { profileStorage } from '../src/data/profileSession.js';
import { getChallengeHealthCheckpoints, saveChallengeHealthCheckpoint } from '../src/health/collectionStore.js';
import { renderJourneyView } from '../src/health/journeyView.js';

const storage = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
const measurements = { age: 35, gender: 'prefer-not-to-say', heightCm: 170, weightKg: 95 };
const now = day => new Date(`2026-11-${day}T10:00:00.000Z`);
function example() {
  const db = storage();
  saveCheckIn(measurements, { storage: db, now: now('01'), kind: 'onboarding' });
  saveParticipation({ title: 'Community walk', category: 'Movement', occurredOn: '2026-11-07' }, { storage: db, now: now('08') });
  saveCheckIn({ ...measurements, weightKg: 93.5 }, { storage: db, now: now('15') });
  return { db, journey: readJourney(db) };
}

test('each complete check is appended with immutable upload time, preserving all four inputs', () => {
  const { db, journey } = example();
  assert.equal(journey.checkIns.length, 2);
  assert.equal(journey.checkIns[0].weightKg, 95);
  assert.equal(journey.checkIns[1].weightKg, 93.5);
  assert.equal(latestHealthProfile(db).updatedAt, now('15').toISOString());
  for (const missing of ['age', 'gender', 'heightCm', 'weightKg']) {
    const fields = { ...measurements }; delete fields[missing];
    assert.throws(() => saveCheckIn(fields, { storage: db, now: now('16') }));
  }
  assert.equal(readJourney(db).checkIns.length, 2);
  const forged = saveCheckIn({ ...measurements, uploadedAt: '1900-01-01T00:00:00.000Z' }, { storage: db, now: now('16') });
  assert.equal(forged.uploadedAt, now('16').toISOString());
});

test('measurement chronology is separate from upload chronology; future, invalid and non-finite values fail', () => {
  const { db } = example();
  saveCheckIn({ ...measurements, weightKg: 94, measuredAt: now('05').toISOString() }, { storage: db, now: now('20') });
  const journey = readJourney(db);
  assert.equal(journey.checkIns[1].measuredAt, now('05').toISOString());
  assert.equal(journey.checkIns[1].uploadedAt, now('20').toISOString());
  assert.equal(summarizeJourney(journey).latest.weightKg, 93.5);
  for (const change of [{ weightKg: NaN }, { age: 35.5 }, { heightCm: 0 }, { measuredAt: now('21').toISOString() }]) assert.throws(() => saveCheckIn({ ...measurements, ...change }, { storage: db, now: now('20') }));
});

test('legacy data migrates once using its known timestamp; missing dates are never invented', () => {
  const db = storage();
  db.setItem(PROFILE_KEY, JSON.stringify({ ...measurements, updatedAt: now('01').toISOString() }));
  migrateLegacyProfile(db); migrateLegacyProfile(db);
  assert.equal(readJourney(db).checkIns.length, 1);
  assert.equal(readJourney(db).checkIns[0].uploadedAt, now('01').toISOString());
  const undated = storage(); undated.setItem(PROFILE_KEY, JSON.stringify(measurements)); migrateLegacyProfile(undated);
  assert.equal(readJourney(undated).checkIns.length, 0);
});

test('storage failures and corrupt records do not replace or append a pretend success', () => {
  const { db } = example();
  const before = db.getItem(JOURNEY_KEY);
  const blocked = { getItem: db.getItem, setItem() { throw new Error('quota'); } };
  assert.throws(() => saveCheckIn(measurements, { storage: blocked }), /previous timeline is unchanged/);
  assert.equal(db.getItem(JOURNEY_KEY), before);
  db.setItem(JOURNEY_KEY, '{corrupt');
  assert.ok(readJourney(db).error);
  assert.throws(() => saveCheckIn(measurements, { storage: db }), /kept unchanged/);
  assert.equal(db.getItem(JOURNEY_KEY), '{corrupt');
});

test('changes are deterministic, single checks have no trend and under-18 records have no adult BMI', () => {
  const { journey } = example();
  const summary = summarizeJourney(journey);
  assert.equal(summary.fromFirst.weightKg, -1.5);
  assert.equal(summary.fromFirst.weightPercent, -1.6);
  assert.equal(summary.fromFirst.elapsedDays, 14);
  assert.deepEqual(summary.intervals[0].selfReportedActivityIds, [journey.activities[0].id]);
  assert.equal(summarizeJourney({ checkIns: journey.checkIns.slice(0, 1), activities: [] }).fromFirst, null);
  assert.equal(bmi({ ...measurements, age: 17 }), null);
  const changed = structuredClone(journey); changed.checkIns[1].heightCm = 171;
  assert.equal(summarizeJourney(changed).fromFirst.heightChanged, true);
});

test('only explicit self-reports count; same-day events have no invented before/after order', () => {
  const { db, journey } = example();
  saveParticipation({ title: 'A same-day walk', category: 'Movement', occurredOn: '2026-11-15' }, { storage: db, now: now('15') });
  const summary = summarizeJourney(readJourney(db));
  assert.equal(summary.selfReportedActivities.length, 2);
  assert.equal(summary.intervals[0].selfReportedActivityIds.length, 1);
  assert.throws(() => saveParticipation({ title: 'Future class', category: 'Movement', occurredOn: '2026-12-01' }, { storage: db, now: now('15') }));
  const invalid = journeyContext(journey); invalid.activities[0].participation = 'registered';
  assert.throws(() => validateJourneyContext(invalid));
});

test('AI can review a timeline without inventing wearable readings, energy or stress', async () => {
  const { journey } = example();
  const request = { journey: journeyContext(journey), consent: { aiProcessing: true } };
  const normalized = validateRequest(request), summary = summarizeProfile(normalized.profile);
  assert.equal(summary.recordedDays, 0);
  assert.equal(summary.checkIn.energy, null);
  assert.equal(summary.checkIn.stress, null);
  assert.ok(summary.metrics.every(metric => metric.value === null));
  let sent;
  const analysis = analysisFixture(); analysis.observations = [{ title: 'Recorded change', explanation: 'The recorded weight changed by -1.5 kg. The walk is self-reported; it cannot establish the cause.', evidenceIds: ['journey', 'activities'] }];
  const result = await analyzeHealth(request, { apiKey: 'test', fetchImpl: async (_, options) => { sent = JSON.parse(options.body); return fakeResponse(responseFixture(analysis)); } });
  const input = JSON.parse(sent.input[0].content);
  assert.equal(input.journey.fromFirst.weightKg, -1.5);
  assert.equal(input.journey.selfReportedActivities[0].participation, 'self_reported');
  assert.deepEqual(sent.text.format.schema.properties.observations.items.properties.evidenceIds.items.enum, ['journey', 'activities']);
  assert.match(sent.instructions, /does not show that activities caused weight change/);
  assert.equal(result.analysis.observations[0].title, 'Your recorded measurements');
  assert.match(result.analysis.observations[0].explanation, /95 to 93.5 kg \(-1.5 kg\)/);
  assert.match(result.analysis.observations[0].explanation, /does not establish its cause/);
});

test('AI cannot cite missing activities; fictional-only and consent guards apply to timeline requests', async () => {
  const { journey } = example();
  journey.activities = [];
  const request = { journey: journeyContext(journey), consent: { aiProcessing: true } };
  const analysis = analysisFixture(); analysis.observations = [{ title: 'Missing event', explanation: 'This is not supplied.', evidenceIds: ['activities'] }];
  await assert.rejects(analyzeHealth(request, { apiKey: 'test', fetchImpl: async () => fakeResponse(responseFixture(analysis)) }), /incomplete|linked/);
  assert.throws(() => validateRequest({ ...request, consent: { aiProcessing: false } }), /consent/);
  assert.throws(() => validateRequest({ ...request, journey: { ...request.journey, isDemo: false } }), /fictional/);
});

test('sending a bounded AI context preserves the first check while leaving the full local history intact', () => {
  const db = storage();
  for (let day = 1; day <= 28; day++) saveCheckIn(measurements, { storage: db, now: now(String(day).padStart(2, '0')) });
  const journey = readJourney(db), context = journeyContext(journey);
  assert.equal(context.checkIns.length, 24);
  assert.equal(context.checkIns[0].id, journey.checkIns[0].id);
  assert.equal(context.checkIns.at(-1).id, journey.checkIns.at(-1).id);
  assert.equal(readJourney(db).checkIns.length, 28);
});

test('quest health checkpoints require a saved four-field check; self-reported tasks advance from the same timeline', () => {
  const oldStorage = globalThis.localStorage;
  const raw = storage(); globalThis.localStorage = raw;
  const db = profileStorage(raw);
  try {
    db.setItem(QUEST_KEY, JSON.stringify({ completed: [0, 13] }));
    assert.equal(currentQuestDay(), 0);
    saveCheckIn(measurements, { storage: db, now: now('01'), questDay: 0 });
    assert.equal(currentQuestDay(), 1);
    saveParticipation({ title: 'A gentle walk', category: 'Fitness & Physical Wellness', occurredOn: '2026-11-02', source: 'quest' }, { storage: db, now: now('02'), id: 'quest-1' });
    assert.equal(currentQuestDay(), 2);
    assert.equal(getQuestCompleted().has(13), false);
    assert.throws(() => saveParticipation({ title: 'A gentle walk', category: 'Movement', occurredOn: '2026-11-02', source: 'quest' }, { storage: db, now: now('02'), id: 'quest-1' }), /already/);
  } finally { globalThis.localStorage = oldStorage; }
});

test('Day 7 and Day 14 require new complete checks; legacy partial entries stay readable outside AI', () => {
  const oldStorage = globalThis.localStorage;
  const raw = storage(); globalThis.localStorage = raw;
  const db = profileStorage(raw);
  try {
    db.setItem(QUEST_KEY, JSON.stringify({ completed: Array.from({ length: 14 }, (_, day) => day) }));
    saveCheckIn(measurements, { storage: db, now: now('01'), questDay: 0 });
    saveParticipation({ title: 'Earlier reflection', category: 'Mindfulness', occurredOn: '2026-11-06', source: 'quest' }, { storage: db, now: now('06'), id: 'quest-6' });
    assert.equal(currentQuestDay(), 6, 'An earlier task flag or reflection is not a four-field health check');
    saveChallengeHealthCheckpoint({ day: 7, weightKg: 94, note: '<test note>' });
    const partial = getChallengeHealthCheckpoints();
    assert.equal(partial.length, 1);
    assert.equal(currentQuestDay(), 6, 'The earlier partial form cannot unlock Day 7');
    const html = renderJourneyView({ journey: readJourney(), section: 'records', legacyCheckpoints: partial });
    assert.match(html, /Earlier challenge measurements/);
    assert.match(html, /&lt;test note&gt;/);
    assert.equal(journeyContext().checkIns.length, 1, 'Partial entries are not sent to AI');
    saveCheckIn({ ...measurements, weightKg: 94 }, { storage: db, now: now('07'), questDay: 6 });
    assert.equal(currentQuestDay(), 13);
    saveCheckIn({ ...measurements, weightKg: 94 }, { storage: db, now: now('14'), questDay: 13 });
    assert.equal(currentQuestDay(), null);
    raw.setItem('wellday-demo-user', JSON.stringify({ id: 'another-profile', displayName: 'Jamie' }));
    assert.deepEqual(getChallengeHealthCheckpoints(), [], 'Earlier partial records are profile scoped too');
    assert.equal(getQuestCompleted().size, 0);
  } finally { globalThis.localStorage = oldStorage; }
});
