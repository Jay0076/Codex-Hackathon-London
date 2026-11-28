import { readJourney } from '../health/journey.js';
import { profileStorage } from './profileSession.js';

export const QUEST_KEY = 'wellday-14-day-quest-v1';
export function getQuestCompleted(storage = profileStorage()) {
  let saved = [];
  try { saved = JSON.parse(storage.getItem(QUEST_KEY) || '{"completed":[]}').completed || []; } catch { /* Keep the quest usable when old storage is invalid. */ }
  // Health-check tasks require a timestamped four-field upload, including for older demo progress.
  const journey = readJourney(storage);
  return new Set([...(Array.isArray(saved) ? saved : []).filter(day => Number.isInteger(day) && day >= 0 && day < 14 && ![0, 6, 13].includes(day)), ...journey.checkIns.filter(record => record.questDay !== null).map(record => record.questDay), ...journey.activities.filter(record => record.source === 'quest' && /^quest-(?:[1-5]|[7-9]|1[0-2])$/.test(record.id)).map(record => Number(record.id.slice(6)))]);
}
export function currentQuestDay(completed = getQuestCompleted()) {
  return Array.from({ length: 14 }, (_, day) => day).find(day => !completed.has(day)) ?? null;
}
