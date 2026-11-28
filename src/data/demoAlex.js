import { storageForProfile, activateProfile, PREFERENCES_KEY } from './profileSession.js';
import { JOURNEY_KEY } from '../health/journey.js';
import { QUEST_KEY } from './questStore.js';
import { createCommunityState, COMMUNITY_STORAGE_KEY } from './communityStore.js';

const ALEX_ID = 'alex-demo';
const SEED_KEY = 'alex-seed-v1';

/** Fictional history only. Opening this profile never calls AI or grants consent. */
export function continueAsAlex(storage = globalThis.localStorage, now = new Date()) {
  const target = storageForProfile(ALEX_ID, storage);
  if (!target.getItem(SEED_KEY)) {
    const at = daysAgo => new Date(now.getTime() - daysAgo * 86400000).toISOString();
    const weights = [96, 95.8, 95.6, 95.7, 95.4];
    const checkIns = [29, 22, 15, 8, 1].map((daysAgo, index) => ({
      id: `alex-check-${index}`, age: 32, gender: 'prefer-not-to-say', heightCm: 172,
      weightKg: weights[index], measuredAt: at(daysAgo), uploadedAt: at(daysAgo),
      kind: index === 0 ? 'onboarding' : 'health_check', questDay: daysAgo === 8 ? 0 : daysAgo === 1 ? 6 : null,
      healthHistory: 'Fictional profile. Interested in gentle movement, mindful meals and meeting people in Bangkok.',
    }));
    const activities = [
      ['A gentle walk', 'Movement'], ['Water rhythm', 'Wellness'], ['Stretch & reset', 'Movement'],
      ['Mindful meal', 'Food'], ['Sleep wind-down', 'Mindfulness'], ['Week-one reflection', 'Mindfulness'],
    ].map(([title, category], index) => ({
      id: index === 5 ? 'alex-reflection' : `quest-${index + 1}`, title, category, occurredOn: at(7 - index).slice(0, 10),
      uploadedAt: at(7 - index), participation: 'self_reported', source: index === 5 ? 'activity' : 'quest',
    }));
    const community = createCommunityState();
    community.registrations['sample-movement-01'].push('you');
    community.registrations['sample-food-03'].push('you');
    community.posts.unshift({
      id: 'alex-demo-first-month', authorId: 'you', title: 'A month of small steps',
      body: 'A fictional first month: gentle walks, a few mindful meals and space to reflect. I am finding a pace that fits my week. What helped you get started?',
      category: 'Wellness', activityId: '', image: '', media: [], art: '',
      createdAt: at(2), likedBy: ['mali', 'sophie'], comments: [],
    });
    community.threads.mali = [{ id: 'alex-demo-hello', senderId: 'mali', text: 'A gentle walk and a café catch-up sounds lovely. See you in the community!', createdAt: at(1) }];
    const records = {
      [PREFERENCES_KEY]: { interests: ['Movement', 'Mindfulness', 'healthy eating', 'community'], goal: 'move', intensity: 'gentle' },
      [JOURNEY_KEY]: { version: 1, checkIns, activities },
      [QUEST_KEY]: { completed: [] },
      [COMMUNITY_STORAGE_KEY]: community,
    };
    // Fill missing records only, including after an interrupted first load.
    for (const [key, value] of Object.entries(records)) {
      if (target.getItem(key) === null) target.setItem(key, JSON.stringify(value));
    }
    target.setItem(SEED_KEY, '1');
  }
  const user = { id: ALEX_ID, displayName: 'Alex', mode: 'demo' };
  activateProfile(user, storage);
  return user;
}
