import { ACTIVITY_CATEGORIES } from '../data/activityCategories.js';
import { profileStorage } from '../data/profileSession.js';

export const JOURNEY_KEY = 'wellday-health-journey-v1';
export const PROFILE_KEY = 'wellday-demo-health-profile';
export const genders = [['female', 'Female'], ['male', 'Male'], ['nonbinary', 'Non-binary'], ['prefer-not-to-say', 'Prefer not to say']];
const kinds = ['onboarding', 'health_check', 'profile_update', 'legacy'];
const categories = [...ACTIVITY_CATEGORIES, 'Movement', 'Mindfulness', 'Food', 'Wellness'];
const initial = () => ({ version: 1, checkIns: [], activities: [] });
const round = value => Math.round(value * 10) / 10;

function numeric(value, min, max, label, integer = false) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) throw new Error(`Check ${label}.`);
  return value;
}
function shortText(value, max, label) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error(`Check ${label}.`);
  return value.trim();
}
function timestamp(value, label) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString() !== value) throw new Error(`Check ${label}.`);
  return value;
}
export function validateMeasurements(values) {
  const age = numeric(values.age, 1, 120, 'age', true);
  if (!genders.some(([value]) => value === values.gender)) throw new Error('Choose a gender option.');
  return { age, gender: values.gender, heightCm: numeric(values.heightCm, 50, 260, 'height in cm'), weightKg: numeric(values.weightKg, 10, 350, 'weight in kg') };
}
export function bmi(record) {
  return record.age >= 18 ? round(record.weightKg / (record.heightCm / 100) ** 2) : null;
}
function normalizeCheckIn(record) {
  const uploadedAt = timestamp(record.uploadedAt, 'upload time');
  const measuredAt = timestamp(record.measuredAt, 'measurement time');
  if (Date.parse(measuredAt) > Date.parse(uploadedAt)) throw new Error('Measurement time cannot be after upload time.');
  if (!kinds.includes(record.kind)) throw new Error('Check the health-check source.');
  const questDay = record.questDay ?? null;
  if (questDay !== null && ![0, 6, 13].includes(questDay)) throw new Error('Check the quest checkpoint.');
  if (record.healthHistory != null && (typeof record.healthHistory !== 'string' || record.healthHistory.length > 600)) throw new Error('Check health history.');
  return { id: shortText(record.id, 100, 'record ID'), ...validateMeasurements(record), uploadedAt, measuredAt, kind: record.kind, questDay, ...(record.healthHistory != null ? { healthHistory: record.healthHistory.trim() } : {}) };
}
function normalizeActivity(record) {
  if (record.participation !== 'self_reported' || !categories.includes(record.category)) throw new Error('Check the self-reported activity.');
  const occurredOn = record.occurredOn;
  const uploadedAt = timestamp(record.uploadedAt, 'activity upload time');
  if (typeof occurredOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(occurredOn) || !Number.isFinite(Date.parse(occurredOn)) || new Date(occurredOn).toISOString().slice(0, 10) !== occurredOn || occurredOn > uploadedAt.slice(0, 10)) throw new Error('Choose a valid activity date, today or earlier.');
  return { id: shortText(record.id, 100, 'activity ID'), title: shortText(record.title, 90, 'activity name'), category: record.category, occurredOn, uploadedAt, participation: 'self_reported', source: record.source === 'quest' ? 'quest' : 'activity' };
}
function normalizeJourney(value) {
  if (value?.version !== 1 || !Array.isArray(value.checkIns) || !Array.isArray(value.activities)) throw new Error('Saved timeline could not be read.');
  const checkIns = value.checkIns.map(normalizeCheckIn).sort((a, b) => a.measuredAt.localeCompare(b.measuredAt) || a.uploadedAt.localeCompare(b.uploadedAt));
  const activities = value.activities.map(normalizeActivity).sort((a, b) => a.occurredOn.localeCompare(b.occurredOn) || a.uploadedAt.localeCompare(b.uploadedAt));
  if (new Set(checkIns.map(record => record.id)).size !== checkIns.length || new Set(activities.map(record => record.id)).size !== activities.length) throw new Error('The timeline contains duplicate record IDs.');
  return { version: 1, checkIns, activities };
}
export function readJourney(storage = profileStorage()) {
  try {
    const raw = storage.getItem(JOURNEY_KEY);
    return { ...(raw ? normalizeJourney(JSON.parse(raw)) : initial()), error: '' };
  } catch { return { ...initial(), error: 'Your saved timeline could not be read. It has been kept unchanged; new records cannot be saved until browser storage is available.' }; }
}
function saveChange(change, storage) {
  const { error, ...journey } = readJourney(storage);
  if (error) throw new Error(error);
  change(journey);
  const normalized = normalizeJourney(journey);
  try { storage.setItem(JOURNEY_KEY, JSON.stringify(normalized)); }
  catch { throw new Error('Could not save this record on this device. Your previous timeline is unchanged.'); }
  return normalized;
}
export function saveCheckIn(values, { kind = 'health_check', questDay = null, now = new Date(), storage = profileStorage() } = {}) {
  const uploadedAt = now.toISOString();
  const record = normalizeCheckIn({ ...values, id: crypto.randomUUID(), kind, questDay, uploadedAt, measuredAt: values.measuredAt || uploadedAt });
  saveChange(journey => journey.checkIns.push(record), storage);
  return record;
}
export function saveParticipation(values, { now = new Date(), storage = profileStorage(), id = crypto.randomUUID() } = {}) {
  const record = normalizeActivity({ ...values, id, uploadedAt: now.toISOString(), participation: 'self_reported' });
  saveChange(journey => {
    if (journey.activities.some(item => item.id === id)) throw new Error('This activity has already been recorded.');
    journey.activities.push(record);
  }, storage);
  return record;
}
export function migrateLegacyProfile(storage = profileStorage()) {
  const journey = readJourney(storage);
  if (journey.error || journey.checkIns.length) return;
  try {
    const legacy = JSON.parse(storage.getItem(PROFILE_KEY) || 'null');
    if (!legacy?.updatedAt) return;
    const record = normalizeCheckIn({ ...legacy, id: 'legacy-profile', kind: 'legacy', questDay: null, measuredAt: legacy.updatedAt, uploadedAt: legacy.updatedAt });
    saveChange(next => next.checkIns.push(record), storage);
  } catch { /* An unknown legacy date is not a new measurement or a fabricated baseline. */ }
}
export function latestHealthProfile(storage = profileStorage()) {
  const latest = readJourney(storage).checkIns.at(-1);
  let legacy;
  try { legacy = JSON.parse(storage.getItem(PROFILE_KEY) || 'null'); } catch { legacy = null; }
  return latest ? { ...legacy, ...latest, savedLocally: true, updatedAt: latest.uploadedAt } : legacy;
}
export function summarizeJourney(journey) {
  const normalized = normalizeJourney({ version: 1, checkIns: journey.checkIns, activities: journey.activities });
  const first = normalized.checkIns[0], latest = normalized.checkIns.at(-1), previous = normalized.checkIns.at(-2);
  const compare = baseline => baseline && latest ? { from: baseline.measuredAt, to: latest.measuredAt, weightKg: round(latest.weightKg - baseline.weightKg), weightPercent: round((latest.weightKg - baseline.weightKg) / baseline.weightKg * 100), bmi: bmi(baseline) !== null && bmi(latest) !== null ? round(bmi(latest) - bmi(baseline)) : null, heightChanged: latest.heightCm !== baseline.heightCm, elapsedDays: round((Date.parse(latest.measuredAt) - Date.parse(baseline.measuredAt)) / 86400000) } : null;
  const intervals = normalized.checkIns.slice(1).map((record, index) => ({ fromRecordId: normalized.checkIns[index].id, toRecordId: record.id, selfReportedActivityIds: normalized.activities.filter(activity => activity.occurredOn > normalized.checkIns[index].measuredAt.slice(0, 10) && activity.occurredOn < record.measuredAt.slice(0, 10)).map(activity => activity.id) }));
  return { checkInCount: normalized.checkIns.length, first: first || null, latest: latest || null, fromFirst: compare(normalized.checkIns.length > 1 ? first : null), fromPrevious: compare(previous), selfReportedActivities: normalized.activities, intervals, activityTimingNote: 'Activity dates have day precision only. Same-day activities are not assigned a before/after order. Participation is self-reported, not verified attendance; temporal association does not establish causation.' };
}
export function journeyContext(journey = readJourney()) {
  if (journey.error) throw new Error(journey.error);
  const checkIns = journey.checkIns.length > 24 ? [journey.checkIns[0], ...journey.checkIns.slice(-23)] : journey.checkIns;
  return { schemaVersion: '1.0', isDemo: true, checkIns, activities: journey.activities.slice(-24) };
}
export function validateJourneyContext(value) {
  if (value?.schemaVersion !== '1.0' || value.isDemo !== true || !Array.isArray(value.checkIns) || !Array.isArray(value.activities) || value.checkIns.length > 24 || value.activities.length > 24) throw new Error('Supply a fictional timeline of up to 24 health checks and 24 self-reported activities.');
  const normalized = normalizeJourney({ version: 1, checkIns: value.checkIns, activities: value.activities });
  if (normalized.checkIns.some(record => Date.parse(record.uploadedAt) > Date.now() + 60000) || normalized.activities.some(record => Date.parse(record.uploadedAt) > Date.now() + 60000)) throw new Error('Upload timestamps cannot be in the future.');
  return { schemaVersion: '1.0', isDemo: true, checkIns: normalized.checkIns, activities: normalized.activities };
}
