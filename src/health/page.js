import { createDemoProfile, personas, sourceLabels } from './data.js';
import { summarizeProfile, validateRequest } from './model.js';

const freshState = () => ({ source: 'whoop_demo', personaId: 'nok', draft: createDemoProfile(), profile: null, metric: 'sleep', consent: false, messages: [], result: null, context: null, composer: '', busy: false, formError: '', chatError: '', retry: null, status: null });
let state = freshState();
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const opt = (value, label, current) => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(label)}</option>`;
const paths = {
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
const sections = [{ id: 'collect', label: 'Collect data' }, { id: 'data', label: 'View data' }, { id: 'chat', label: 'AI conversation' }];
const href = section => `#/health/${section}`;
const sourceName = () => sourceLabels[state.profile?.source ?? state.source];
const sleepText = value => `${Math.floor(Math.round(value) / 60)}h ${Math.round(value) % 60}m`;
const metricValue = m => m.value === null ? 'Not supplied' : m.id === 'sleep' ? sleepText(m.value) : `${m.id === 'steps' ? Math.round(m.value).toLocaleString('en') : m.value}${m.id === 'rhr' ? ' bpm' : m.id === 'recovery' ? '%' : ''}`;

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
      ['chat', 'AI conversation', 'Ask questions and plan what feels right for you.', 'Start a conversation'],
    ].map(([id, title, copy, action]) => `<a class="wh-entrance" href="${href(id)}"><span class="wh-entrance-icon">${icon(id)}</span><h2>${title}</h2><p>${copy}</p><span class="wh-entrance-action">${action}${icon('arrow')}</span></a>`).join('')}</div>
    <div class="wh-session-strip"><span class="wh-status-dot"></span><div><strong>${state.profile ? 'Your demo snapshot is ready' : 'Start with a little context'}</strong><p>${state.profile ? `${esc(sourceName())} · ${state.profile.daily.length} recorded ${state.profile.daily.length === 1 ? 'day' : 'days'}. Your data stays in this session.` : 'All health values are fictional. No device connection is needed.'}</p></div>${state.profile ? `<a href="${href('data')}">View data ${icon('arrow')}</a>` : ''}</div>`;
}

function checkInFields() {
  const c = state.draft.checkIn;
  return `<details class="wh-optional"><summary>How you feel <span>Optional context</span></summary><div class="wh-field-pair"><label for="wh-energy">Energy<select id="wh-energy" data-draft="energy">${['low', 'okay', 'high'].map(v => opt(v, v[0].toUpperCase() + v.slice(1), c.energy)).join('')}</select></label><label for="wh-stress">Stress<select id="wh-stress" data-draft="stress">${['low', 'moderate', 'high'].map(v => opt(v, v[0].toUpperCase() + v.slice(1), c.stress)).join('')}</select></label></div><label for="wh-notes">A little more context<textarea id="wh-notes" data-draft="notes" rows="3" maxlength="1200" placeholder="Use fictional details about your day or goals…">${esc(c.notes)}</textarea></label></details>`;
}
function manualFields() {
  const d = state.draft.daily[0];
  return `<div class="wh-field-pair"><label for="wh-sleep">Sleep (hours)<input id="wh-sleep" type="number" min="0" max="24" step="0.1" data-metric="sleepMinutes" value="${d.sleepMinutes === null ? '' : Math.round(d.sleepMinutes / 6) / 10}" inputmode="decimal"></label><label for="wh-rhr">Resting heart rate (bpm)<input id="wh-rhr" type="number" min="20" max="250" step="1" data-metric="restingHeartRateBpm" value="${d.restingHeartRateBpm ?? ''}" inputmode="numeric"></label><label for="wh-steps">Daily steps<input id="wh-steps" type="number" min="0" max="100000" step="1" data-metric="steps" value="${d.steps ?? ''}" inputmode="numeric"></label><label for="wh-date">Date<input id="wh-date" type="date" data-date value="${esc(d.date)}" required></label></div><p class="wh-caption">Use invented values. Leave anything unknown blank.</p>`;
}
function collectView() {
  const manual = state.source === 'manual';
  return `${pageTitle('Add a little context.', 'Choose a source. You can review everything before talking to AI.')}
    <div class="wh-collect-layout"><div class="wh-panel wh-collect-panel"><h2>Where is your data coming from?</h2><div class="wh-sources" role="group" aria-label="Choose a demo data source">${[['whoop_demo', 'WHOOP', 'watch'], ['apple_demo', 'Apple Health', 'heart'], ['manual', 'Manual entry', 'edit']].map(([id, label, glyph]) => `<button type="button" class="wh-source ${state.source === id ? 'active' : ''}" data-source="${id}" aria-pressed="${state.source === id}">${icon(glyph)}<strong>${label}</strong><span>${state.source === id ? 'Selected' : 'Choose'}</span></button>`).join('')}</div>
    <form data-collect-form novalidate><div class="wh-source-description"><span class="wh-label">${manual ? 'ONE FICTIONAL DAY' : 'DEMO CONNECTION'}</span><h3>${manual ? 'A check-in, at your pace.' : `${state.source === 'whoop_demo' ? 'WHOOP' : 'Apple Health'}, simulated.`}</h3><p>${manual ? 'Add only the details you want to use in this demo.' : 'Load a fictional 30-day snapshot. No sign-in or device permissions.'}</p></div>
    ${manual ? manualFields() : `<label for="wh-persona">Choose a demo person<select id="wh-persona" data-persona>${personas.map(p => opt(p.id, `${p.name} · ${p.label}`, state.personaId)).join('')}</select></label><div class="wh-import-note">${icon('data')}<span>30 daily entries · Sleep, resting heart rate and ${state.source === 'whoop_demo' ? 'recovery' : 'steps'}</span></div>`}
    ${checkInFields()}<p class="wh-error" role="alert" ${state.formError ? '' : 'hidden'}>${esc(state.formError)}</p><div class="wh-form-actions"><button class="wh-button" type="submit">${manual ? 'Save manual entry' : 'Load demo data'}${icon('arrow')}</button><span>AI is used only when you send a message.</span></div></form></div>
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
  const valueLabel = value => active.id === 'sleep' ? sleepText(value) : `${value}${active.id === 'rhr' ? ' bpm' : active.id === 'recovery' ? '%' : ''}`;
  return `<div class="wh-chart-top"><h2>Your ${active.label.toLowerCase()} over time</h2><div class="wh-chart-tabs" role="group" aria-label="Choose a metric">${metrics.map(m => `<button type="button" data-chart="${m.id}" aria-pressed="${m.id === active.id}" class="${m.id === active.id ? 'active' : ''}">${m.id === 'rhr' ? 'Heart rate' : m.id === 'recovery' ? 'Recovery' : m.label}</button>`).join('')}</div></div><div class="wh-chart-range"><span>${esc(valueLabel(max))}</span><span>Recorded values · not a clinical score</span></div><svg class="wh-trend-chart" viewBox="0 0 760 200" role="img" aria-label="${esc(active.label)} across ${values.length} fictional days, from ${esc(valueLabel(values[0][active.key]))} to ${esc(valueLabel(values.at(-1)[active.key]))}"><path d="M16 40H744M16 102H744M16 165H744" fill="none" stroke="currentColor" class="wh-chart-grid"/><polygon points="16,195 ${line} 744,195" class="wh-chart-area"/><polyline points="${line}" fill="none" class="wh-chart-line"/>${coords.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3" class="wh-chart-point"><title>${values[i].date}: ${esc(valueLabel(values[i][active.key]))}</title></circle>`).join('')}</svg><div class="wh-chart-dates"><span>${summary.startDate}</span><span>${esc(valueLabel(min))}–${esc(valueLabel(max))}</span><span>${summary.endDate}</span></div>`;
}
function dataView() {
  if (!state.profile) return `${pageTitle('Your health snapshot.', 'A clear view of the data you choose to add.')}${empty('No data to view yet.', 'Choose a demo source or add a fictional manual entry to get started.')}`;
  const summary = summarizeProfile(state.profile);
  return `${pageTitle('Your health snapshot.', `${esc(sourceName())} · ${summary.startDate} to ${summary.endDate}`, linkButton('collect', 'Change data', true))}<div class="wh-metric-row">${summary.metrics.filter(m => m.value !== null).map(m => `<article class="wh-stat"><span>${m.label}</span><strong>${esc(metricValue(m))}</strong><small>${m.samples} ${m.samples === 1 ? 'reading' : 'readings'} in the final ${summary.recentDays} ${summary.recentDays === 1 ? 'day' : 'days'}</small></article>`).join('')}</div><section class="wh-panel wh-chart-panel" data-chart-panel>${chartView(summary)}</section><div class="wh-data-bottom"><section class="wh-panel wh-checkin"><span class="wh-label">THE REST OF THE PICTURE</span><h2>How the day feels.</h2><div class="wh-tags"><span>Energy · ${esc(state.profile.checkIn.energy)}</span><span>Stress · ${esc(state.profile.checkIn.stress)}</span></div><p>${esc(state.profile.checkIn.notes) || 'No extra context added.'}</p></section><aside class="wh-data-invite"><span class="wh-entrance-icon">${icon('chat')}</span><h2>Want to talk it through?</h2><p>Ask AI about these patterns, or what to consider before choosing an activity.</p>${linkButton('chat', 'Open AI conversation')}</aside></div><details class="wh-records"><summary>View all ${summary.recordedDays} daily ${summary.recordedDays === 1 ? 'record' : 'records'}</summary><div class="wh-table-scroll" tabindex="0" role="region" aria-label="Fictional daily health records"><table><thead><tr><th>Date</th><th>Sleep (min)</th><th>Resting HR (bpm)</th><th>Steps</th><th>Recovery (%)</th></tr></thead><tbody>${state.profile.daily.map(d => `<tr><td>${d.date}</td><td>${d.sleepMinutes ?? '—'}</td><td>${d.restingHeartRateBpm ?? '—'}</td><td>${d.steps ?? '—'}</td><td>${d.recoveryPercent ?? '—'}</td></tr>`).join('')}</tbody></table></div><p class="wh-caption">— means not supplied. These fictional records are not a diagnosis.</p></details>`;
}

function evidenceLabel(result, id) {
  if (id === 'checkIn') return 'Fictional check-in';
  if (id === 'answers' || id === 'conversation') return 'Conversation';
  const metric = result.evidence.metrics.find(m => m.id === id);
  return metric ? `${metric.label}: ${metricValue(metric)}` : id;
}
function assistantMessage(message, isLast) {
  const r = message.result, a = r.analysis;
  const urgent = a.careGuidance.level === 'urgent';
  return `<article class="wh-message assistant ${urgent ? 'urgent' : ''}"><span class="wh-guide-avatar" aria-hidden="true">W</span><div class="wh-message-body"><span class="wh-message-name">${r.meta.provider === 'safety_guard' ? 'Local safety notice' : 'WellDay guide'}</span><p>${esc(a.summary)}</p>${a.suggestions.length ? `<ul>${a.suggestions.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}${a.observations.length ? `<details class="wh-data-notes"><summary>What this is based on</summary>${a.observations.map(o => `<div><strong>${esc(o.title)}</strong><p>${esc(o.explanation)}</p><small>${o.evidenceIds.map(id => esc(evidenceLabel(r, id))).join(' · ')}</small></div>`).join('')}</details>` : ''}${a.careGuidance.level !== 'wellness' ? `<div class="wh-care"><strong>${urgent ? 'Pause activity planning' : 'A professional can help'}</strong><p>${esc(a.careGuidance.text)}</p>${urgent ? '<a href="tel:1669">Thailand medical emergencies: 1669</a>' : ''}</div>` : ''}${a.followUpQuestions.map((q, i) => `<div class="wh-followup"><p>${esc(q.question)}</p>${isLast ? `<div class="wh-reply-options">${q.options.map((answer, j) => `<button type="button" data-answer="${i}" data-option="${j}">${esc(answer)}</button>`).join('')}</div>` : ''}</div>`).join('')}</div></article>`;
}
function threadView() {
  if (!state.messages.length) return `<div class="wh-chat-welcome"><span class="wh-welcome-mark">${icon('chat')}</span><h2>A little clarity.<br>A thoughtful next step.</h2><p>Ask about your demo data, how you feel, or the kind of activity you have in mind.</p><div class="wh-starters">${['Help me understand my data', 'What should I consider before an activity?', 'I’d like a relaxing day in Thailand'].map(p => `<button type="button" data-starter="${esc(p)}">${esc(p)}${icon('arrow')}</button>`).join('')}</div></div>`;
  return state.messages.map((m, i) => m.role === 'user' ? `<article class="wh-message user"><div class="wh-user-message"><p>${esc(m.content)}</p>${m.failed ? '<small>Not sent</small>' : ''}</div></article>` : assistantMessage(m, i === state.messages.length - 1)).join('') + (state.busy ? '<div class="wh-thinking" role="status"><span class="wh-guide-avatar" aria-hidden="true">W</span><span>Thinking through your demo data<span class="wh-dots" aria-hidden="true">…</span></span></div>' : '');
}
function briefView() {
  const c = state.result?.recommendationContext;
  if (!c) return '<div class="wh-brief-empty"><h3>Your activity brief</h3><p>Relevant activity preferences will appear here after your conversation.</p></div>';
  return `<div class="wh-brief"><span class="wh-label">FROM YOUR CONVERSATION</span><h3>Your activity brief</h3><p>${esc(c.explanation)}</p><div class="wh-tags">${c.interestTags.map(t => `<span>${esc(t)}</span>`).join('')}</div><dl><div><dt>Intensity</dt><dd>${esc(c.preferredIntensity)}</dd></div><div><dt>Budget</dt><dd>${c.budgetTHB === 0 ? 'Free only' : `Up to ฿${c.budgetTHB.toLocaleString('en')}`}</dd></div></dl>${c.requiresProfessionalClearance ? '<p class="wh-clearance">Check activity restrictions with a qualified professional first.</p>' : ''}${c.avoid.length ? `<details><summary>Things to consider</summary><ul>${c.avoid.map(item => `<li>${esc(item)}</li>`).join('')}</ul></details>` : ''}<button class="wh-button" type="button" data-apply ${state.busy ? 'disabled' : ''}>${state.context ? 'Preferences applied' : 'Use activity preferences'}${icon('arrow')}</button><button class="wh-text-link" type="button" data-export>Export brief</button><p class="wh-caption" role="status">${state.context ? 'Ready for activity matching. All activities remain available.' : 'Review these preferences before applying them.'}</p></div>`;
}
function chatView() {
  if (!state.profile) return `${pageTitle('AI conversation.', 'A dedicated space to make sense of your day.')}${empty('Give the conversation some context.', 'Add fictional health data first, then choose what to share with AI.')}`;
  const summary = summarizeProfile(state.profile);
  const disabled = state.busy ? 'disabled' : '';
  return `${pageTitle('Let’s talk it through.', 'A conversation about your data, your day and what comes next.', '<button type="button" class="wh-text-link" data-clear-chat>New conversation</button>')}<div class="wh-chat-layout"><section class="wh-chat-panel" aria-label="AI conversation"><div class="wh-chat-toolbar"><span class="wh-guide-avatar" aria-hidden="true">W</span><div><strong>WellDay guide</strong><span data-api-status>${connectionText()}</span></div><span class="wh-mini-badge">Fictional health data</span></div><div class="wh-thread" data-thread role="log" aria-label="Conversation messages" aria-live="polite" aria-busy="${state.busy}">${threadView()}</div><div class="wh-chat-error" data-chat-error role="alert" ${state.chatError ? '' : 'hidden'}>${esc(state.chatError)}${state.retry ? '<button type="button" class="wh-text-link" data-retry>Try again</button>' : ''}</div><form class="wh-composer" data-chat-form><label for="wh-message" class="wh-sr-only">Message the AI guide</label><textarea id="wh-message" rows="2" maxlength="1200" placeholder="Ask about your data or your next activity…" ${disabled}>${esc(state.composer)}</textarea><button type="submit" class="wh-send" aria-label="Send message" ${disabled}>${icon('send')}</button><span class="wh-composer-hint">Use fictional details · Enter to send, Shift + Enter for a new line</span></form><label class="wh-consent"><input type="checkbox" data-consent ${state.consent ? 'checked' : ''} ${disabled}><span>I agree to share this fictional snapshot and conversation with OpenAI.</span></label><p class="wh-chat-disclaimer">AI can make mistakes. Wellness information, not diagnosis or treatment.</p></section><aside class="wh-chat-sidebar"><section class="wh-panel wh-context"><span class="wh-label">CONVERSATION CONTEXT</span><h2>Your snapshot</h2><p>${esc(sourceName())} · ${summary.recordedDays} ${summary.recordedDays === 1 ? 'day' : 'days'}</p><dl>${summary.metrics.filter(m => m.value !== null).map(m => `<div><dt>${m.label}</dt><dd>${esc(metricValue(m))}</dd></div>`).join('')}</dl><a class="wh-text-link" href="${href('data')}">View your data ${icon('arrow')}</a><details class="wh-activity-prefs"><summary>Activity preferences</summary><label for="wh-city">Where in Thailand?<select id="wh-city" data-preference="city">${['Bangkok', 'Phuket', 'Chiang Mai', 'Anywhere in Thailand'].map(v => opt(v, v, state.profile.preferences.city)).join('')}</select></label><label for="wh-budget">Budget (THB)<input id="wh-budget" type="number" min="0" max="100000" step="1" data-preference="budgetTHB" value="${state.profile.preferences.budgetTHB}" inputmode="numeric"><small>0 means free activities only.</small></label></details></section><section class="wh-panel wh-brief-panel" data-brief>${briefView()}</section><p class="wh-sidebar-note">Your conversation stays in this app session. Clear the demo or reload to start fresh. OpenAI’s own data policies apply.</p>${state.result ? `<details class="wh-call-details"><summary>Response details</summary><p>Provider: ${esc(state.result.meta.provider)}<br>Model: ${esc(state.result.meta.model || 'Not called')}<br>ID: ${esc(state.result.meta.responseId || 'Local safety notice')}</p></details>` : ''}</aside></div>`;
}
function connectionText() { return state.status === 'ready' ? 'OpenAI configured' : state.status === 'missing' ? 'AI connection not configured yet' : state.status === 'offline' ? 'AI connection unavailable' : 'Checking AI connection…'; }
function contentView(view) {
  return `<div class="wh-topline"><a href="#/health" class="wh-home-link">${icon('heart')} Your health</a><span class="wh-mini-badge">Demo session</span>${state.profile ? '<button type="button" class="wh-text-link" data-clear-demo>Clear demo</button>' : ''}</div>${sections.some(s => s.id === view) ? `<nav class="wh-nav" aria-label="Health navigation">${sections.map(s => `<a href="${href(s.id)}" class="${view === s.id ? 'active' : ''}" ${view === s.id ? 'aria-current="page"' : ''}>${icon(s.id)}${s.label}</a>`).join('')}</nav>` : ''}${({ collect: collectView, data: dataView, chat: chatView }[view] ?? homeView)()}<p class="wh-demo-footer">Demo data only · No wearable connection · You choose what to share</p>`;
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
    if (thread) thread.scrollTop = thread.scrollHeight;
  }
  function chatError(message) { state.chatError = message; draw(); }
  function newDraft() {
    state.draft = createDemoProfile(state.personaId, state.source);
    if (state.source === 'manual') state.draft.daily = [{ date: '2026-11-28', sleepMinutes: 390, restingHeartRateBpm: 68, steps: 5500, recoveryPercent: null }];
    state.formError = '';
  }
  function stop() {
    version++; controller?.abort(); state.busy = false;
    if (pendingMessage?.pending) {
      pendingMessage.pending = false; pendingMessage.failed = true;
      state.retry = pendingMessage.content; state.composer = pendingMessage.content;
      state.chatError = 'The message was cancelled. You can resend it when you are ready.';
    }
  }
  async function send(message = state.composer, retry = false) {
    message = message.trim();
    if (state.busy || !message) return;
    if (!state.consent) { chatError('Tick the consent box before sharing fictional data with OpenAI.'); host.querySelector('[data-consent]')?.focus(); return; }
    let request;
    const history = state.messages.filter(m => !m.failed && !m.pending).slice(-8).map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
    try { request = validateRequest({ profile: state.profile, consent: { aiProcessing: state.consent }, answers: [], history, message }); }
    catch (error) { chatError(error.message); return; }
    state.chatError = ''; state.retry = null;
    if (state.context) publishContext(null);
    if (!retry) state.messages.push({ role: 'user', content: message, pending: true });
    pendingMessage = state.messages.at(-1);
    pendingMessage.failed = false; pendingMessage.pending = true;
    state.busy = true; state.composer = '';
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
    } finally { clearTimeout(timer); if (alive && thisVersion === version) { state.busy = false; draw(); } }
  }
  function bind() {
    host.querySelectorAll('[data-source]').forEach(button => button.addEventListener('click', () => { state.source = button.dataset.source; newDraft(); draw(); }));
    host.querySelector('[data-persona]')?.addEventListener('change', event => { state.personaId = event.target.value; newDraft(); draw(); });
    host.querySelectorAll('[data-draft], [data-metric], [data-date]').forEach(input => input.addEventListener('input', () => {
      if (input.dataset.metric) { const v = input.value === '' ? null : Number(input.value); state.draft.daily[0][input.dataset.metric] = v === null ? null : input.dataset.metric === 'sleepMinutes' ? Math.round(v * 60) : v; }
      else if (input.hasAttribute('data-date')) state.draft.daily[0].date = input.value;
      else state.draft.checkIn[input.dataset.draft] = input.value;
    }));
    host.querySelector('[data-collect-form]')?.addEventListener('submit', event => {
      event.preventDefault();
      try {
        // Pure local validation; this does not set AI consent or send a request.
        const normalized = validateRequest({ profile: state.draft, consent: { aiProcessing: true }, answers: [] }).profile;
        state.profile = structuredClone(normalized); state.consent = false; clearConversation(); state.formError = ''; window.location.hash = '/health/data';
      } catch (error) { state.formError = error.message; draw(); }
    });
    host.querySelectorAll('[data-chart]').forEach(button => button.addEventListener('click', () => { state.metric = button.dataset.chart; draw(); }));
    host.querySelector('#wh-message')?.addEventListener('input', event => { state.composer = event.target.value; });
    host.querySelector('#wh-message')?.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); send(); } });
    host.querySelector('[data-chat-form]')?.addEventListener('submit', event => { event.preventDefault(); send(); });
    host.querySelector('[data-consent]')?.addEventListener('change', event => { state.consent = event.target.checked; if (!state.consent) { clearConversation(); draw(); } });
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
      state.result = null; publishContext(null);
      host.querySelector('[data-brief]').innerHTML = briefView();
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
