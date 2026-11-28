import { profileStorage } from '../data/profileSession.js';

const KEY = 'picca-duo-health-checkpoints-v1';

export function getChallengeHealthCheckpoints(storage = profileStorage()) {
  try {
    const records = JSON.parse(storage.getItem(KEY) || '[]');
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

export function saveChallengeHealthCheckpoint({ day, weightKg, heightCm = null, note = '' }, storage = profileStorage()) {
  if (![7, 14].includes(day) || !Number.isFinite(weightKg) || weightKg < 10 || weightKg > 350) {
    throw new Error('Enter a valid weight for the Day 7 or Day 14 checkpoint.');
  }
  if (heightCm !== null && (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 260)) {
    throw new Error('Enter a valid height or leave it blank.');
  }
  const records = getChallengeHealthCheckpoints(storage).filter(record => record.day !== day);
  const record = { day, weightKg, heightCm, note: String(note).slice(0, 400), recordedAt: new Date().toISOString() };
  records.push(record);
  records.sort((a, b) => a.day - b.day);
  storage.setItem(KEY, JSON.stringify(records));
  return record;
}