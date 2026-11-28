import test from 'node:test';
import assert from 'node:assert/strict';
import { continueAsAlex } from '../src/data/demoAlex.js';
import { USER_KEY, PREFERENCES_KEY, createLocalProfile, endProfileSession, profileStorage, readCurrentUser, activateProfile } from '../src/data/profileSession.js';
import { readJourney, saveCheckIn, saveParticipation, journeyContext, JOURNEY_KEY } from '../src/health/journey.js';
import { getCommunityState, getMember, toggleRegistration, sendMessage, publishPost } from '../src/data/communityStore.js';
import { getQuestCompleted } from '../src/data/questStore.js';
import { getChallengeState, toggleChallengeActivity } from '../src/data/challengeStore.js';
import { saveOrganizerMessage, getOrganizerMessages } from '../src/data/organizerMessages.js';
import { validateRequest } from '../src/health/model.js';
import { renderChallengePage } from '../src/pages/challengePage.js';

function setup() {
  const data = new Map();
  const db = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key) };
  globalThis.localStorage = db;
  return db;
}
const measurements = { age: 32, gender: 'prefer-not-to-say', heightCm: 172, weightKg: 95 };

test('Alex has coherent fictional history, ready for a consented real AI request', () => {
  const db = setup();
  continueAsAlex(db);
  const journey = readJourney();
  assert.equal(journey.error, '');
  assert.equal(journey.checkIns.length, 5);
  assert.equal(journey.activities.length, 6);
  assert.equal(getQuestCompleted().size, 7);
  assert.ok(profileStorage().getItem(PREFERENCES_KEY));
  const request = validateRequest({ journey: journeyContext(), consent: { aiProcessing: true } });
  assert.equal(request.journey.checkIns.length, 5);
  assert.equal(request.journey.activities.length, 6);
  assert.throws(() => validateRequest({ journey: journeyContext(), consent: { aiProcessing: false } }), /consent/);
  assert.equal(getMember('you').name, 'Alex');
});

test('a new local profile has no Alex history, registrations, messages, posts or progress', () => {
  const db = setup();
  continueAsAlex(db);
  toggleChallengeActivity('sample-movement-01');
  saveOrganizerMessage('lotus-movement', 'Alex’s private demo note.');
  createLocalProfile('Jamie', db);
  assert.deepEqual(readJourney().checkIns, []);
  assert.deepEqual(readJourney().activities, []);
  assert.equal(profileStorage().getItem(PREFERENCES_KEY), null);
  assert.equal(getQuestCompleted().size, 0);
  assert.equal(getChallengeState().activityIds.length, 0);
  const community = getCommunityState();
  assert.ok(community.posts.length > 0, 'Public community content remains available');
  assert.ok(community.posts.every(post => post.authorId !== 'you'));
  assert.ok(Object.values(community.registrations).every(ids => !ids.includes('you')));
  assert.deepEqual(community.threads, {});
  assert.deepEqual(getOrganizerMessages('lotus-movement'), []);
  assert.match(renderChallengePage(), /0 \/ 14 complete/);
  assert.match(renderChallengePage(), /0 XP/);
});

test('returning to Alex preserves edits without seeding again or borrowing the new profile', () => {
  const db = setup();
  continueAsAlex(db);
  saveCheckIn(measurements);
  toggleRegistration('sample-online-04');
  const alexHistory = JSON.stringify(readJourney());
  const alexRegistrations = structuredClone(getCommunityState().registrations);
  endProfileSession(db);
  createLocalProfile('Jamie', db);
  saveParticipation({ title: 'Jamie’s own walk', category: 'Movement', occurredOn: new Date().toISOString().slice(0, 10) });
  sendMessage('sophie', 'Jamie’s own message.');
  publishPost({ title: 'Jamie’s own post', body: 'A new start.', category: 'Wellness' });
  const jamie = readCurrentUser(db);
  continueAsAlex(db);
  assert.equal(JSON.stringify(readJourney()), alexHistory);
  assert.deepEqual(getCommunityState().registrations, alexRegistrations);
  assert.equal(getCommunityState().threads.sophie, undefined);
  assert.ok(!getCommunityState().posts.some(post => post.title === 'Jamie’s own post'));
  activateProfile(jamie, db);
  assert.equal(readJourney().checkIns.length, 0);
  assert.equal(readJourney().activities[0].title, 'Jamie’s own walk');
  assert.equal(getCommunityState().threads.sophie[0].text, 'Jamie’s own message.');
});

test('the display name Alex does not turn a newly created profile into the sample account', () => {
  const db = setup();
  const first = createLocalProfile('Alex', db);
  const second = createLocalProfile('Alex', db);
  assert.notEqual(first.id, second.id);
  assert.equal(second.mode, 'fresh');
  assert.equal(readJourney().checkIns.length, 0);
});

test('existing unscoped profiles remain intact and do not leak to fresh profiles or guests', () => {
  const db = setup();
  db.setItem(USER_KEY, JSON.stringify({ displayName: 'Existing member', mode: 'demo' }));
  saveCheckIn(measurements);
  const original = db.getItem(JOURNEY_KEY);
  assert.ok(original);
  createLocalProfile('New member', db);
  assert.equal(readJourney().checkIns.length, 0);
  endProfileSession(db);
  assert.equal(readJourney().checkIns.length, 0);
  assert.equal(db.getItem(JOURNEY_KEY), original);
});

test('a failed Alex seed keeps the current profile active and can be retried safely', () => {
  const db = setup();
  const user = createLocalProfile('Jamie', db);
  const save = db.setItem;
  let writes = 0;
  db.setItem = (key, value) => { if (++writes === 2) throw new Error('quota'); return save(key, value); };
  assert.throws(() => continueAsAlex(db), /quota/);
  assert.equal(readCurrentUser(db).id, user.id);
  db.setItem = save;
  continueAsAlex(db);
  assert.equal(readJourney().checkIns.length, 5);
  assert.equal(readJourney().activities.length, 6);
  assert.equal(getQuestCompleted().size, 7);
});
