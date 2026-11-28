import { createDemoProfile, personas, sourceLabels } from './data.js';
import { summarizeProfile, validateRequest, metricDefinitions, metricLabel } from './model.js';
import { getCommunityActivities } from '../data/communityActivities.js';
import { recommendHealthEvents } from './recommendations.js';
import { getChallengeHealthCheckpoints } from './collectionStore.js';

const freshState = () => ({ source: 'whoop_demo', personaId: 'nok', draft: createDemoProfile(), profile: null, metric: 'sleep', consent: false, messages: [], result: null, report: null, reportError: '', task: null, context: null, composer: '', busy: false, formError: '', chatError: '', retry: null, status: null });
let state = freshState();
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
const sections = [{ id: 'collect', label: 'Collect data' }, { id: 'data', label: 'View data' }, { id: 'chat', label: 'AI assistant' }];
const href = section => `#/health/${section}`;
const aiEntries = [
  { id: 'insights', title: 'Health insights', short: 'Insights', glyph: 'data', copy: 'Understand your health data.' },
  { id: 'events', title: 'Event recommendations', short: 'Events', glyph: 'heart', copy: 'Find activities that fit your day.' },
  { id: 'conversation', title: 'AI conversation', short: 'Chat', glyph: 'chat', copy: 'Talk with your health assistant.' },
];
const aiHref = section => `${href('chat')}/${section}`;
const currentAISection = () => aiEntries.find(entry => entry.id === window.location.hash.split('/')[3]);

const sourceName = () => sourceLabels[state.profile?.source ?? state.source];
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
  return `${pageTitle('Your wellness space.', 'A simple place to add data, see patterns and talk things through.')}
    <div class="wh-entrances">${[
      ['collect', 'Collect data', 'Choose WHOOP, Apple Health or a manual check-in.', 'Add your data'],
      ['data', 'View data', 'See your records and trends, without the noise.', 'Open your snapshot'],
      ['chat', 'AI assistant', 'Understand your health data, discover matching events and talk things through.', 'Meet your assistant'],
    ].map(([id, title, copy, action]) => `<a class="wh-entrance" href="${href(id)}"><span class="wh-entrance-icon">${icon(id)}</span><h2>${title}</h2><p>${copy}</p><span class="wh-entrance-action">${action}${icon('arrow')}</span></a>`).join('')}</div>
    <div class="wh-session-strip"><span class="wh-status-dot"></span><div><strong>${state.profile ? 'Your demo snapshot is ready' : 'Start with a little context'}</strong><p>${state.profile ? `${esc(sourceName())} · ${state.profile.daily.length} recorded ${state.profile.daily.length === 1 ? 'day' : 'days'}. Your data stays in this session.` : 'All health values are fictional. No device connection is needed.'}</p></div>${state.profile ? `<a href="${href('data')}">View data ${icon('arrow')}</a>` : ''}</div>`;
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
function challengeCheckpointView() {
  const records = getChallengeHealthCheckpoints();
  const cards = records.map(record => '<article class="wh-stat"><span>Day ' + record.day + ' · Health checkpoint</span><strong>' + esc(record.weightKg) + ' kg</strong><small>' + (record.heightCm == null ? 'Height not provided' : 'Height · ' + esc(record.heightCm) + ' cm') + ' · ' + new Date(record.recordedAt).toLocaleDateString('en-GB') + '</small>' + (record.note ? '<small>' + esc(record.note) + '</small>' : '') + '</article>').join('');
  return '<section class="wh-panel wh-chart-panel"><span class="wh-label">SNACK CHALLENGE</span><h2>Weekly body measurements</h2><p class="wh-caption">Checkpoint entries saved in this browser. They are kept separate from AI analysis.</p>' + (records.length ? '<div class="wh-metric-row">' + cards + '</div>' : '<p class="wh-caption">Your Day 7 and Day 14 check-ins will appear here.</p>') + '</section>';
}

