export const categories = ['Movement', 'Mindfulness', 'Food', 'Wellness'];
export const interestTags = ['movement', 'mindfulness', 'relaxation', 'mobility', 'healthy eating', 'community', 'beginner-friendly', 'wellbeing', 'health-check', 'physiotherapy-consultation', 'outdoor-leisure'];

export class InputError extends Error {
  constructor(message, field = '') { super(message); this.name = 'InputError'; this.field = field; this.status = 400; this.code = 'INVALID_INPUT'; }
}

function text(value, max, field, optional = false) {
  if (optional && (value === undefined || value === null)) return '';
  if (typeof value !== 'string' || value.length > max) throw new InputError(`Check ${field}.`, field);
  return value.trim();
}
function choice(value, allowed, field) {
  if (!allowed.includes(value)) throw new InputError(`Choose a valid ${field}.`, field);
  return value;
}
function number(value, min, max, field, optional = false) {
  if (optional && (value === null || value === undefined || value === '')) return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new InputError(`${field} must be between ${min} and ${max}.`, field);
  return value;
}

/** Whitelist fields; missing metrics stay null rather than becoming zero. */
export function validateRequest(body) {
  if (body?.consent?.aiProcessing !== true) throw new InputError('Please consent before sending demo data to OpenAI.', 'consent');
  const p = body.profile;
  if (p?.isDemo !== true || p.schemaVersion !== '1.0') throw new InputError('This prototype accepts fictional demo profiles only.');
  const source = choice(p.source, ['whoop_demo', 'apple_demo', 'manual'], 'source');
  if (!Array.isArray(p.daily) || p.daily.length < 1 || p.daily.length > 30) throw new InputError('Supply 1 to 30 days of demo data.');
  const dates = new Set();
  const daily = p.daily.map(d => {
    if (!d || typeof d.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !Number.isFinite(Date.parse(d.date)) || new Date(d.date).toISOString().slice(0, 10) !== d.date || dates.has(d.date)) throw new InputError('Use valid, unique dates for daily data.');
    dates.add(d.date);
    return { date: d.date,
      sleepMinutes: number(d.sleepMinutes, 0, 1440, 'Sleep minutes', true),
      restingHeartRateBpm: number(d.restingHeartRateBpm, 20, 250, 'Resting heart rate', true),
      steps: number(d.steps, 0, 100000, 'Steps', true),
      recoveryPercent: number(d.recoveryPercent, 0, 100, 'Recovery', true) };
  }).sort((a, b) => a.date.localeCompare(b.date));
  if (!daily.some(d => [d.sleepMinutes, d.restingHeartRateBpm, d.steps, d.recoveryPercent].some(v => v !== null))) throw new InputError('Add at least one demo metric.');
  if (!Array.isArray(body.answers ?? []) || (body.answers ?? []).length > 6) throw new InputError('Use at most six follow-up answers.');
  const answers = (body.answers ?? []).map(a => ({ question: text(a?.question, 300, 'question'), answer: text(a?.answer, 600, 'answer') }));
  if (!Array.isArray(body.history ?? []) || (body.history ?? []).length > 8) throw new InputError('Use at most eight recent conversation messages.');
  const history = (body.history ?? []).map(m => ({ role: choice(m?.role, ['user', 'assistant'], 'message role'), content: text(m?.content, 4000, 'conversation message') })).filter(m => m.content);
  return {
    profile: { schemaVersion: '1.0', isDemo: true, source, daily,
      checkIn: { energy: choice(p.checkIn?.energy, ['low', 'okay', 'high'], 'energy'), stress: choice(p.checkIn?.stress, ['low', 'moderate', 'high'], 'stress'), notes: text(p.checkIn?.notes, 1200, 'notes', true) },
      preferences: { city: choice(p.preferences?.city, ['Bangkok', 'Phuket', 'Chiang Mai', 'Anywhere in Thailand'], 'city'), budgetTHB: number(p.preferences?.budgetTHB, 0, 100000, 'Budget') } },
    consent: { aiProcessing: true }, answers, history,
    message: text(body.message, 1200, 'message', true),
  };
}

const average = values => values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length * 10) / 10 : null;
export function summarizeProfile(profile) {
  const daily = [...profile.daily].sort((a, b) => a.date.localeCompare(b.date));
  const finalDate = Date.parse(daily.at(-1).date);
  const recent = daily.filter(d => finalDate - Date.parse(d.date) < 7 * 86400000);
  const early = daily.filter(d => Date.parse(d.date) - Date.parse(daily[0].date) < 14 * 86400000 && finalDate - Date.parse(d.date) >= 7 * 86400000);
  const mean = (rows, key) => average(rows.map(d => d[key]).filter(v => v !== null && v !== undefined));
  const summaries = [
    ['sleep', 'Sleep', 'sleepMinutes', 'min / night'],
    ['rhr', 'Resting heart rate', 'restingHeartRateBpm', 'bpm'],
    ['steps', 'Daily steps', 'steps', 'steps / day'],
    ['recovery', 'WHOOP recovery score', 'recoveryPercent', '%'],
  ].map(([id, label, key, unit]) => {
    const value = mean(recent, key), baseline = mean(early, key);
    return { id, label, key, unit, value, baseline, delta: value !== null && baseline !== null ? Math.round((value - baseline) * 10) / 10 : null, samples: recent.filter(d => d[key] !== null && d[key] !== undefined).length };
  });
  return { startDate: daily[0].date, endDate: daily.at(-1).date, recordedDays: daily.length, recentDays: recent.length, metrics: summaries, checkIn: profile.checkIn };
}

// Conservative demo keyword guard, not a validated triage system. False positives are possible.
export function hasUrgentLanguage(request) {
  const value = [request.profile.checkIn.notes, request.message ?? '', ...request.answers.map(a => a.answer), ...(request.history ?? []).filter(m => m.role === 'user').map(m => m.content)].join(' ').normalize('NFKC').toLowerCase();
  return /\bchest\s+pain\b|\b(can'?t|cannot|unable to)\s+breathe\b|\bshort(ness)? of breath at rest\b|\bface droop\b|\bslurred speech\b|\bsudden weakness\b|เจ็บหน้าอก|หายใจไม่ออก|胸痛|胸口痛|呼吸困难|呼吸困難/.test(value);
}

export function makeRecommendationContext(profile, analysis) {
  if (analysis.careGuidance.level === 'urgent') return null;
  return {
    schemaVersion: '1.0', isDemo: true, country: 'Thailand',
    city: profile.preferences.city, budgetTHB: profile.preferences.budgetTHB,
    categories: analysis.activityPreferences.categories,
    interestTags: analysis.activityPreferences.interestTags,
    preferredIntensity: analysis.activityPreferences.preferredIntensity,
    avoid: analysis.activityPreferences.avoid,
    requiresProfessionalClearance: analysis.activityPreferences.requiresProfessionalClearance,
    careLevel: analysis.careGuidance.level,
    explanation: analysis.activityPreferences.explanation,
  };
}

