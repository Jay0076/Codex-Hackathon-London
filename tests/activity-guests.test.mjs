import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const saved = new Map();
globalThis.localStorage = {
  getItem: (key) => saved.get(key) ?? null,
  setItem: (key, value) => saved.set(key, value),
};
const { activityGuestCount, activityGuestButton, registerGuestActivities } = await import('../src/components/activityGuests.js');
const { getCommunityState, toggleRegistration, COMMUNITY_STORAGE_KEY } = await import('../src/data/communityStore.js');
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
  const persisted = JSON.parse(saved.get(COMMUNITY_STORAGE_KEY));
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
