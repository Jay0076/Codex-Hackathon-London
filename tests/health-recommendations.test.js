import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendHealthEvents } from '../src/health/recommendations.js';
import { demoActivities as catalogue } from '../src/data/demoActivities.js';

// Stable examples isolate matching rules from additions to the shared event catalogue.
const demoActivities = catalogue.filter(a => ['sample-movement-01', 'sample-mindfulness-02', 'sample-food-03', 'sample-online-04'].includes(a.id));

const now = Date.parse('2026-11-28T12:00:00Z');
const result = () => ({
  analysis: { careGuidance: { level: 'wellness' } },
  recommendationContext: { categories: ['Movement', 'Mindfulness'], interestTags: ['relaxation'], preferredIntensity: 'gentle', city: 'Bangkok', budgetTHB: 1000, careLevel: 'wellness', requiresProfessionalClearance: false },
});
const match = (response, records = demoActivities) => recommendHealthEvents(response, records, { now });

test('health matches use existing IDs, explain preferences, and respect known intensity', () => {
  const matches = match(result());
  assert.deepEqual(matches.map(m => m.activity.id), ['sample-mindfulness-02', 'sample-movement-01']);
  assert.match(matches[0].reason, /relaxation.*gentle.*budget/);
  assert.ok(matches.every(m => m.activity.intensity === 'gentle' && m.demoVenue));
  assert.deepEqual(demoActivities.map(a => a.id), ['sample-movement-01', 'sample-mindfulness-02', 'sample-food-03', 'sample-online-04']);
});

test('urgent symptoms, professional review and clearance requirements pause all event matches', () => {
  assert.deepEqual(match(null), []);
  for (const level of ['urgent', 'professional_review']) {
    const response = result(); response.analysis.careGuidance.level = level;
    assert.deepEqual(match(response), []);
    response.analysis.careGuidance.level = 'wellness'; response.recommendationContext.careLevel = level;
    assert.deepEqual(match(response), []);
  }
  const response = result(); response.recommendationContext.requiresProfessionalClearance = true;
  assert.deepEqual(match(response), []);
});

test('free-only budgets exclude paid events and unknown prices never count as affordable', () => {
  const response = result(); response.recommendationContext.budgetTHB = 0;
  assert.deepEqual(match(response).map(m => m.activity.id), ['sample-movement-01']);
  const unknown = { ...demoActivities[1], priceTHB: null };
  assert.deepEqual(match(result(), [unknown]), []);
  const invalid = result(); invalid.recommendationContext.budgetTHB = null;
  assert.deepEqual(match(invalid), []);
});

test('unknown intensity, unrelated types, invalid dates and past events do not become recommendations', () => {
  const base = demoActivities[1];
  const records = [
    { ...base, id: 'unknown', intensity: null },
    { ...base, id: 'hard', intensity: 'high' },
    { ...base, id: 'past', startsAt: '2026-11-01T09:00:00+07:00' },
    { ...base, id: 'undated', startsAt: null },
    { ...base, id: 'unrelated', category: 'Food', interestTags: [] },
  ];
  assert.deepEqual(match(result(), records), []);
});

test('real venues require the selected city, online events can cross cities, and demos identify unverified venues', () => {
  const response = result();
  const base = { ...demoActivities[1], isDemo: false };
  const records = [
    { ...base, id: 'local', city: 'Bangkok' },
    { ...base, id: 'elsewhere', city: 'Phuket' },
    { ...base, id: 'unknown', city: null },
    { ...base, id: 'online', city: 'Online', format: 'online' },
  ];
  assert.deepEqual(match(response, records).map(m => m.activity.id), ['local', 'online']);
  assert.equal(match(response)[0].demoVenue, true);
  assert.equal(match(response, records)[0].demoVenue, false);
});

test('moderate preferences admit gentler sessions and cap the visible shortlist', () => {
  const response = result(); response.recommendationContext.preferredIntensity = 'moderate';
  assert.ok(match(response).some(m => m.activity.id === 'sample-online-04'));
  assert.equal(recommendHealthEvents(response, demoActivities, { now, limit: 1 }).length, 1);
});


test('the expanded shared catalogue produces only eligible existing events without modifying its records', () => {
  const before = structuredClone(catalogue);
  const matches = match(result(), catalogue);
  assert.ok(matches.length > 0 && matches.length <= 3);
  for (const { activity, demoVenue } of matches) {
    assert.ok(catalogue.some(record => record.id === activity.id));
    assert.equal(activity.intensity, 'gentle');
    assert.ok(Date.parse(activity.startsAt) >= now);
    assert.ok(activity.format === 'online' || activity.city === 'Bangkok' || activity.city === 'Demo City');
    assert.ok(activity.pricingMode === 'free' || Number.isFinite(activity.priceTHB) && activity.priceTHB <= 1000);
    assert.equal(demoVenue, activity.isDemo === true);
  }
  assert.deepEqual(catalogue, before);
});
