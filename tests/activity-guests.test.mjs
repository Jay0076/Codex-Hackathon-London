import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { profileStorage } from '../src/data/profileSession.js';

const saved = new Map();
globalThis.localStorage = {
  getItem: (key) => saved.get(key) ?? null,
  setItem: (key, value) => saved.set(key, value),
};
const { activityGuestCount, activityGuestButton, registerGuestActivities } = await import('../src/components/activityGuests.js');
const { getCommunityState, toggleRegistration, COMMUNITY_STORAGE_KEY } = await import('../src/data/communityStore.js');
const { renderActivityCard } = await import('../src/components/activityCard.js');
const { demoActivities } = await import('../src/data/demoActivities.js');
const catalogue = JSON.parse(await readFile(new URL('../data/activities.json', import.meta.url), 'utf8'));

test('calendar catalogue uses its own IDs and never inherits fictional sample guests', () => {
  registerGuestActivities(catalogue);
  assert.ok(catalogue.length > 0);
  assert.ok(catalogue.every((activity) => activityGuestCount(activity.id) === 0));
  assert.equal(activityGuestCount('sample-movement-01'), 3);
});

test('registration is event-specific, shared, persistent and reversible', () => {
  const [first, second] = catalogue;
  toggleRegistration(first.id);
  assert.equal(activityGuestCount(first.id), 1);
  assert.equal(activityGuestCount(second.id), 0);
  assert.equal(activityGuestCount('sample-movement-01'), 3);
  const persisted = JSON.parse(profileStorage().getItem(COMMUNITY_STORAGE_KEY));
  assert.deepEqual(persisted.registrations[first.id], ['you']);
  assert.deepEqual(persisted.registrations['sample-movement-01'], ['alex', 'niran', 'sophie']);
  assert.ok(persisted.posts.length > 0, 'Existing community content is preserved');
  assert.deepEqual(persisted.threads, getCommunityState().threads);
  assert.match(activityGuestButton(first), /1 registered/);
  toggleRegistration(first.id);
  assert.equal(activityGuestCount(first.id), 0);
});

test('blocked browser storage leaves the guest list unchanged', () => {
  const normalSave = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('Storage blocked'); };
  try {
    assert.throws(() => toggleRegistration(catalogue[0].id), /Could not save/);
    assert.equal(activityGuestCount(catalogue[0].id), 0);
  } finally { localStorage.setItem = normalSave; }
});

test('card markup escapes activity IDs and titles', () => {
  const markup = activityGuestButton({ id: 'a" onclick="bad()', title: '<img src=x onerror=bad()>' });
  assert.ok(!markup.includes('<img'));
  assert.ok(!markup.includes('id="a" onclick='));
  assert.match(markup, /&quot;/);
  assert.match(markup, /aria-haspopup="dialog"/);
});

test('Explore card keeps main detail links and text escaping with one guest-list entry', () => {
  const activity = { ...demoActivities[0], id: 'event/"unsafe', title: '<img src=x onerror=bad()>', description: '<script>bad()</script>', placeName: '<b>Place</b>' };
  const markup = renderActivityCard(activity, 0, { reason: '<svg onload=bad()>' });
  assert.equal((markup.match(/href="#\/activity\/event%2F%22unsafe"/g) ?? []).length, 2, 'Image and title still open the main activity detail page');
  assert.equal((markup.match(/data-view-guests=/g) ?? []).length, 1, 'Only one guest-list entry is rendered');
  assert.ok(!markup.includes('activity-community-link'), 'The previous guest link is replaced, not duplicated');
  for (const unsafe of ['<img src=x', '<script>', '<b>Place</b>', '<svg']) assert.ok(!markup.includes(unsafe), unsafe);
  assert.match(markup, /src="\/assets\/community\/yoga\.webp"/, 'The real cover image remains while injected markup is escaped');
  assert.match(markup, /&lt;script&gt;bad\(\)&lt;\/script&gt;/);
  assert.match(markup, /aria-haspopup="dialog"/);
});
