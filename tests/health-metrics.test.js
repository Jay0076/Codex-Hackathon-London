import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoProfile } from '../src/health/data.js';
import { metricDefinitions, summarizeProfile, validateRequest } from '../src/health/model.js';
import { analyzeHealth } from '../server/analysis.js';
import { requestFixture, analysisFixture, responseFixture, fakeResponse } from './fixtures.js';

test('richer fixtures provide nine source-specific indicators without changing the original missing metrics', () => {
  for (const source of ['whoop_demo', 'apple_demo']) {
    const profile = validateRequest({ ...requestFixture(), profile: createDemoProfile('nok', source) }).profile;
    const summary = summarizeProfile(profile);
    assert.equal(summary.metrics.filter(m => m.value !== null).length, 9);
    for (const id of ['hrv', 'spo2', 'respiration', 'temperature', 'active', 'efficiency']) {
      const metric = summary.metrics.find(m => m.id === id);
      assert.equal(metric.samples, 7);
      assert.ok(Number.isFinite(metric.value));
      assert.ok(Number.isFinite(metric.baseline));
    }
    assert.match(summary.metrics.find(m => m.id === 'hrv').label, source === 'whoop_demo' ? /RMSSD/ : /SDNN/);
    assert.equal(summary.metrics.find(m => m.id === (source === 'whoop_demo' ? 'steps' : 'recovery')).value, null);
  }
});

test('an entry containing only a new metric is valid; missing readings stay unknown', () => {
  const body = requestFixture(); body.profile.source = 'manual';
  body.profile.daily = [{ date: '2026-11-28', hrvMs: 42.5 }];
  const profile = validateRequest(body).profile;
  const available = summarizeProfile(profile).metrics.filter(m => m.value !== null);
  assert.equal(available.length, 1);
  assert.equal(available[0].id, 'hrv');
  assert.equal(available[0].value, 42.5);
  assert.equal(available[0].baseline, null);
  assert.match(available[0].label, /unspecified/);
  assert.ok(metricDefinitions.filter(m => m.id !== 'hrv').every(m => profile.daily[0][m.key] === null));
});

test('unit errors and non-finite new metrics are rejected while zeros and negative temperature deviations survive', () => {
  for (const [key, value] of [['hrvMs', Infinity], ['bloodOxygenPercent', 120], ['respiratoryRate', -1], ['skinTempDeviationC', 36.8], ['activeMinutes', 1441], ['sleepEfficiencyPercent', 101]]) {
    const body = requestFixture(); body.profile.daily[0][key] = value;
    assert.throws(() => validateRequest(body), { code: 'INVALID_INPUT' });
  }
  const body = requestFixture();
  body.profile.daily[0].skinTempDeviationC = -0.4;
  body.profile.daily[0].activeMinutes = 0;
  body.profile.checkIn.discomfortScore = 0;
  const p = validateRequest(body).profile;
  assert.equal(p.daily[0].skinTempDeviationC, -0.4);
  assert.equal(p.daily[0].activeMinutes, 0);
  assert.equal(p.checkIn.discomfortScore, 0);
  body.profile.checkIn.discomfortScore = 11;
  assert.throws(() => validateRequest(body), /Discomfort/);
});

test('older profiles remain valid and new optional check-in fields do not acquire invented values', () => {
  const body = requestFixture();
  for (const row of body.profile.daily) for (const m of metricDefinitions.slice(4)) delete row[m.key];
  body.profile.checkIn = { energy: 'okay', stress: 'low', notes: '' };
  const p = validateRequest(body).profile;
  assert.equal(summarizeProfile(p).metrics.filter(m => m.value !== null).length, 3);
  assert.equal(p.checkIn.mood, null);
  assert.equal(p.checkIn.sleepQuality, null);
  assert.equal(p.checkIn.discomfortScore, null);
  assert.equal(p.checkIn.activityRestrictions, '');
});

test('AI receives richer summaries and check-ins and can cite only the new metrics actually supplied', async () => {
  const body = requestFixture();
  body.profile.source = 'manual'; body.profile.daily = [{ date: '2026-11-28', hrvMs: 40 }];
  body.profile.checkIn.activityRestrictions = 'Fictional advice: discuss knee restrictions with a clinician.';
  const analysis = analysisFixture();
  analysis.observations = [{ title: 'One fictional HRV reading', explanation: 'One reading does not establish a trend or diagnosis.', evidenceIds: ['hrv', 'checkIn'] }];
  await analyzeHealth(body, { apiKey: 'test-only', fetchImpl: async (_, options) => {
    const sent = JSON.parse(options.body);
    const payload = JSON.parse(sent.input[0].content);
    assert.deepEqual(sent.text.format.schema.properties.observations.items.properties.evidenceIds.items.enum, ['checkIn', 'hrv']);
    assert.equal(payload.evidence.metrics.find(m => m.id === 'hrv').value, 40);
    assert.equal(payload.evidence.checkIn.activityRestrictions, body.profile.checkIn.activityRestrictions);
    assert.equal(payload.evidence.checkIn.sleepQuality, 'poor');
    assert.equal(payload.evidence.checkIn.mood, 'low');
    assert.equal(payload.evidence.checkIn.discomfortScore, 3);
    assert.equal(payload.daily, undefined);
    return fakeResponse(responseFixture(analysis));
  } });
  analysis.observations[0].evidenceIds = ['spo2'];
  await assert.rejects(analyzeHealth(body, { apiKey: 'test-only', fetchImpl: async () => fakeResponse(responseFixture(analysis)) }), { code: 'INVALID_AI_RESPONSE' });
});

test('urgent wording in the newly collected restrictions pauses matching before any AI call', async () => {
  const body = requestFixture(); body.profile.checkIn.activityRestrictions = 'Fictional current chest pain.';
  const response = await analyzeHealth(body, { apiKey: '', fetchImpl: () => assert.fail('Urgent wording must not call AI') });
  assert.equal(response.meta.provider, 'safety_guard');
  assert.equal(response.recommendationContext, null);
});
