import { ACTIVITY_CATEGORIES } from '../data/activityCategories.js';
import { bmi, genders, summarizeJourney } from './journey.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dateTime = value => new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const dateLabel = value => new Date(value.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const genderLabel = value => genders.find(([id]) => id === value)?.[1] || value;
const signed = value => `${value > 0 ? '+' : ''}${value}`;
export function localDateTime(now = new Date()) {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function renderCheckInForm({ draft, error = '', questDay = null, disabled = false }) {
  return `<section class="wh-panel wh-journey-collect"><span class="wh-label">${questDay !== null ? `DAY ${questDay + 1} · HEALTH CHECK` : 'YOUR HEALTH CHECK'}</span><h2>Check in with your starting point.</h2><p>Four details, every check. Confirm your age, gender and height, then enter a fresh weight measurement.</p>
    <form data-journey-check-form>
      <div class="wh-journey-fields">
        <label for="journey-age">Age<input id="journey-age" name="age" type="number" min="1" max="120" step="1" inputmode="numeric" value="${esc(draft.age)}" required></label>
        <label for="journey-gender">Gender<select id="journey-gender" name="gender" required><option value="">Choose one</option>${genders.map(([value, label]) => `<option value="${value}" ${draft.gender === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        <label for="journey-height">Height (cm)<input id="journey-height" name="heightCm" type="number" min="50" max="260" step="0.1" inputmode="decimal" value="${esc(draft.heightCm)}" required></label>
        <label for="journey-weight">Weight (kg)<input id="journey-weight" name="weightKg" type="number" min="10" max="350" step="0.1" inputmode="decimal" value="${esc(draft.weightKg)}" placeholder="Enter a new measurement" required></label>
      </div>
      <label for="journey-measured">When were these measured?<input id="journey-measured" name="measuredAt" type="datetime-local" value="${esc(draft.measuredAt)}" max="${localDateTime()}" required></label>
      <p class="wh-caption">Your upload time is recorded automatically when you save. Each check adds a new record; earlier checks stay in your timeline.</p>
      <label class="wh-consent"><input name="localConsent" type="checkbox" ${draft.localConsent ? 'checked' : ''} required><span>These are fictional demo details. Save them on this device.</span></label>
      <p class="wh-error" data-check-error role="alert" ${error ? '' : 'hidden'}>${esc(error)}</p>
      <button class="wh-button" type="submit" ${disabled ? 'disabled' : ''}>Save health check</button>
    </form></section>`;
}

function weightChart(records) {
  if (records.length < 2) return '<p class="wh-journey-empty">Your first check sets a starting point. Add another health check to compare measurements.</p>';
  const times = records.map(record => Date.parse(record.measuredAt));
  const values = records.map(record => record.weightKg);
  const min = Math.min(...values), max = Math.max(...values), spread = max - min || 1;
  const points = records.map((record, index) => [26 + (times[index] - times[0]) / (times.at(-1) - times[0] || 1) * 668, 130 - (record.weightKg - min) / spread * 95]);
  return `<div class="wh-weight-chart"><svg viewBox="0 0 720 160" role="img" aria-label="Recorded weight over time, from ${values[0]} to ${values.at(-1)} kilograms. Each point is one health check."><path d="M26 35H694M26 130H694" class="wh-chart-grid" fill="none" stroke="currentColor"/><polyline points="${points.map(point => point.join(',')).join(' ')}" class="wh-chart-line" fill="none"/>${points.map(([x, y], index) => `<circle cx="${x}" cy="${y}" r="4" class="wh-chart-point"><title>${esc(dateTime(records[index].measuredAt))}: ${values[index]} kg</title></circle>`).join('')}</svg><div><span>${esc(dateLabel(records[0].measuredAt))}</span><span>${min}–${max} kg</span><span>${esc(dateLabel(records.at(-1).measuredAt))}</span></div></div><p class="wh-caption">Points show recorded measurements, with actual time gaps. Changes can have many explanations; this chart does not assess body fat or health.</p>`;
}
function timeline(journey) {
  const groups = new Map();
  const add = (date, html) => groups.set(date, [...(groups.get(date) || []), html]);
  for (const record of [...journey.checkIns].reverse()) add(record.measuredAt.slice(0, 10), `<article class="wh-timeline-item"><span class="wh-mini-badge">${record.kind === 'legacy' ? 'Earlier profile' : record.kind === 'onboarding' ? 'Starting profile' : 'Health check'}</span><h3>${record.weightKg} kg <span>· ${record.heightCm} cm</span></h3><p>Age ${record.age} · ${esc(genderLabel(record.gender))}${bmi(record) !== null ? ` · BMI ${bmi(record)}` : ' · Adult BMI not applied'}</p><small>Measured ${esc(dateTime(record.measuredAt))}<br>Uploaded ${esc(dateTime(record.uploadedAt))}</small></article>`);
  for (const record of [...journey.activities].reverse()) add(record.occurredOn, `<article class="wh-timeline-item wh-timeline-activity"><span class="wh-mini-badge">${record.source === 'quest' ? 'Quest task · self-reported' : 'Activity · self-reported'}</span><h3>${esc(record.title)}</h3><p>${esc(record.category)} · Reported as completed</p><small>Activity date ${esc(dateLabel(record.occurredOn))}<br>Recorded ${esc(dateTime(record.uploadedAt))}</small></article>`);
  return [...groups].sort(([a], [b]) => b.localeCompare(a)).map(([date, entries]) => `<section class="wh-timeline-day"><h3>${esc(dateLabel(date))}</h3><div>${entries.join('')}</div></section>`).join('') || '<p class="wh-journey-empty">Your saved health checks and self-reported activities will appear here.</p>';
}

const dataIcon = name => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{
  measurements: '<path d="M4 4v16h16M8 14l4-5 4 3 4-7"/>',
  review: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  activities: '<path d="M5 6h14M5 12h14M5 18h9"/><circle cx="3" cy="6" r=".5"/><circle cx="3" cy="12" r=".5"/><circle cx="3" cy="18" r=".5"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
}[name]}</svg>`;
const dataHeading = (title, copy, action = '') => `<header class="wh-data-heading"><div><h1>${title}</h1><p>${copy}</p></div>${action}</header>`;
const addCheckLink = '<a class="wh-data-action" href="#/health/collect">' + dataIcon('plus') + 'New health check</a>';

function activityForm(error) {
  return `<form class="wh-activity-editor" data-journey-activity-form><label for="journey-activity">Activity name<input id="journey-activity" name="title" maxlength="90" placeholder="e.g. A gentle community walk" required></label><label for="journey-category">Activity type<select id="journey-category" name="category">${ACTIVITY_CATEGORIES.map(value => `<option>${value}</option>`).join('')}</select></label><label for="journey-activity-date">Activity date<input id="journey-activity-date" name="occurredOn" type="date" max="${new Date().toISOString().slice(0, 10)}" value="${new Date().toISOString().slice(0, 10)}" required></label><label class="wh-consent"><input name="participated" type="checkbox" required><span>I confirm that I completed this activity in this fictional demo.</span></label><p class="wh-error" data-activity-error role="alert" ${error ? '' : 'hidden'}>${esc(error)}</p><div class="wh-activity-actions"><button class="wh-button" type="submit">Save activity</button><a class="wh-text-link" href="#/health/data/activities">Cancel</a></div></form>`;
}

export function renderJourneyView({ journey, legacyCheckpoints = [], section = '', addActivity = false, reportHTML, consentHTML, busy, notice = '', activityError = '', registrations = [] }) {
  const summary = summarizeJourney(journey), latest = summary.latest;
  const notices = `${journey.error ? `<p class="wh-error" role="alert">${esc(journey.error)}</p>` : ''}${notice ? `<p class="wh-data-notice" role="status">${esc(notice)}</p>` : ''}`;

  if (section === 'records') {
    const legacyHTML = legacyCheckpoints.length ? `<details class="wh-review-scope"><summary>Earlier challenge measurements · ${legacyCheckpoints.length}</summary><p>Saved by the earlier challenge form. Missing age or gender is unknown; these entries are kept separate from AI review and do not complete a new health check.</p><ul>${legacyCheckpoints.filter(record => record && typeof record === 'object').map(record => `<li>Day ${esc(record.day)} · ${esc(record.weightKg)} kg${record.heightCm == null ? '' : ` · ${esc(record.heightCm)} cm`} · Recorded ${esc(record.recordedAt)}${record.note ? `<p>${esc(record.note)}</p>` : ''}</li>`).join('')}</ul></details>` : '';
    return `<div class="wh-data-detail wh-data-measurements">${dataHeading('Measurements & trends.', 'Your health checks, in one place.', addCheckLink)}${notices}${latest ? `<dl class="wh-data-facts"><div><dt>Latest weight</dt><dd>${latest.weightKg}<small> kg</small></dd></div><div><dt>Since first check</dt><dd>${summary.fromFirst ? `${signed(summary.fromFirst.weightKg)}<small> kg</small>` : 'Starting point'}</dd></div><div><dt>Adult BMI</dt><dd>${bmi(latest) ?? 'Not applied'}</dd></div></dl><section class="wh-data-trend"><h2>Weight over time</h2>${weightChart(journey.checkIns)}${summary.fromFirst?.heightChanged ? '<p class="wh-caption">Height changed between records, which also changes calculated BMI.</p>' : ''}</section><section class="wh-data-records"><h2>Check-in history <span>${journey.checkIns.length}</span></h2><p class="wh-caption">Both measurement and upload times are kept. BMI is descriptive, not a diagnosis.</p>${timeline({ checkIns: journey.checkIns, activities: [] })}</section>` : '<p class="wh-data-empty">Your first health check will appear here.</p>'}${legacyHTML}</div>`;
  }

  if (section === 'review') {
    return `<div class="wh-data-detail wh-data-review">${dataHeading('AI progress review.', 'Your changes, context and next steps.', latest ? '' : addCheckLink)}${notices}${latest ? `<div class="wh-review-controls">${consentHTML}<button class="wh-button" type="button" data-run-analysis ${busy || journey.error ? 'disabled' : ''}>${busy ? 'Reviewing…' : 'Review my progress'}</button></div><div class="wh-review-result" data-insights aria-live="polite" aria-busy="${busy}">${reportHTML}</div><details class="wh-review-scope"><summary>What goes into this review?</summary><p>Your first and most recent health checks (up to 24), 24 recent self-reported activities, any optional wearable snapshot and your conversation. Your full timeline stays on this device.</p><p>AI provides supportive guidance, not a medical diagnosis. Being registered for an activity does not confirm attendance.</p></details>` : '<p class="wh-data-empty">Save your first health check to give your review a starting point.</p>'}</div>`;
  }

  if (section === 'activities') {
    if (addActivity) return `<div class="wh-data-detail">${dataHeading('Add an activity.', 'Record something you took part in. Attendance is self-reported.')}${activityForm(activityError)}</div>`;
    return `<div class="wh-data-detail wh-data-activities">${dataHeading('Activity history.', 'The things you have taken part in.', '<a class="wh-data-action" href="#/health/data/activities/add">' + dataIcon('plus') + 'Add activity</a>')}${notices}${journey.activities.length ? timeline({ checkIns: [], activities: journey.activities }) : '<p class="wh-data-empty">No activities recorded yet. Add one when you have taken part.</p>'}<p class="wh-caption">Participation is self-reported, not organizer-confirmed.</p>${registrations.length ? `<details class="wh-review-scope"><summary>Registered activities · attendance unknown</summary><ul>${registrations.map(activity => `<li><a href="#/activity/${encodeURIComponent(activity.id)}">${esc(activity.title)}</a></li>`).join('')}</ul><p>These registrations are not counted as completed activities in your review.</p></details>` : ''}</div>`;
  }

  const entries = [
    ['records', 'measurements', 'Measurements & trends', 'Weight, BMI and your check-ins'],
    ['review', 'review', 'AI progress review', 'Your changes, explained'],
    ['activities', 'activities', 'Activity history', 'Your self-reported activities'],
  ];
  return `<div class="wh-data-home">${dataHeading('Your data.', 'One place to follow your progress.')}${notices}${latest ? `<section class="wh-data-summary" aria-label="Latest health check"><div><span>Latest weight</span><p class="wh-data-weight">${latest.weightKg}<span>kg</span></p><small>Measured ${esc(dateLabel(latest.measuredAt))}</small></div><div class="wh-data-change"><strong>${summary.fromFirst ? `${signed(summary.fromFirst.weightKg)} kg` : 'Starting point'}</strong><span>${summary.fromFirst ? 'since your first check' : 'Your first recorded check'}</span><a class="wh-data-action" href="#/health/collect">${dataIcon('plus')}New health check</a></div></section>` : `<div class="wh-data-start"><p>Start with a health check to build your timeline.</p>${addCheckLink}</div>`}<nav class="wh-data-links" aria-label="Your data sections">${entries.map(([id, glyph, title, copy]) => `<a class="wh-data-entry" href="#/health/data/${id}"><span class="wh-data-entry-icon">${dataIcon(glyph)}</span><span><strong>${title}</strong><small>${copy}</small></span>${dataIcon('arrow')}</a>`).join('')}</nav><p class="wh-data-local">${journey.checkIns.length} ${journey.checkIns.length === 1 ? 'check-in' : 'check-ins'} · ${journey.activities.length} ${journey.activities.length === 1 ? 'activity' : 'activities'} · Saved on this device</p></div>`;
}
