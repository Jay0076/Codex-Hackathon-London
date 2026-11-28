import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { demoActivities, pastDemoActivities, findDemoActivity } from '../src/data/demoActivities.js';
import { demoOrganizers, getDemoOrganizer } from '../src/data/demoOrganizers.js';
import { activityPhoto, activityTime, activityPrice } from '../src/components/activityPresentation.js';
import { renderActivityOverview } from '../src/components/activityDetails.js';
import { renderOrganizerPage } from '../src/pages/organizerPage.js';
import { ORGANIZER_MESSAGES_KEY, getOrganizerMessages, saveOrganizerMessage } from '../src/data/organizerMessages.js';

test('expanded examples have complete practical details and keep existing registration IDs', async () => {
  assert.equal(demoActivities.length, 20);
  const all = [...demoActivities, ...pastDemoActivities];
  assert.equal(new Set(all.map(activity => activity.id)).size, all.length);
  for (const id of ['sample-movement-01', 'sample-mindfulness-02', 'sample-food-03', 'sample-online-04']) assert.ok(findDemoActivity(id));
  for (const activity of all) {
    assert.equal(activity.isDemo, true);
    assert.ok(getDemoOrganizer(activity.organizerId));
    assert.ok(Date.parse(activity.endsAt) > Date.parse(activity.startsAt));
    assert.ok(activity.address && activity.about && activity.priceDetails);
    assert.equal(activity.agenda.length, 3);
    assert.match(activityTime(activity), /ICT \(UTC\+7\)$/);
    assert.ok((await stat(new URL(`../${activityPhoto(activity).slice(1)}`, import.meta.url))).size > 0);
  }
  assert.equal(activityPrice(demoActivities[0]), 'Free');
  assert.equal(activityPrice(demoActivities[2]), '฿550');
});

test('every organizer has linked upcoming sessions and clearly fictional past activities', () => {
  assert.equal(demoOrganizers.length, 4);
  for (const organizer of demoOrganizers) {
    const past = pastDemoActivities.filter(activity => activity.organizerId === organizer.id);
    assert.equal(past.length, 3);
    assert.ok(past.every(activity => activity.isPast && Date.parse(activity.startsAt) < Date.parse('2026-11-28T00:00:00+07:00')));
    const markup = renderOrganizerPage(organizer.id);
    assert.match(markup, /FICTIONAL EXAMPLE ORGANIZER/);
    assert.match(markup, /Past activities/);
    for (const activity of past) assert.ok(markup.includes(`#/activity/${activity.id}`));
    assert.match(markup, /data-contact-organizer=/);
  }
  assert.match(renderOrganizerPage('missing'), /Organizer not found/);
});

test('past activity details are viewable without inviting registration', () => {
  const markup = renderActivityOverview(pastDemoActivities[0]);
  assert.match(markup, /This example activity has ended/);
  assert.ok(!markup.includes('data-register='));
  assert.match(markup, /About this activity/);
  assert.match(markup, /data-contact-organizer=/);
});

test('detail text is escaped and unsafe cover URLs cannot become image sources', () => {
  const activity = { ...demoActivities[0], title: '<script>bad()</script>', about: '<img src=x onerror=bad()>', coverImage: 'javascript:bad()' };
  const markup = renderActivityOverview(activity);
  assert.ok(!markup.includes('<script>'));
  assert.ok(!markup.includes('<img src=x'));
  assert.ok(!markup.includes('javascript:'));
  assert.match(markup, /&lt;script&gt;/);
});

function memoryStorage() {
  const records = new Map();
  return { getItem: key => records.get(key) ?? null, setItem: (key, value) => records.set(key, value) };
}

test('demo contact messages persist per organizer without fabricated replies', () => {
  const storage = memoryStorage();
  const message = saveOrganizerMessage('lotus-movement', '  Are seated options available?  ', storage);
  assert.equal(message.text, 'Are seated options available?');
  assert.deepEqual(getOrganizerMessages('lotus-movement', storage), [message]);
  assert.deepEqual(getOrganizerMessages('green-path', storage), []);
  assert.equal(JSON.parse(storage.getItem(ORGANIZER_MESSAGES_KEY)).length, 1);
  assert.throws(() => saveOrganizerMessage('missing', 'Hello', storage), /not found/);
  assert.throws(() => saveOrganizerMessage('lotus-movement', ' ', storage), /Write a message/);
});

test('failed or corrupted storage does not overwrite previous contact messages', () => {
  const storage = memoryStorage();
  saveOrganizerMessage('shared-table', 'Which ingredients are included?', storage);
  const before = storage.getItem(ORGANIZER_MESSAGES_KEY);
  storage.setItem = () => { throw new Error('Quota exceeded'); };
  assert.throws(() => saveOrganizerMessage('shared-table', 'Keep this draft', storage), /draft is still here/);
  assert.equal(storage.getItem(ORGANIZER_MESSAGES_KEY), before);
  const broken = { getItem: () => '{bad', setItem: () => assert.fail('Corrupt saved data must not be overwritten') };
  assert.throws(() => saveOrganizerMessage('shared-table', 'My draft', broken), /could not be loaded/);
});
