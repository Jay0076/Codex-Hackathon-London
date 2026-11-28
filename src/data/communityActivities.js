import { demoActivities } from './demoActivities.js';

let activities = demoActivities;

/** Call with the event team's Activity records before rendering the app. IDs must stay stable. */
export function setCommunityActivities(records) {
  if (!Array.isArray(records) || records.some((item) => !item || typeof item.id !== 'string' || !item.id.trim() || typeof item.title !== 'string')) {
    throw new Error('Community activities need a stable string id and a title.');
  }
  if (new Set(records.map((item) => item.id)).size !== records.length) throw new Error('Activity IDs must be unique.');
  activities = records;
}

export const getCommunityActivities = () => activities;
