import { createDemoProfile, personas, sourceLabels } from './data.js';
import { summarizeProfile, validateRequest, metricDefinitions, metricLabel } from './model.js';
import { getCommunityActivities } from '../data/communityActivities.js';
import { readJourney, saveCheckIn, saveParticipation, latestHealthProfile, journeyContext } from './journey.js';
import { renderCheckInForm, renderJourneyView, localDateTime } from './journeyView.js';
import { getChallengeHealthCheckpoints } from './collectionStore.js';
import { currentQuestDay } from '../data/questStore.js';
import { getCommunityState, CURRENT_MEMBER } from '../data/communityStore.js';

const freshState = () => ({ source: 'whoop_demo', personaId: 'nok', draft: createDemoProfile(), profile: null, metric: 'sleep', consent: false, messages: [], result: null, report: null, reportError: '', task: null, context: null, composer: '', busy: false, formError: '', chatError: '', retry: null, status: null, checkDraft: null, checkError: '', notice: '', activityError: '', journeyRevision: '', journeyPreferences: { city: 'Anywhere in Thailand', budgetTHB: 0 } });
let state = freshState();
export function resetHealthSession() {
  state = freshState();
  publishContext(null);
}
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const opt = (value, label, current) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(label)}</option>`;
const paths = {
  back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
  collect: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5"/>',
  data: '<path d="M4 3v17h17M8 14l4-5 4 3 5-7"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.7-4.5A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 10h8M8 14h5"/>',
  watch: '<rect x="6" y="5" width="12" height="14" rx="4"/><path d="m9 5 1-4h4l1 4M9 19l1 4h4l1-4M9 12h2l1-3 2 6 1-3"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  edit: '<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  send: '<path d="m3 3 18 9-18 9 4-9zM7 12h14"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.heart}</svg>`;
const sections = [{ id: 'collect', label: 'Collect data' }, { id: 'data', label: 'View data' }, { id: 'chat', label: 'AI assistance' }];
const href = section => `#/health/${section}`;

const sourceName = () => state.profile ? sourceLabels[state.profile.source] : 'Health-check timeline';
const hasContext = () => Boolean(state.profile || readJourney().checkIns.length);
const contextCaption = () => state.profile ? `${state.profile.daily.length} wearable days` : `${readJourney().checkIns.length} saved health checks`;
const sleepText = value => `${Math.floor(Math.round(value) / 60)}h ${Math.round(value) % 60}m`;
const metricValue = m => {
  if (m.value === null) return 'Not supplied';
  if (m.id === 'sleep') return sleepText(m.value);
  if (m.id === 'steps') return Math.round(m.value).toLocaleString('en');
  if (m.id === 'temperature') return `${m.value > 0 ? '+' : ''}${m.value}°C`;
  const units = { rhr: ' bpm', recovery: '%', hrv: ' ms', spo2: '%', respiration: ' /min', active: ' min', efficiency: '%' };
  return `${m.value}${units[m.id] ?? ''}`;
};

export function getHealthRecommendationContext() { return state.context ? structuredClone(state.context) : null; }
function publishContext(value) {
  state.context = value ? structuredClone(value) : null;
  window.dispatchEvent(new CustomEvent('health-profile:updated', { detail: getHealthRecommendationContext() }));
}
function clearConversation() {
  publishContext(null); state.messages = []; state.result = null; state.composer = ''; state.chatError = ''; state.retry = null;
}
const pageTitle = (title, subtitle, action = '') => `<header class="wh-heading"><div><h1>${title}</h1><p>${subtitle}</p></div>${action}</header>`;
const linkButton = (section, label, secondary = false) => `<a class="wh-button ${secondary ? 'secondary' : ''}" href="${href(section)}">${label}${icon('arrow')}</a>`;
const empty = (title, copy) => `<div class="wh-empty"><span class="wh-empty-icon">${icon('data')}</span><h2>${title}</h2><p>${copy}</p>${linkButton('collect', 'Add demo data')}</div>`;

function homeView() {
  return `${pageTitle('Your weight-management space.', 'Build a picture of your progress, one health check and one activity at a time.')}
    <div class="wh-entrances">${[
      ['collect', 'Collect data', 'Update your age, gender, height and weight. Every upload becomes a new health check.', 'Start a health check'],
      ['data', 'View data', 'Follow your timeline, recorded changes and self-reported activities, with an AI progress review.', 'Review your progress'],
      ['chat', 'AI assistance', 'Talk with AI about your progress, questions and everyday wellbeing.', 'Start a conversation'],
    ].map(([id, title, copy, action]) => `<a class="wh-entrance" href="${href(id)}"><span class="wh-entrance-icon">${icon(id)}</span><h2>${title}</h2><p>${copy}</p><span class="wh-entrance-action">${action}${icon('arrow')}</span></a>`).join('')}</div>
    <div class="wh-session-strip"><span class="wh-status-dot"></span><div><strong>${hasContext() ? 'Your recorded context is ready' : 'Start with a little context'}</strong><p>${hasContext() ? `${contextCaption()}. Health checks stay on this device; optional wearable snapshots stay in this session.` : 'All health values are fictional. No device connection is needed.'}</p></div>${hasContext() ? `<a href="${href('data')}">View data ${icon('arrow')}</a>` : ''}</div>`;
}

