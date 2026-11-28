import test from 'node:test';
import assert from 'node:assert/strict';
import { guideCities, selectGuideCities } from '../src/data/thailandGuide.js';
import { guideEvents, recommendGuideEvents, readSavedGuideEvents, toggleSavedGuideEvent, GUIDE_SAVED_EVENTS_KEY } from '../src/data/guideJourneys.js';
import { renderGuidePage } from '../src/pages/guidePage.js';

function memoryStorage(initial) {
  const values = new Map(initial === undefined ? [] : [[GUIDE_SAVED_EVENTS_KEY, initial]]);
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), values };
}

test('city recommendations never leak another city, including when interests do not match', () => {
  for (const city of guideCities) {
    const events = recommendGuideEvents({ cityId: city.id, preferences: { interests: ['Food'] } });
    assert.ok(events.length > 0);
    assert.ok(events.every(event => event.cityId === city.id));
  }
  assert.deepEqual(recommendGuideEvents({ cityId: 'bangkok', interest: 'Nature' }), []);
  assert.deepEqual(selectGuideCities({ query: 'KHAO SOI' }).map(city => city.id), ['chiang-mai']);
});

test('interests reorder local recommendations without hiding other experiences', () => {
  const base = recommendGuideEvents({ cityId: 'chiang-mai' });
  const mindful = recommendGuideEvents({ cityId: 'chiang-mai', preferences: { interests: ['Mindfulness'] } });
  assert.equal(mindful[0].id, 'chiang-mai-yoga');
  assert.deepEqual(new Set(mindful.map(event => event.id)), new Set(base.map(event => event.id)));
});

test('a gentle pace takes priority over a high-intensity interest match', () => {
  const events = recommendGuideEvents({ cityId: 'phuket', preferences: { interests: ['Movement'], intensity: 'gentle' } });
  assert.equal(events[0].id, 'phuket-cooking');
  assert.equal(events[1].id, 'phuket-muay-thai');
});

test('saved-only, city and interest filters compose without cross-city fallback', () => {
  const savedIds = ['krabi-cooking', 'bangkok-cooking', 'krabi-kayak'];
  const results = recommendGuideEvents({ cityId: 'krabi', interest: 'Food', savedOnly: true, savedIds });
  assert.deepEqual(results.map(event => event.id), ['krabi-cooking']);
  assert.deepEqual(recommendGuideEvents({ cityId: 'phuket', savedOnly: true, savedIds }), []);
});

test('saved plans persist, toggle once, and reject records outside the curated catalogue', () => {
  const storage = memoryStorage();
  toggleSavedGuideEvent('krabi-kayak', storage);
  assert.deepEqual(readSavedGuideEvents(storage), ['krabi-kayak']);
  toggleSavedGuideEvent('krabi-kayak', storage);
  assert.deepEqual(readSavedGuideEvents(storage), []);
  assert.throws(() => toggleSavedGuideEvent('unknown-event', storage), /no longer/);
  assert.deepEqual(readSavedGuideEvents(memoryStorage('["krabi-kayak","krabi-kayak","unknown"]')), ['krabi-kayak']);
  assert.deepEqual(readSavedGuideEvents(memoryStorage('{broken')), []);
});

test('a failed save preserves the prior plan rather than displaying a fake successful write', () => {
  const storage = memoryStorage('["krabi-kayak"]');
  storage.setItem = () => { throw new Error('Storage blocked'); };
  assert.throws(() => toggleSavedGuideEvent('bangkok-cooking', storage), /previous plans are unchanged/);
  assert.deepEqual(readSavedGuideEvents(storage), ['krabi-kayak']);
});

test('introductions stay inside the app; external citations are collapsed, and event detail routes exist', () => {
  for (const id of ['cities', 'food', 'transport', 'health', 'travel', 'experiences', ...guideCities.map(city => city.id)]) {
    const html = renderGuidePage(id);
    assert.ok(!html.includes('could not be found'), id);
    assert.ok(!/gov\.uk|FCDO|Invalid Date|undefined/.test(html), id);
    const content = html.split('<footer class="tg-editorial-note">')[0];
    assert.ok(!/href="https?:/.test(content), `${id} sends readers outside the app`);
  }
  for (const event of guideEvents) {
    const html = renderGuidePage(`event-${event.id}`);
    assert.ok(html.includes('What your time here looks like'));
    assert.ok(html.includes(`data-guide-save="${event.id}"`));
    assert.ok(html.includes('it does not reserve a place'));
    assert.equal(new URL(event.bookingUrl).protocol, 'https:');
  }
  assert.ok(renderGuidePage('event-missing').includes('could not be found'));
});