function dataView() {
  if (!state.profile) return `${pageTitle('Your health snapshot.', 'A clear view of the data you choose to add.')}${empty('No data to view yet.', 'Choose a demo source or add a fictional manual entry to get started.')}${challengeCheckpointView()}`;
  const summary = summarizeProfile(state.profile);
  const metrics = summary.metrics.filter(m => m.value !== null);
  const stat = m => `<article class="wh-stat"><span>${esc(m.label)}</span><strong>${esc(metricValue(m))}</strong><small>${m.samples} ${m.samples === 1 ? 'reading' : 'readings'} in the final ${summary.recentDays} ${summary.recentDays === 1 ? 'day' : 'days'}</small></article>`;
  const columns = metricDefinitions.filter(m => state.profile.daily.some(d => d[m.key] != null));
  const c = state.profile.checkIn;
  const tags = [`Energy · ${c.energy}`, `Stress · ${c.stress}`, ...(c.sleepQuality ? [`Sleep quality · ${c.sleepQuality}`] : []), ...(c.mood ? [`Mood · ${c.mood}`] : []), ...(c.discomfortScore != null ? [`Discomfort · ${c.discomfortScore}/10`] : [])];
  return `${pageTitle('Your health snapshot.', `${esc(sourceName())} · ${summary.startDate} to ${summary.endDate}`, linkButton('collect', 'Change data', true))}
    ${challengeCheckpointView()}<div class="wh-metric-row">${metrics.slice(0, 3).map(stat).join('')}</div>
    ${metrics.length > 3 ? `<details class="wh-more-metrics"><summary>More health indicators <span>${metrics.length - 3} additional metrics</span></summary><div class="wh-metric-row wh-extra-metrics">${metrics.slice(3).map(stat).join('')}</div></details>` : ''}
    <section class="wh-panel wh-chart-panel" data-chart-panel>${chartView(summary)}</section>
    <div class="wh-data-bottom"><section class="wh-panel wh-checkin"><span class="wh-label">THE REST OF THE PICTURE</span><h2>How the day feels.</h2><div class="wh-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div><p>${esc(c.notes) || 'No extra context added.'}</p>${c.activityRestrictions ? `<p><strong>Activity restrictions</strong><br>${esc(c.activityRestrictions)}</p>` : ''}</section><aside class="wh-data-invite"><span class="wh-entrance-icon">${icon('chat')}</span><h2>Want to talk it through?</h2><p>Ask AI about these patterns, or what to consider before choosing an activity.</p>${linkButton('chat/conversation', 'Open AI conversation')}</aside></div>
    <details class="wh-records"><summary>View all ${summary.recordedDays} daily ${summary.recordedDays === 1 ? 'record' : 'records'}</summary><div class="wh-table-scroll" tabindex="0" role="region" aria-label="Fictional daily health records"><table><thead><tr><th>Date</th>${columns.map(m => `<th>${esc(metricLabel(m, state.profile.source))} (${esc(m.unit)})</th>`).join('')}</tr></thead><tbody>${state.profile.daily.map(d => `<tr><td>${d.date}</td>${columns.map(m => `<td>${d[m.key] ?? '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="wh-caption">— means not supplied. These fictional records are not a diagnosis.</p></details>`;
}

function evidenceLabel(result, id) {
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
  return `<div class="wh-chat-welcome"><span class="wh-welcome-mark">${icon('heart')}</span><h2>Hi, I’m your PICCA DUO health assistant.</h2><p>I’m here to help you understand your health data, check in with how you feel, and find activities that fit your day.</p><p class="wh-welcome-question">How are you feeling today?</p>${needsData ? `<p>Add a fictional health snapshot to unlock AI health insights, personalized event matches and your conversation.</p>${linkButton('collect', 'Add demo data')}` : `<div class="wh-starters">${['Help me understand my data', 'What should I consider before an activity?', 'I’d like a relaxing day in Thailand'].map(p => `<button type="button" data-starter="${esc(p)}">${esc(p)}${icon('arrow')}</button>`).join('')}</div>`}</div>`;
}
function threadView() {
  if (!state.messages.length) return welcomeView();
  return state.messages.map((m, i) => m.role === 'user' ? `<article class="wh-message user"><div class="wh-user-message"><p>${esc(m.content)}</p>${m.failed ? '<small>Not sent</small>' : ''}</div></article>` : assistantMessage(m, i === state.messages.length - 1)).join('') + (state.busy ? '<div class="wh-thinking" role="status"><span class="wh-guide-avatar" aria-hidden="true">W</span><span>Thinking through your demo data<span class="wh-dots" aria-hidden="true">…</span></span></div>' : '');
}
function briefView() {
  const c = state.result?.recommendationContext;
  if (!c) return '<div class="wh-brief-empty"><h3>Your activity brief</h3><p>Activity preferences appear after your health analysis or conversation.</p></div>';
  return `<div class="wh-brief"><span class="wh-label">YOUR ACTIVITY PREFERENCES</span><h3>Your activity brief</h3><p>${esc(c.explanation)}</p><div class="wh-tags">${c.interestTags.map(t => `<span>${esc(t)}</span>`).join('')}</div><dl><div><dt>Intensity</dt><dd>${esc(c.preferredIntensity)}</dd></div><div><dt>Budget</dt><dd>${c.budgetTHB === 0 ? 'Free only' : `Up to ฿${c.budgetTHB.toLocaleString('en')}`}</dd></div></dl>${c.requiresProfessionalClearance ? '<p class="wh-clearance">Check activity restrictions with a qualified professional first.</p>' : ''}${c.avoid.length ? `<details><summary>Things to consider</summary><ul>${c.avoid.map(item => `<li>${esc(item)}</li>`).join('')}</ul></details>` : ''}<button class="wh-button" type="button" data-apply ${state.busy ? 'disabled' : ''}>${state.context ? 'Preferences applied' : 'Use activity preferences'}${icon('arrow')}</button><button class="wh-text-link" type="button" data-export>Export brief</button><p class="wh-caption" role="status">${state.context ? 'Ready for activity matching. All activities remain available.' : 'Review these preferences before applying them.'}</p></div>`;
}

function insightsView() {
  if (state.task === 'report') return '<div class="wh-ai-placeholder" role="status"><span class="wh-mini-badge">Analyzing your snapshot</span><h3>Connecting the dots.</h3><p>Looking at your recorded patterns and check-in, then preparing activity preferences.</p></div>';
  if (state.reportError) return `<div class="wh-error" role="alert">${esc(state.reportError)}</div>`;
  if (!state.report) return '<div class="wh-ai-placeholder"><span class="wh-ai-symbol">' + icon('data') + '</span><h3>Understand what deserves attention.</h3><p>Get an overview of your sleep, heart rate and other recorded patterns, with supporting data and practical next steps.</p><p class="wh-caption">Select Analyze my data to generate your personal overview.</p></div>';
  const { analysis: a, meta } = state.report;
  const care = a.careGuidance.level;
  return `<div class="wh-insight-summary"><span class="wh-mini-badge">${care === 'urgent' ? 'Activity planning paused' : care === 'professional_review' ? 'Professional advice recommended' : 'Your data overview'}</span><p>${esc(a.summary)}</p></div>
    <div class="wh-observations">${a.observations.map(o => `<article class="wh-observation"><h3>${esc(o.title)}</h3><p>${esc(o.explanation)}</p><div class="wh-evidence">${o.evidenceIds.map(id => `<span>${esc(evidenceLabel(state.report, id))}</span>`).join('')}</div></article>`).join('')}</div>
    ${a.suggestions.length ? `<div class="wh-next-steps"><h3>Small next steps</h3><ul>${a.suggestions.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
    ${care !== 'wellness' ? `<div class="wh-care"><strong>${care === 'urgent' ? 'Seek urgent medical help' : 'Check with a qualified professional'}</strong><p>${esc(a.careGuidance.text)}</p></div>` : ''}
    <p class="wh-caption">${meta.provider === 'safety_guard' ? 'Local safety notice' : 'AI-generated from your fictional snapshot'} · Wellness insights, not a medical diagnosis.</p>`;
}

function healthEventsView() {
  if (state.busy) return '<div class="wh-ai-placeholder" role="status"><span class="wh-ai-symbol">' + icon('watch') + '</span><h3>Your matches are being updated.</h3><p>Activity suggestions will appear when the current analysis finishes.</p></div>';
  if (state.reportError) return `<div class="wh-error" role="alert">${esc(state.reportError)}</div>`;
  if (state.chatError) return `<div class="wh-ai-placeholder"><h3>Let’s finish the conversation first.</h3><p>Resolve the last message to get updated event matches.</p><a class="wh-text-link" href="${aiHref('conversation')}">Open AI conversation ${icon('arrow')}</a></div>`;
  const result = state.result ?? state.report;
  if (!result) return '<div class="wh-ai-placeholder"><span class="wh-ai-symbol">' + icon('heart') + '</span><h3>A good day starts with you.</h3><p>Select Find my events to analyze your data and match activities by type, intensity and budget.</p></div>';
  const context = result.recommendationContext;
  if (!context || result.analysis.careGuidance.level !== 'wellness' || context.requiresProfessionalClearance) return `<div class="wh-care"><strong>Event recommendations are paused.</strong><p>${esc(result.analysis.careGuidance.text)}</p><p>Confirm activity restrictions with a qualified professional before planning an event.</p></div>`;
  const matches = recommendHealthEvents(result, getCommunityActivities());
  return `<p class="wh-event-rationale">${esc(context.explanation)}</p>${context.avoid.length ? `<details class="wh-event-restrictions"><summary>Things to keep in mind</summary><ul>${context.avoid.map(item => `<li>${esc(item)}</li>`).join('')}</ul></details>` : ''}
    ${matches.length ? `<div class="wh-health-events">${matches.map(({ activity, reason, demoVenue }) => {
      const date = new Date(activity.startsAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' });
      const price = activity.pricingMode === 'free' ? 'Free' : `฿${activity.priceTHB.toLocaleString('en')}`;
      return `<article class="wh-health-event"><div class="wh-event-topline"><span>${esc(activity.category)}${activity.isDemo ? ' · Demo event' : ''}</span><strong>${esc(price)}</strong></div><h3><a href="#/activity/${encodeURIComponent(activity.id)}">${esc(activity.title)}</a></h3><p class="wh-event-when">${date} ICT · ${esc(activity.format === 'online' ? 'Online' : activity.placeName)}</p><p class="wh-event-match">${icon('heart')}<span>${esc(reason)}</span></p>${demoVenue ? '<p class="wh-caption">Fictional venue · city match unverified</p>' : ''}<a class="wh-text-link" href="#/activity/${encodeURIComponent(activity.id)}">View event ${icon('arrow')}</a></article>`;
    }).join('')}</div><p class="wh-caption">Matched to AI preferences in the existing catalogue. Demo events are fictional; a match does not establish medical suitability.</p>` : '<div class="wh-ai-placeholder"><h3>No suitable catalogue matches yet.</h3><p>No upcoming events match the activity type, known intensity and budget for this snapshot. Try another city or budget, or browse the full catalogue.</p></div>'}
    <a class="wh-text-link" href="#/explore">Browse all events ${icon('arrow')}</a>`;
}

function aiConsent() {
  return `<label class="wh-consent wh-ai-consent"><input type="checkbox" data-consent ${state.consent ? 'checked' : ''} ${state.busy ? 'disabled' : ''}><span>I agree to share this fictional snapshot and conversation with OpenAI for health insights and activity preferences.</span></label>`;
}

function aiNavigation(selected) {
  return `<nav class="wh-ai-feature-nav" aria-label="AI assistant features">${aiEntries.map(entry => `<a href="${aiHref(entry.id)}" ${entry.id === selected ? 'aria-current="page"' : ''}>${icon(entry.glyph)}<span>${entry.short}</span></a>`).join('')}</nav>`;
}

function aiLandingView() {
  return `${pageTitle('Your AI assistant.', 'How can I help you today?')}
    <div class="wh-ai-entrances">${aiEntries.map(entry => `<a class="wh-ai-entry" href="${aiHref(entry.id)}"><span class="wh-ai-entry-icon">${icon(entry.glyph)}</span><div><h2>${entry.title}</h2><p>${entry.copy}</p></div><span class="wh-ai-entry-arrow">${icon('arrow')}</span></a>`).join('')}</div>
    <p class="wh-ai-session">${state.profile ? `${esc(sourceName())} · ${state.profile.daily.length} days ready to use` : 'Choose an option to get started. You can add demo data inside.'}</p>`;
}

function insightsPageView() {
  return `${pageTitle('Health insights.', 'Understand the patterns in your health data.')}${aiConsent()}
    <section class="wh-panel wh-insights-panel wh-ai-feature-panel" aria-label="AI health insights"><div class="wh-ai-section-heading"><h2>Your latest report</h2><button type="button" class="wh-button" data-run-analysis ${state.busy ? 'disabled' : ''}>${state.task === 'report' ? 'Analyzing…' : state.report ? 'Refresh insights' : 'Analyze my data'}${icon('data')}</button></div><div data-insights aria-live="polite" aria-busy="${state.task === 'report'}">${insightsView()}</div></section>`;
}

function eventsPageView() {
  const result = state.result ?? state.report;
  return `${pageTitle('Event recommendations.', 'Activities picked around your health insights and preferences.')}${aiConsent()}
    <section class="wh-panel wh-events-panel wh-ai-feature-panel" aria-label="Events picked for you"><div class="wh-ai-section-heading"><h2>Picked for your day</h2><button type="button" class="wh-button" data-run-analysis ${state.busy ? 'disabled' : ''}>${state.task === 'report' ? 'Finding events…' : result ? 'Refresh matches' : 'Find my events'}${icon('heart')}</button></div><div data-health-events aria-live="polite" aria-busy="${state.busy}">${healthEventsView()}</div></section>`;
}

function conversationPageView() {
  if (!state.profile) return `${pageTitle('Your health assistant.', 'A little support for your health, your day and your next step.')}<section class="wh-empty wh-chat-intro" aria-label="Meet your health assistant">${welcomeView(true)}</section>`;
  const summary = summarizeProfile(state.profile);
  const disabled = state.busy ? 'disabled' : '';
  return `${pageTitle('AI conversation.', 'Talk through your data, your day or your next activity.', '<button type="button" class="wh-text-link" data-clear-chat>New conversation</button>')}${aiConsent()}<div class="wh-chat-layout wh-conversation-layout"><section class="wh-chat-panel" aria-label="AI conversation"><div class="wh-chat-toolbar"><span class="wh-guide-avatar" aria-hidden="true">W</span><div><strong>PICCA DUO health assistant</strong><span data-api-status>${connectionText()}</span></div><span class="wh-mini-badge">Fictional health data</span></div><div class="wh-thread" data-thread role="log" aria-label="Conversation messages" aria-live="polite" aria-busy="${state.busy}">${threadView()}</div><div class="wh-chat-error" data-chat-error role="alert" ${state.chatError ? '' : 'hidden'}>${esc(state.chatError)}${state.retry ? '<button type="button" class="wh-text-link" data-retry>Try again</button>' : ''}</div><form class="wh-composer" data-chat-form><label for="wh-message" class="wh-sr-only">Message your health assistant</label><textarea id="wh-message" rows="2" maxlength="1200" placeholder="Ask about your data or your next activity…" ${disabled}>${esc(state.composer)}</textarea><button type="submit" class="wh-send" aria-label="Send message" ${disabled}>${icon('send')}</button><span class="wh-composer-hint">Use fictional details · Enter to send, Shift + Enter for a new line</span></form><p class="wh-chat-disclaimer">AI can make mistakes. Wellness information, not diagnosis or treatment.</p></section><aside class="wh-chat-sidebar"><section class="wh-panel wh-context"><span class="wh-label">CONVERSATION CONTEXT</span><h2>Your snapshot</h2><p>${esc(sourceName())} · ${summary.recordedDays} ${summary.recordedDays === 1 ? 'day' : 'days'}</p><dl>${summary.metrics.filter(m => m.value !== null).map(m => `<div><dt>${m.label}</dt><dd>${esc(metricValue(m))}</dd></div>`).join('')}</dl><a class="wh-text-link" href="${href('data')}">View your data ${icon('arrow')}</a><details class="wh-activity-prefs"><summary>Activity preferences</summary><label for="wh-city">Where in Thailand?<select id="wh-city" data-preference="city">${['Bangkok', 'Phuket', 'Chiang Mai', 'Anywhere in Thailand'].map(v => opt(v, v, state.profile.preferences.city)).join('')}</select></label><label for="wh-budget">Budget (THB)<input id="wh-budget" type="number" min="0" max="100000" step="1" data-preference="budgetTHB" value="${state.profile.preferences.budgetTHB}" inputmode="numeric"><small>0 means free activities only.</small></label></details></section><section class="wh-panel wh-brief-panel" data-brief>${briefView()}</section><p class="wh-sidebar-note">Your conversation stays in this app session. Clear the demo or reload to start fresh. OpenAI’s own data policies apply.</p>${state.result ? `<details class="wh-call-details"><summary>Response details</summary><p>Provider: ${esc(state.result.meta.provider)}<br>Model: ${esc(state.result.meta.model || 'Not called')}<br>ID: ${esc(state.result.meta.responseId || 'Local safety notice')}</p></details>` : ''}</aside></div>`;
}
function chatView() {
  const section = currentAISection();
  if (!section) return aiLandingView();
  const navigation = aiNavigation(section.id);
  if (!state.profile) return `${navigation}${pageTitle(section.title + '.', 'Add a fictional snapshot to get started.')}<section class="wh-empty wh-chat-intro" aria-label="Meet your health assistant">${welcomeView(true)}</section>`;
  return navigation + ({ insights: insightsPageView, events: eventsPageView, conversation: conversationPageView }[section.id])();
}
function connectionText() { return state.status === 'ready' ? 'OpenAI configured' : state.status === 'missing' ? 'AI connection not configured yet' : state.status === 'offline' ? 'AI connection unavailable' : 'Checking AI connection…'; }
function contentView(view) {
  const aiSection = view === 'chat' && currentAISection();
  return `<div class="wh-topline"><a href="${aiSection ? href('chat') : '#/health'}" class="wh-home-link">${icon(aiSection ? 'back' : 'heart')} ${aiSection ? 'AI assistant' : 'Your health'}</a><span class="wh-mini-badge">Demo session</span>${state.profile ? '<button type="button" class="wh-text-link" data-clear-demo>Clear demo</button>' : ''}</div>${!aiSection && sections.some(s => s.id === view) ? `<nav class="wh-nav" aria-label="Health navigation">${sections.map(s => `<a href="${href(s.id)}" class="${view === s.id ? 'active' : ''}" ${view === s.id ? 'aria-current="page"' : ''}>${icon(s.id)}${s.label}</a>`).join('')}</nav>` : ''}${({ collect: collectView, data: dataView, chat: chatView }[view] ?? homeView)()}<p class="wh-demo-footer">Demo data only · No wearable connection · You choose what to share</p>`;
}
export function renderHealthPage() { return '<section class="well-health" data-health-page></section>'; }

export function mountHealthPage(root) {
  const host = root.querySelector('[data-health-page]');
  const view = window.location.hash.split('/')[2] || 'home';
  let alive = true, version = 0, controller, pendingMessage;
  const statusController = new AbortController();
  function draw() {
    if (!alive) return;
    host.innerHTML = contentView(view); bind();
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
      state.reportError = 'Tick the consent box above before sharing fictional data with OpenAI.';
      draw(); host.querySelector('[data-consent]')?.focus(); return;
    }
    let request;
    const history = state.messages.filter(m => !m.failed && !m.pending).slice(-8).map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
    try { request = validateRequest({ profile: state.profile, consent: { aiProcessing: true }, answers: [], history }); }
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
      if (!response.ok) throw new Error(result.error?.message || 'Health insights could not be generated. Please try again.');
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
    try { request = validateRequest({ profile: state.profile, consent: { aiProcessing: state.consent }, answers: [], history, message }); }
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
    host.querySelectorAll('[data-preference]').forEach(input => input.addEventListener('input', () => {
      state.profile.preferences[input.dataset.preference] = input.dataset.preference === 'budgetTHB' ? (input.value === '' ? null : Number(input.value)) : input.value;
      state.result = null; state.report = null; state.reportError = ''; publishContext(null);
      for (const [selector, render] of [['[data-brief]', briefView], ['[data-insights]', insightsView], ['[data-health-events]', healthEventsView]]) {
        const panel = host.querySelector(selector);
        if (panel) panel.innerHTML = render();
      }
    }));
    host.querySelector('[data-apply]')?.addEventListener('click', () => { if (!state.busy && !state.chatError) { publishContext(state.result.recommendationContext); draw(); } });
    host.querySelector('[data-export]')?.addEventListener('click', () => {
      if (state.busy || state.chatError) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify(state.result.recommendationContext, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = 'wellday-demo-activity-brief.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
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