const metricGroups = [['sleep', 'Sleep & recovery'], ['vitals', 'Heart, breathing & temperature'], ['movement', 'Daily movement']];
function checkInFields() {
  const c = state.draft.checkIn;
  const select = (key, label, options, optional = false) => `<label for="wh-${key}">${label}<select id="wh-${key}" data-draft="${key}">${optional ? opt('', 'Not provided', c[key] ?? '') : ''}${options.map(v => opt(v, v[0].toUpperCase() + v.slice(1), c[key])).join('')}</select></label>`;
  return `<details class="wh-optional"><summary>Daily check-in <span>Feelings & activity restrictions</span></summary><div class="wh-field-pair">
    ${select('energy', 'Energy', ['low', 'okay', 'high'])}${select('stress', 'Stress', ['low', 'moderate', 'high'])}
    ${select('sleepQuality', 'Sleep quality', ['poor', 'okay', 'good'], true)}${select('mood', 'Mood', ['low', 'neutral', 'positive'], true)}
    <label for="wh-discomfort">Discomfort (0–10)<input id="wh-discomfort" type="number" min="0" max="10" step="1" data-draft="discomfortScore" value="${c.discomfortScore ?? ''}" inputmode="numeric"><small>0 = none, 10 = most severe; optional.</small></label></div>
    <label for="wh-restrictions">Activity restrictions<textarea id="wh-restrictions" data-draft="activityRestrictions" rows="2" maxlength="600" placeholder="Fictional limits, injuries or professional advice to keep in mind…">${esc(c.activityRestrictions)}</textarea></label>
    <label for="wh-notes">A little more context<textarea id="wh-notes" data-draft="notes" rows="3" maxlength="1200" placeholder="Use fictional details about your day or goals…">${esc(c.notes)}</textarea></label></details>`;
}
function manualFields() {
  const d = state.draft.daily[0];
  const field = m => {
    const sleep = m.id === 'sleep';
    const value = d[m.key] == null ? '' : sleep ? Math.round(d[m.key] / 6) / 10 : d[m.key];
    return `<label for="wh-metric-${m.id}">${sleep ? 'Sleep (hours)' : `${metricLabel(m, 'manual')} (${m.unit})`}<input id="wh-metric-${m.id}" type="number" min="${sleep ? 0 : m.min}" max="${sleep ? 24 : m.max}" step="${sleep ? 0.1 : m.step}" data-metric="${m.key}" value="${value}" inputmode="decimal">${m.id === 'temperature' ? '<small>Change from your baseline, not body temperature.</small>' : ''}</label>`;
  };
  return `<label for="wh-date">Date<input id="wh-date" type="date" data-date value="${esc(d.date)}" required></label>
    <div class="wh-metric-groups">${metricGroups.map(([id, label], index) => `<details class="wh-metric-group" ${index === 0 ? 'open' : ''}><summary>${label}<span>${metricDefinitions.filter(m => m.group === id).length} optional indicators</span></summary><div class="wh-field-pair">${metricDefinitions.filter(m => m.group === id).map(field).join('')}</div></details>`).join('')}</div><p class="wh-caption">Use fictional values. Fill any indicator and leave the rest blank. HRV methods differ between devices.</p>`;
}
function sourceMetricPreview() {
  const included = metricDefinitions.filter(m => state.draft.daily.some(d => d[m.key] != null));
  return `<details class="wh-metric-preview"><summary>${included.length} demo indicators <span>HRV, blood oxygen, breathing and more</span></summary><div class="wh-metric-chips">${included.map(m => `<span>${esc(metricLabel(m, state.source))}</span>`).join('')}</div><p class="wh-caption">Synthetic sample fields; actual availability depends on the device. No wearable is connected.</p></details>`;
}
function collectView() {
  const checkpoint = /^quest-(0|6|13)$/.exec(window.location.hash.split('/')[3] || '');
  return `${pageTitle('A fresh check-in.', 'Update four details to keep your weight-management journey in view.')}${renderCheckInForm({ draft: state.checkDraft, error: state.checkError || readJourney().error, questDay: checkpoint ? Number(checkpoint[1]) : null, disabled: Boolean(readJourney().error) })}<details class="wh-wearable-details"><summary>Optional wearable data & daily context</summary><p class="wh-caption">Wearable snapshots are separate from your four-field health checks and stay in this session.</p>${wearableCollectView()}</details>`;
}
function wearableCollectView() {
  const manual = state.source === 'manual';
  return `${pageTitle('Add a little context.', 'Choose a source. You can review everything before talking to AI.')}
    <div class="wh-collect-layout"><div class="wh-panel wh-collect-panel"><h2>Where is your data coming from?</h2><div class="wh-sources" role="group" aria-label="Choose a demo data source">${[['whoop_demo', 'WHOOP', 'watch'], ['apple_demo', 'Apple Health', 'heart'], ['manual', 'Manual entry', 'edit']].map(([id, label, glyph]) => `<button type="button" class="wh-source ${state.source === id ? 'active' : ''}" data-source="${id}" aria-pressed="${state.source === id}">${icon(glyph)}<strong>${label}</strong><span>${state.source === id ? 'Selected' : 'Choose'}</span></button>`).join('')}</div>
    <form data-collect-form novalidate><div class="wh-source-description"><span class="wh-label">${manual ? 'ONE FICTIONAL DAY' : 'DEMO CONNECTION'}</span><h3>${manual ? 'A check-in, at your pace.' : `${state.source === 'whoop_demo' ? 'WHOOP' : 'Apple Health'}, simulated.`}</h3><p>${manual ? 'Add only the details you want to use in this demo.' : 'Load a fictional 30-day snapshot. No sign-in or device permissions.'}</p></div>
    ${manual ? manualFields() : `<label for="wh-persona">Choose a demo person<select id="wh-persona" data-persona>${personas.map(p => opt(p.id, `${p.name} · ${p.label}`, state.personaId)).join('')}</select></label><div class="wh-import-note">${icon('data')}<span>30 fictional daily entries · ${metricDefinitions.filter(m => state.draft.daily.some(d => d[m.key] != null)).length} health indicators</span></div>${sourceMetricPreview()}`}
    ${checkInFields()}<p class="wh-error" role="alert" ${state.formError ? '' : 'hidden'}>${esc(state.formError)}</p><div class="wh-form-actions"><button class="wh-button" type="submit">${manual ? 'Save manual entry' : 'Load demo data'}${icon('arrow')}</button><span>AI runs only when you request insights or send a message.</span></div></form></div>
    <aside class="wh-collect-note"><span class="wh-label">YOUR DATA, YOUR CHOICE</span><h2>Just enough to understand your day.</h2><p>Add data here, look over it in your snapshot, then decide what to share with AI.</p><ul><li>Fictional health values only</li><li>No connected devices</li><li>Clear your session any time</li></ul><a class="wh-text-link" href="#/explore" data-decline>Continue without health data ${icon('arrow')}</a></aside></div>`;
}

