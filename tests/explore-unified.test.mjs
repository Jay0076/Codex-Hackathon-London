import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { combineExploreActivities, normalizeCatalogueActivity, getExploreActivities, loadActivityCatalogue, getCatalogueState } from '../src/data/activityCatalogue.js';
import { getVisibleActivities } from '../src/data/activitySelector.js';
import { activityStartDate, activitiesOnDate, shiftCalendarMonth } from '../src/data/activitySchedule.js';
import { activityDate, activityTime, activityPrice } from '../src/components/activityPresentation.js';
import { renderActivityOverview } from '../src/components/activityDetails.js';
import { renderActivityCalendar } from '../src/components/activityCalendar.js';
import { renderExplorePage } from '../src/pages/explorePage.js';
import { renderMemberPage } from '../src/pages/communityPage.js';
import { toggleRegistration } from '../src/data/communityStore.js';

const raw = JSON.parse(await readFile(new URL('../data/activities.json', import.meta.url), 'utf8'));
const pool = combineExploreActivities(raw);
const state = (overrides = {}) => ({ view: 'list', category: 'All', sort: 'forYou', selectedDate: '2026-12-08', calendarMonth: '2026-12', filters: { date: 'any', price: 'any', intensity: 'any', setting: 'any', language: 'any', area: 'all', source: 'all' }, ...overrides });
const memory = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) } });

test('one pool retains all Bangkok catalogue IDs plus the twenty example activities', async () => {
  const catalogue = raw.filter(activity => activity.city === 'Bangkok');
  assert.equal(pool.length, catalogue.length + 20);
  assert.equal(new Set(pool.map(activity => activity.id)).size, pool.length);
  for (const original of catalogue) {
    const activity = pool.find(item => item.id === original.id);
    assert.ok(activity);
    assert.equal(activity.isDemo, false);
    assert.equal(activity.organizerId, null, 'Provider listings never inherit fictional organizers');
    assert.equal(activity.priceTHB, original.priceTHB);
  }
  for (const activity of pool) assert.ok((await stat(new URL(`../${activity.coverImage.slice(1)}`, import.meta.url))).size > 0);
});

test('calendar days and flexible-date results partition the same filtered pool as List', () => {
  const selected = state(); selected.filters.source = 'catalogue';
  const listed = getVisibleActivities(null, selected, pool);
  const dated = listed.filter(activity => activityStartDate(activity));
  const flexible = listed.filter(activity => !activityStartDate(activity));
  assert.equal(dated.length + flexible.length, listed.length);
  for (const activity of dated) assert.ok(activitiesOnDate(listed, activityStartDate(activity)).some(item => item.id === activity.id));
  const calendar = renderActivityCalendar(listed, selected);
  for (const activity of flexible) assert.ok(calendar.includes(`#/activity/${encodeURIComponent(activity.id)}`));
  assert.ok(flexible.length > 0);
  assert.match(calendar, /Flexible dates &amp; appointments|Flexible dates & appointments/);
});

test('appointment dates, prices and provider details stay unknown rather than becoming demo facts', () => {
  const appointment = pool.find(activity => activity.byAppointment && activity.priceTHB == null);
  assert.ok(appointment);
  assert.equal(activityStartDate(appointment), null);
  assert.equal(activityDate(appointment), 'By appointment');
  assert.match(activityTime(appointment), /Arrange a time/);
  assert.equal(activityPrice(appointment), 'Price not listed');
  const detail = renderActivityOverview(appointment);
  assert.ok(!detail.includes('Fictional example'));
  assert.ok(!detail.includes('data-register='));
  assert.ok(!detail.includes('#/organizer/'));
  assert.match(detail, /Open provider listing/);
});

test('shared price and date filters do not treat missing prices as free or undated appointments as scheduled', () => {
  const free = state(); free.filters.price = 'free';
  assert.ok(getVisibleActivities(null, free, pool).every(activity => activity.pricingMode === 'free'));
  const unknown = state(); unknown.filters.price = 'unknown';
  assert.ok(getVisibleActivities(null, unknown, pool).every(activity => activity.priceTHB == null && activity.pricingMode !== 'free'));
  const upcoming = state(); upcoming.filters.date = 'week';
  assert.ok(getVisibleActivities(null, upcoming, pool, new Date('2026-11-28T00:00:00Z')).every(activity => activityStartDate(activity)));
  assert.equal(shiftCalendarMonth('2026-12', 1), '2027-01');
  assert.equal(shiftCalendarMonth('2027-01', -1), '2026-12');
});

test('normalization rejects invalid dates and unsafe provider links without inventing data', () => {
  const original = raw.find(activity => activity.city === 'Bangkok');
  assert.throws(() => normalizeCatalogueActivity({ ...original, startDate: '2026-02-30' }), /dates/);
  const activity = normalizeCatalogueActivity({ ...original, websiteUrl: 'javascript:bad()', posterSource: null, startTime: null, priceTHB: null, pricingMode: 'unknown' });
  assert.equal(activity.sourceUrl, null);
  assert.equal(activityTime(activity), 'Time not listed');
  assert.equal(activityPrice(activity), 'Price not listed');
});

test('loading the shared catalogue resolves source detail routes and renders only one Explore module', async () => {
  await loadActivityCatalogue({ force: true, fetchImpl: async () => ({ ok: true, json: async () => raw }) });
  assert.equal(getExploreActivities().length, pool.length);
  const listed = renderExplorePage({ preferences: null, user: null, state: state() });
  const calendar = renderExplorePage({ preferences: null, user: null, state: state({ view: 'calendar' }) });
  for (const markup of [listed, calendar]) {
    assert.equal((markup.match(/<h2>Explore activities/g) ?? []).length, 1);
    assert.ok(!markup.includes('<bangkok-calendar'));
    assert.ok(!markup.includes('Activity list'));
    assert.match(markup, /data-category-select/);
    assert.ok(markup.includes(`data-activity-count>${pool.length}`));
  }
  assert.match(listed, /data-list-view/);
  assert.match(calendar, /data-calendar-view/);
});

test('registered flexible-date listings show Flexible rather than a fabricated January 1970 date', () => {
  const flexible = pool.find(activity => !activityStartDate(activity) && activity.canRegister);
  toggleRegistration(flexible.id);
  const profile = renderMemberPage('you');
  assert.match(profile, /Flexible/);
  assert.ok(!profile.includes('1970'));
  toggleRegistration(flexible.id);
});

test('a failed catalogue refresh keeps previous results and can be retried', async () => {
  const before = getExploreActivities();
  await loadActivityCatalogue({ force: true, fetchImpl: () => { throw new Error('Offline'); } });
  assert.equal(getCatalogueState().status, 'error');
  assert.equal(getExploreActivities(), before);
  await loadActivityCatalogue({ force: true, fetchImpl: async () => ({ ok: true, json: async () => raw }) });
  assert.equal(getCatalogueState().status, 'ready');
  assert.equal(getExploreActivities().length, pool.length);
});