function chartView(summary) {
  const metrics = summary.metrics.filter(m => m.value !== null);
  const active = metrics.find(m => m.id === state.metric) ?? metrics[0];
  const values = state.profile.daily.filter(d => d[active.key] !== null && d[active.key] !== undefined);
  if (values.length < 2) return `<div class="wh-single-record">${icon('data')}<h3>A single day is a starting point.</h3><p>This manual entry has no trend to compare yet.</p></div>`;
  const min = Math.min(...values.map(d => d[active.key])), max = Math.max(...values.map(d => d[active.key]));
  const spread = max - min || 1;
  const coords = values.map((d, i) => [16 + i / (values.length - 1) * 728, 165 - (d[active.key] - min) / spread * 125]);
  const line = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const valueLabel = value => metricValue({ ...active, value });
  return `<div class="wh-chart-top"><h2>Your ${active.label.toLowerCase()} over time</h2><div class="wh-chart-tabs" role="group" aria-label="Choose a metric"><select data-chart-select aria-label="Choose a metric">${metrics.map(m => opt(m.id, m.label, active.id)).join('')}</select></div></div><div class="wh-chart-range"><span>${esc(valueLabel(max))}</span><span>Recorded values · not a clinical score</span></div><svg class="wh-trend-chart" viewBox="0 0 760 200" role="img" aria-label="${esc(active.label)} across ${values.length} fictional days, from ${esc(valueLabel(values[0][active.key]))} to ${esc(valueLabel(values.at(-1)[active.key]))}"><path d="M16 40H744M16 102H744M16 165H744" fill="none" stroke="currentColor" class="wh-chart-grid"/><polygon points="16,195 ${line} 744,195" class="wh-chart-area"/><polyline points="${line}" fill="none" class="wh-chart-line"/>${coords.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3" class="wh-chart-point"><title>${values[i].date}: ${esc(valueLabel(values[i][active.key]))}</title></circle>`).join('')}</svg><div class="wh-chart-dates"><span>${summary.startDate}</span><span>${esc(valueLabel(min))}–${esc(valueLabel(max))}</span><span>${summary.endDate}</span></div>`;
}
function dataView() {
  const registrations = getCommunityActivities().filter(activity => getCommunityState().registrations[activity.id]?.includes(CURRENT_MEMBER));
  const section = window.location.hash.split('/')[3] || '';
  return renderJourneyView({ journey: readJourney(), legacyCheckpoints: getChallengeHealthCheckpoints(), section, addActivity: window.location.hash.split('/')[4] === 'add', reportHTML: insightsView(), consentHTML: aiConsent(true), busy: state.busy, notice: state.notice, activityError: state.activityError, registrations }) + (section === 'records' && state.profile ? `<details class="wh-wearable-details"><summary>Optional wearable snapshot</summary>${wearableDataView()}</details>` : '');
}
function wearableDataView() {
  if (!state.profile) return `${pageTitle('Your health snapshot.', 'A clear view of the data you choose to add.')}${empty('No data to view yet.', 'Add a health check to get started.')}`;
  const summary = summarizeProfile(state.profile);
  const metrics = summary.metrics.filter(m => m.value !== null);
  const stat = m => `<article class="wh-stat"><span>${esc(m.label)}</span><strong>${esc(metricValue(m))}</strong><small>${m.samples} ${m.samples === 1 ? 'reading' : 'readings'} in the final ${summary.recentDays} ${summary.recentDays === 1 ? 'day' : 'days'}</small></article>`;
  const columns = metricDefinitions.filter(m => state.profile.daily.some(d => d[m.key] != null));
  const c = state.profile.checkIn;
  const tags = [`Energy · ${c.energy}`, `Stress · ${c.stress}`, ...(c.sleepQuality ? [`Sleep quality · ${c.sleepQuality}`] : []), ...(c.mood ? [`Mood · ${c.mood}`] : []), ...(c.discomfortScore != null ? [`Discomfort · ${c.discomfortScore}/10`] : [])];
  return `${pageTitle('Your health snapshot.', `${esc(sourceName())} · ${summary.startDate} to ${summary.endDate}`, linkButton('collect', 'Change data', true))}
    <div class="wh-metric-row">${metrics.slice(0, 3).map(stat).join('')}</div>
    ${metrics.length > 3 ? `<details class="wh-more-metrics"><summary>More health indicators <span>${metrics.length - 3} additional metrics</span></summary><div class="wh-metric-row wh-extra-metrics">${metrics.slice(3).map(stat).join('')}</div></details>` : ''}
    <section class="wh-panel wh-chart-panel" data-chart-panel>${chartView(summary)}</section>
    <div class="wh-data-bottom"><section class="wh-panel wh-checkin"><span class="wh-label">THE REST OF THE PICTURE</span><h2>How the day feels.</h2><div class="wh-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div><p>${esc(c.notes) || 'No extra context added.'}</p>${c.activityRestrictions ? `<p><strong>Activity restrictions</strong><br>${esc(c.activityRestrictions)}</p>` : ''}</section><aside class="wh-data-invite"><span class="wh-entrance-icon">${icon('chat')}</span><h2>Want to talk it through?</h2><p>Ask AI about these patterns, or what to consider before choosing an activity.</p>${linkButton('chat/conversation', 'Open AI conversation')}</aside></div>
    <details class="wh-records"><summary>View all ${summary.recordedDays} daily ${summary.recordedDays === 1 ? 'record' : 'records'}</summary><div class="wh-table-scroll" tabindex="0" role="region" aria-label="Fictional daily health records"><table><thead><tr><th>Date</th>${columns.map(m => `<th>${esc(metricLabel(m, state.profile.source))} (${esc(m.unit)})</th>`).join('')}</tr></thead><tbody>${state.profile.daily.map(d => `<tr><td>${d.date}</td>${columns.map(m => `<td>${d[m.key] ?? '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="wh-caption">— means not supplied. These fictional records are not a diagnosis.</p></details>`;
}

function evidenceLabel(result, id) {
  if (id === 'journey') return 'Saved health checks and calculated changes';
  if (id === 'activities') return 'Dated, self-reported activities (attendance unverified)';
  if (id === 'checkIn') return `Check-in: ${result.evidence.checkIn.energy} energy, ${result.evidence.checkIn.stress} stress`;
  if (id === 'answers' || id === 'conversation') return 'Conversation';
  const metric = result.evidence.metrics.find(m => m.id === id);
  return metric ? `${metric.label}: ${metricValue(metric)}${metric.baseline !== null ? ` · baseline ${metricValue({ ...metric, value: metric.baseline })}` : ''}` : id;
}
function assistantMessage(message, isLast) {
  const r = message.result, a = r.analysis;
  const urgent = a.careGuidance.level === 'urgent';
  return `<article class="wh-message assistant ${urgent ? 'urgent' : ''}"><span class="wh-guide-avatar" aria-hidden="true">P</span><div class="wh-message-body"><span class="wh-message-name">${r.meta.provider === 'safety_guard' ? 'Local safety notice' : 'PICCA DUO health assistant'}</span><p>${esc(a.summary)}</p>${a.suggestions.length ? `<ul>${a.suggestions.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}${a.observations.length ? `<details class="wh-data-notes"><summary>What this is based on</summary>${a.observations.map(o => `<div><strong>${esc(o.title)}</strong><p>${esc(o.explanation)}</p><small>${o.evidenceIds.map(id => esc(evidenceLabel(r, id))).join(' · ')}</small></div>`).join('')}</details>` : ''}${a.careGuidance.level !== 'wellness' ? `<div class="wh-care"><strong>${urgent ? 'Pause activity planning' : 'A professional can help'}</strong><p>${esc(a.careGuidance.text)}</p>${urgent ? '<a href="tel:1669">Thailand medical emergencies: 1669</a>' : ''}</div>` : ''}${a.followUpQuestions.map((q, i) => `<div class="wh-followup"><p>${esc(q.question)}</p>${isLast ? `<div class="wh-reply-options">${q.options.map((answer, j) => `<button type="button" data-answer="${i}" data-option="${j}">${esc(answer)}</button>`).join('')}</div>` : ''}</div>`).join('')}</div></article>`;
}
function welcomeView(needsData = false) {
  return `<div class="wh-chat-welcome"><span class="wh-welcome-mark">${icon('heart')}</span><h2>Hi, I’m your PICCA DUO companion.</h2><p>Let’s talk about your recorded changes, everyday habits and what feels manageable for you.</p><p class="wh-welcome-question">How are you feeling today?</p>${needsData ? `<p>Save your first fictional health check to give this conversation some context.</p>${linkButton('collect', 'Add demo data')}` : `<div class="wh-starters">${['Help me understand my progress', 'How can I build a manageable routine?', 'What context is missing from my records?'].map(p => `<button type="button" data-starter="${esc(p)}">${esc(p)}${icon('arrow')}</button>`).join('')}</div>`}</div>`;
}
function threadView() {
  if (!state.messages.length) return welcomeView();
  return state.messages.map((m, i) => m.role === 'user' ? `<article class="wh-message user"><div class="wh-user-message"><p>${esc(m.content)}</p>${m.failed ? '<small>Not sent</small>' : ''}</div></article>` : assistantMessage(m, i === state.messages.length - 1)).join('') + (state.busy ? '<div class="wh-thinking" role="status"><span class="wh-guide-avatar" aria-hidden="true">P</span><span>Thinking through your demo data<span class="wh-dots" aria-hidden="true">…</span></span></div>' : '');
}
function insightsView() {
  if (state.task === 'report') return '<p class="wh-review-prompt" role="status">Reviewing your checks and reported activities…</p>';
  if (state.reportError) return `<div class="wh-error" role="alert">${esc(state.reportError)}</div>`;
  if (!state.report) return '<p class="wh-review-prompt">Generate a summary of your recorded changes and activities when you are ready.</p>';
  const { analysis: a, meta } = state.report;
  const care = a.careGuidance.level;
  return `<p class="wh-review-summary">${esc(a.summary)}</p>
    ${care !== 'wellness' ? `<div class="wh-care"><strong>${care === 'urgent' ? 'Seek urgent medical help' : 'Check with a qualified professional'}</strong><p>${esc(a.careGuidance.text)}</p></div>` : ''}
    ${a.suggestions.length ? `<section class="wh-review-next"><h2>Next steps</h2><ul>${a.suggestions.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>` : ''}
    ${a.observations.length ? `<details class="wh-review-evidence"><summary>See supporting data</summary>${a.observations.map(o => `<article><h3>${esc(o.title)}</h3><p>${esc(o.explanation)}</p><small>${o.evidenceIds.map(id => esc(evidenceLabel(state.report, id))).join(' · ')}</small></article>`).join('')}</details>` : ''}
    <p class="wh-caption">${meta.provider === 'safety_guard' ? 'Local safety notice' : 'AI-generated from fictional data'} · ${esc(new Date(meta.generatedAt).toLocaleString('en-GB'))} · Not a medical diagnosis.</p>`;
}

function aiConsent(review = false) {
  const label = review ? 'Share my fictional health history, activities, optional wearable data and conversation with OpenAI for this review.' : 'I agree to share my fictional health-check history, self-reported activities, any optional wearable snapshot and this conversation with OpenAI for a progress review and activity suggestions.';
  return `<label class="wh-consent wh-ai-consent"><input type="checkbox" data-consent ${state.consent ? 'checked' : ''} ${state.busy ? 'disabled' : ''}><span>${label}</span></label>`;
}

function conversationPageView() {
  if (!hasContext()) return `${pageTitle('Your AI assistance.', 'A conversation about your journey, at your pace.')}<section class="wh-empty wh-chat-intro">${welcomeView(true)}</section>`;
  const latest = readJourney().checkIns.at(-1);
  const disabled = state.busy ? 'disabled' : '';
  return `${pageTitle('Your AI assistance.', 'Talk about your progress, questions and what feels manageable.')}${aiConsent()}<div class="wh-chat-layout wh-conversation-layout"><section class="wh-chat-panel" aria-label="AI conversation"><div class="wh-chat-toolbar"><span class="wh-guide-avatar" aria-hidden="true">P</span><div><strong>PICCA DUO companion</strong><span data-api-status>${connectionText()}</span></div><span class="wh-mini-badge">Fictional demo</span></div><div class="wh-thread" data-thread role="log" aria-label="Conversation messages" aria-live="polite" aria-busy="${state.busy}">${threadView()}</div><div class="wh-chat-error" data-chat-error role="alert" ${state.chatError ? '' : 'hidden'}>${esc(state.chatError)}${state.retry ? '<button type="button" class="wh-text-link" data-retry>Try again</button>' : ''}</div><form class="wh-composer" data-chat-form><label for="wh-message" class="wh-sr-only">Message your health assistant</label><textarea id="wh-message" rows="2" maxlength="1200" placeholder="Ask about your progress or share how you feel…" ${disabled}>${esc(state.composer)}</textarea><button type="submit" class="wh-send" aria-label="Send message" ${disabled}>${icon('send')}</button><span class="wh-composer-hint">Fictional details only · Enter to send, Shift + Enter for a new line</span></form><p class="wh-chat-disclaimer">AI can make mistakes. Supportive guidance, not a medical diagnosis.</p><button type="button" class="wh-text-link" data-clear-chat>New conversation</button></section><aside class="wh-chat-sidebar"><section class="wh-panel wh-context"><span class="wh-label">YOUR RECORDED CONTEXT</span><h2>Your journey so far</h2><p>${contextCaption()} · ${readJourney().activities.length} self-reported activities</p>${latest ? `<dl><div><dt>Weight</dt><dd>${latest.weightKg} kg</dd></div><div><dt>Height</dt><dd>${latest.heightCm} cm</dd></div><div><dt>Age</dt><dd>${latest.age}</dd></div></dl>` : ''}<a class="wh-text-link" href="#/health/data">View your timeline ${icon('arrow')}</a></section><p class="wh-sidebar-note">Your timeline is saved on this device. This conversation stays in the app session.</p>${state.result ? `<details class="wh-call-details"><summary>Response details</summary><p>Provider: ${esc(state.result.meta.provider)}<br>Model: ${esc(state.result.meta.model || 'Not called')}<br>ID: ${esc(state.result.meta.responseId || 'Local safety notice')}</p></details>` : ''}</aside></div>`;
}
function chatView() { return conversationPageView(); }

function connectionText() { return state.status === 'ready' ? 'OpenAI configured' : state.status === 'missing' ? 'AI connection not configured yet' : state.status === 'offline' ? 'AI connection unavailable' : 'Checking AI connection…'; }
function contentView(view) {
  const isHome = !sections.some(section => section.id === view);
  const parts = window.location.hash.split('/');
  const dataDetail = view === 'data' && ['records', 'review', 'activities'].includes(parts[3]);
  const activityEditor = dataDetail && parts[3] === 'activities' && parts[4] === 'add';
  const parentHref = isHome ? '#/profile' : activityEditor ? '#/health/data/activities' : dataDetail ? '#/health/data' : '#/health';
  const parentLabel = isHome ? 'You' : activityEditor ? 'Activity history' : dataDetail ? 'View data' : 'Your health';
  return `<div class="wh-topline"><a href="${parentHref}" class="wh-home-link">${icon(isHome || dataDetail ? 'back' : 'heart')} ${parentLabel}</a><span class="wh-mini-badge">Demo session</span>${state.profile ? '<button type="button" class="wh-text-link" data-clear-demo>Clear wearable snapshot</button>' : ''}</div>${sections.some(s => s.id === view) ? `<nav class="wh-nav" aria-label="Health navigation">${sections.map(s => `<a href="${href(s.id)}" class="${view === s.id ? 'active' : ''}" ${view === s.id ? 'aria-current="page"' : ''}>${icon(s.id)}${s.label}</a>`).join('')}</nav>` : ''}${({ collect: collectView, data: dataView, chat: chatView }[view] ?? homeView)()}<p class="wh-demo-footer">Demo data only · No wearable connection · You choose what to share</p>`;
}
export function renderHealthPage() { return '<section class="well-health" data-health-page></section>'; }

export function mountHealthPage(root) {
  const host = root.querySelector('[data-health-page]');
  const view = window.location.hash.split('/')[2] || 'home';
  host.dataset.view = view;
  const savedJourney = readJourney();
  const revision = JSON.stringify([savedJourney.checkIns, savedJourney.activities]);
  if (state.journeyRevision !== revision) {
    state.consent = false; state.report = null; state.result = null; state.reportError = ''; clearConversation();
    state.journeyRevision = revision;
  }
  const latest = latestHealthProfile();
  state.checkDraft = { age: latest?.age ?? '', gender: latest?.gender ?? '', heightCm: latest?.heightCm ?? '', weightKg: '', measuredAt: localDateTime(), localConsent: false };
  let alive = true, version = 0, controller, pendingMessage;
  const statusController = new AbortController();
  function draw() {
    if (!alive) return;
    host.innerHTML = contentView(view); bind();
    host.querySelectorAll('[data-journey-activity-form] input, [data-journey-activity-form] select, [data-journey-activity-form] button').forEach(input => { input.disabled = state.busy; });
    host.querySelectorAll('[data-preference], [data-answer], [data-starter]').forEach(input => { input.disabled = state.busy; });
    host.querySelectorAll('[data-apply], [data-export]').forEach(button => { button.disabled = state.busy || Boolean(state.chatError); });
    const thread = host.querySelector('[data-thread]');
    if (thread) thread.scrollTop = state.messages.length ? thread.scrollHeight : 0;
  }
  function chatError(message) { state.chatError = message; draw(); }
  function newDraft() {
    state.draft = createDemoProfile(state.personaId, state.source);
    if (state.source === 'manual') {
      state.draft.daily = [{ date: '2026-11-28', sleepMinutes: 390, restingHeartRateBpm: 68, steps: 5500, recoveryPercent: null }];
      Object.assign(state.draft.checkIn, { mood: null, sleepQuality: null, discomfortScore: null, activityRestrictions: '' });
    }
    state.formError = '';
  }
  function stop() {
    if (state.task === 'report') state.reportError = 'Analysis was cancelled. Select Analyze my data when you are ready to try again.';
    version++; controller?.abort(); state.busy = false; state.task = null;
    if (pendingMessage?.pending) {
      pendingMessage.pending = false; pendingMessage.failed = true;
      state.retry = pendingMessage.content; state.composer = pendingMessage.content;
      state.chatError = 'The message was cancelled. You can resend it when you are ready.';
    }
  }
  async function analyzeSnapshot() {
    if (state.busy) return;
    if (!state.consent) {
      state.reportError = 'Tick the AI-sharing consent box before requesting your review.';
      draw(); host.querySelector('[data-consent]')?.focus(); return;
    }
    let request;
    const history = state.messages.filter(m => !m.failed && !m.pending).slice(-8).map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
    try { request = validateRequest({ profile: state.profile || undefined, journey: journeyContext(), preferences: state.journeyPreferences, consent: { aiProcessing: true }, answers: [], history }); }
    catch (error) { state.reportError = error.message; draw(); return; }
    state.report = null; state.reportError = ''; state.chatError = ''; pendingMessage = null;
    publishContext(null); state.busy = true; state.task = 'report';
    const thisVersion = ++version;
    const requestController = new AbortController(); controller = requestController;
    const timer = setTimeout(() => requestController.abort(), 32000);
    draw();
    try {
      const response = await fetch('/api/health/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal: requestController.signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.code === 'API_KEY_MISSING' ? 'AI review is not connected yet. Your timeline is saved; you can keep recording checks and activities.' : result.error?.message || 'Your progress review could not be generated. Please try again.');
      if (!alive || thisVersion !== version) return;
      state.report = result; state.result = result;
    } catch (error) {
      if (!alive || thisVersion !== version) return;
      state.reportError = error.name === 'AbortError' ? 'The analysis took too long. Your data is still here; please try again.' : error instanceof SyntaxError ? 'The AI connection returned an unreadable response. Please try again.' : error.message;
    } finally {
      clearTimeout(timer);
      if (alive && thisVersion === version) { state.busy = false; state.task = null; draw(); }
    }
  }
  async function send(message = state.composer, retry = false) {
    message = message.trim();
    if (state.busy || !message) return;
    if (!state.consent) { chatError('Tick the consent box before sharing fictional data with OpenAI.'); host.querySelector('[data-consent]')?.focus(); return; }
    let request;
    let history = state.messages.filter(m => !m.failed && !m.pending).slice(-8).map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
    if (state.report) {
      const a = state.report.analysis;
      const reportContext = ['Previously generated snapshot insights:', a.summary, ...a.observations.map(o => `${o.title}: ${o.explanation}`), ...a.suggestions, `Care guidance (${a.careGuidance.level}): ${a.careGuidance.text}`].join('\n').slice(0, 4000);
      history = [{ role: 'assistant', content: reportContext }, ...history.slice(-7)];
    }
    try { request = validateRequest({ profile: state.profile || undefined, journey: journeyContext(), preferences: state.journeyPreferences, consent: { aiProcessing: state.consent }, answers: [], history, message }); }
    catch (error) { chatError(error.message); return; }
    state.chatError = ''; state.retry = null;
    if (state.context) publishContext(null);
    if (!retry) state.messages.push({ role: 'user', content: message, pending: true });
    pendingMessage = state.messages.at(-1);
    pendingMessage.failed = false; pendingMessage.pending = true;
    state.busy = true; state.task = 'chat'; state.composer = ''; state.reportError = '';
    const thisVersion = ++version;
    const requestController = new AbortController(); controller = requestController;
    const timer = setTimeout(() => requestController.abort(), 32000);
    draw();
    try {
      const response = await fetch('/api/health/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal: requestController.signal });
      const result = await response.json().catch(() => { throw new Error('The AI connection is unavailable. Your message has been kept.'); });
      if (!response.ok) throw new Error(result.error?.code === 'API_KEY_MISSING' ? 'AI is not connected yet. Your demo data and message are still here.' : result.error?.message || 'This message could not be sent. Please try again.');
      if (!alive || thisVersion !== version) return;
      pendingMessage.pending = false;
      state.result = result;
      if (result.analysis.careGuidance.level !== 'wellness') state.report = result;
      if (!result.recommendationContext && state.context) publishContext(null);
      const a = result.analysis;
      const content = [a.summary, ...a.suggestions, ...a.followUpQuestions.map(q => q.question)].join('\n').slice(0, 4000);
      state.messages.push({ role: 'assistant', content, result });
      if (state.messages.length > 30) state.messages = state.messages.slice(-30);
    } catch (error) {
      if (!alive || thisVersion !== version) return;
      pendingMessage.pending = false; pendingMessage.failed = true;
      state.chatError = error.name === 'AbortError' ? 'The AI took too long. Your message is saved here; try again.' : error.message;
      state.retry = message;
    } finally { clearTimeout(timer); if (alive && thisVersion === version) { state.busy = false; state.task = null; draw(); } }
  }
  function bind() {
    const checkForm = host.querySelector('[data-journey-check-form]');
    checkForm?.addEventListener('input', event => {
      state.checkDraft[event.target.name] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    });
    checkForm?.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      try {
        if (!values.has('localConsent')) throw new Error('Confirm that these are fictional details before saving on this device.');
        const checkpoint = /^quest-(0|6|13)$/.exec(window.location.hash.split('/')[3] || '');
        const questDay = checkpoint ? Number(checkpoint[1]) : null;
        if (questDay !== null && currentQuestDay() !== questDay) throw new Error('Complete the earlier quest steps before this health check.');
        saveCheckIn({ age: Number(values.get('age')), gender: String(values.get('gender')), heightCm: Number(values.get('heightCm')), weightKg: Number(values.get('weightKg')), measuredAt: new Date(String(values.get('measuredAt'))).toISOString() }, { questDay });
        state.notice = questDay !== null ? `Health check saved. Day ${questDay + 1} is now complete.` : 'Health check saved. Your earlier records are still in the timeline.';
        state.checkError = ''; state.report = null; state.result = null; state.consent = false; clearConversation();
        window.location.hash = '/health/data';
      } catch (error) { state.checkError = error.message; draw(); host.querySelector('[data-check-error]')?.scrollIntoView({ block: 'nearest' }); }
    });
    host.querySelector('[data-journey-activity-form]')?.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      try {
        if (!values.has('participated')) throw new Error('Confirm that you completed this fictional activity.');
        saveParticipation({ title: String(values.get('title')), category: String(values.get('category')), occurredOn: String(values.get('occurredOn')) });
        state.notice = 'Activity saved as self-reported participation.';
        state.journeyRevision = JSON.stringify([readJourney().checkIns, readJourney().activities]);
        state.activityError = ''; state.report = null; state.result = null; state.consent = false; clearConversation();
        window.location.hash = '/health/data/activities';
      } catch (error) {
        const notice = host.querySelector('[data-activity-error]'); notice.textContent = error.message; notice.hidden = false;
      }
    });
    host.querySelectorAll('[data-source]').forEach(button => button.addEventListener('click', () => { state.source = button.dataset.source; newDraft(); draw(); }));
    host.querySelector('[data-persona]')?.addEventListener('change', event => { state.personaId = event.target.value; newDraft(); draw(); });
    host.querySelectorAll('[data-draft], [data-metric], [data-date]').forEach(input => input.addEventListener('input', () => {
      if (input.dataset.metric) { const v = input.value === '' ? null : Number(input.value); state.draft.daily[0][input.dataset.metric] = v === null ? null : input.dataset.metric === 'sleepMinutes' ? Math.round(v * 60) : v; }
      else if (input.hasAttribute('data-date')) state.draft.daily[0].date = input.value;
      else state.draft.checkIn[input.dataset.draft] = input.type === 'number' ? (input.value === '' ? null : Number(input.value)) : input.value;
    }));
    host.querySelector('[data-collect-form]')?.addEventListener('submit', event => {
      event.preventDefault();
      try {
        // Pure local validation; this does not set AI consent or send a request.
        const normalized = validateRequest({ profile: state.draft, consent: { aiProcessing: true }, answers: [] }).profile;
        state.profile = structuredClone(normalized); state.consent = false; state.report = null; state.reportError = ''; clearConversation(); state.formError = ''; window.location.hash = '/health/data';
      } catch (error) { state.formError = error.message; draw(); }
    });
    host.querySelector('[data-chart-select]')?.addEventListener('change', event => { state.metric = event.target.value; draw(); });
    host.querySelector('#wh-message')?.addEventListener('input', event => { state.composer = event.target.value; });
    host.querySelector('#wh-message')?.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); send(); } });
    host.querySelector('[data-chat-form]')?.addEventListener('submit', event => { event.preventDefault(); send(); });
    host.querySelector('[data-consent]')?.addEventListener('change', event => { state.consent = event.target.checked; if (!state.consent) { state.report = null; state.reportError = ''; clearConversation(); draw(); } });
    host.querySelector('[data-run-analysis]')?.addEventListener('click', analyzeSnapshot);
    host.querySelectorAll('[data-starter]').forEach(button => button.addEventListener('click', () => { state.composer = button.dataset.starter; send(); }));
    host.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => {
      const result = state.messages.filter(m => m.role === 'assistant').at(-1)?.result;
      const q = result?.analysis.followUpQuestions[Number(button.dataset.answer)];
      if (!q) return;
      state.composer = `${q.question}\n${q.options[Number(button.dataset.option)]}`.slice(0, 1200); send();
    }));
    host.querySelector('[data-retry]')?.addEventListener('click', () => send(state.retry, true));
    host.querySelector('[data-clear-chat]')?.addEventListener('click', () => { stop(); clearConversation(); draw(); });
    host.querySelector('[data-clear-demo]')?.addEventListener('click', () => { stop(); publishContext(null); const status = state.status; state = freshState(); state.status = status; if (view === 'home') draw(); else window.location.hash = '/health'; });
    host.querySelector('[data-decline]')?.addEventListener('click', () => { stop(); publishContext(null); const status = state.status; state = freshState(); state.status = status; });
  }
  draw();
  fetch('/api/health/status', { signal: statusController.signal }).then(async response => {
    const data = await response.json(); if (!response.ok) throw new Error();
    if (alive) { state.status = data.configured ? 'ready' : 'missing'; const label = host.querySelector('[data-api-status]'); if (label) label.textContent = connectionText(); }
  }).catch(() => { if (alive) { state.status = 'offline'; const label = host.querySelector('[data-api-status]'); if (label) label.textContent = connectionText(); } });
  return () => { alive = false; stop(); statusController.abort(); };
}
