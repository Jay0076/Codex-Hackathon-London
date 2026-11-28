import { createDemoProfile, personas, sourceLabels } from './data.js';
import { summarizeProfile, validateRequest } from './model.js';

const initialState = () => ({ source: 'whoop_demo', personaId: 'nok', profile: createDemoProfile(), consent: false, result: null, answers: [], working: false, error: '', context: null, status: null });
let state = initialState();
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const selected = (a, b) => a === b ? 'selected' : '';
const sleepValue = minutes => `${Math.floor(Math.round(minutes) / 60)}<small>h</small> ${Math.round(minutes) % 60}<small>m</small>`;
const option = (value, label, current) => `<option value="${escape(value)}" ${selected(value, current)}>${escape(label)}</option>`;
const icon = (name) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({ watch: '<rect x="6" y="5" width="12" height="14" rx="4"/><path d="m9 5 1-4h4l1 4M9 19l1 4h4l1-4M9 12h2l1-3 2 6 1-3"/>', heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>', edit: '<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14z"/>', spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>' })[name]}</svg>`;

/** In-memory integration surface; call only after the user explicitly applies an activity brief. */
export function getHealthRecommendationContext() { return state.context ? structuredClone(state.context) : null; }
function publishContext(value) {
  state.context = value ? structuredClone(value) : null;
  window.dispatchEvent(new CustomEvent('health-profile:updated', { detail: getHealthRecommendationContext() }));
}

function sparkline(profile, metric) {
  const values = profile.daily.map(d => d[metric.key]).filter(v => v !== null && v !== undefined);
  if (values.length < 2) return '<div class="health-chart-empty">One entry · no trend yet</div>';
  const min = Math.min(...values), range = Math.max(...values) - min || 1;
  const points = values.map((v, i) => `${(i / (values.length - 1) * 160 + 2).toFixed(1)},${(34 - (v - min) / range * 28).toFixed(1)}`).join(' ');
  return `<svg class="health-sparkline" viewBox="0 0 164 40" role="img" aria-label="${escape(metric.label)} trend across ${profile.daily.length} fictional days; descriptive only"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function metricsView() {
  const summary = summarizeProfile(state.profile);
  return `<div class="health-data-top"><div><span class="health-kicker">YOUR DEMO SNAPSHOT</span><h2>${state.source === 'manual' ? 'A check-in, in your words.' : 'A little context goes a long way.'}</h2></div><span class="health-pill">${summary.recordedDays} ${summary.recordedDays === 1 ? 'entry' : 'days'}</span></div>
    <p class="health-fine">${escape(sourceLabels[state.source])} · ${summary.startDate} to ${summary.endDate}. ${summary.recordedDays > 1 ? 'Cards show available readings from the final 7 calendar days.' : 'A single fictional day, not a trend.'}</p>
    <div class="health-metrics">${summary.metrics.filter(m => m.value !== null).map(m => `<div class="health-metric"><span>${m.label}</span><strong>${m.id === 'sleep' ? sleepValue(m.value) : `${m.id === 'steps' ? Math.round(m.value).toLocaleString('en') : m.value}<small>${m.id === 'rhr' ? 'bpm' : m.id === 'recovery' ? '%' : 'steps'}</small>`}</strong>${sparkline(state.profile, m)}<small>${m.samples} ${m.samples === 1 ? 'reading' : 'readings'}${m.delta === null ? ' · no comparison' : ` · ${m.delta > 0 ? '+' : ''}${m.delta} ${m.unit.split(' /')[0]} vs earlier readings`}</small></div>`).join('')}</div>
    <p class="health-fine">Fictional values, not device readings. Trends are descriptive and do not establish a diagnosis.</p>`;
}

function manualView() {
  const d = state.profile.daily[0];
  return `<fieldset class="health-manual"><legend>Enter fictional values</legend><p class="health-fine">Leave unknown metrics blank. Use invented values for this demo.</p><div class="health-fields">
    <label for="health-sleep">Sleep (hours)<input id="health-sleep" data-metric="sleepMinutes" type="number" min="0" max="24" step="0.1" value="${d.sleepMinutes === null ? '' : d.sleepMinutes / 60}" inputmode="decimal"></label>
    <label for="health-rhr">Resting heart rate (bpm)<input id="health-rhr" data-metric="restingHeartRateBpm" type="number" min="20" max="250" step="1" value="${d.restingHeartRateBpm ?? ''}" inputmode="numeric"></label>
    <label for="health-steps">Daily steps<input id="health-steps" data-metric="steps" type="number" min="0" max="100000" step="1" value="${d.steps ?? ''}" inputmode="numeric"></label>
    <label for="health-date">Demo date<input id="health-date" data-date type="date" value="${escape(d.date)}" required></label>
    </div></fieldset>`;
}

function questionView() {
  const questions = state.result?.analysis.followUpQuestions ?? [];
  if (!questions.length) return '';
  return `<section class="health-followups"><div class="health-section-heading"><span class="health-step">02</span><div><span class="health-kicker">LET’S MAKE THIS MORE PERSONAL</span><h2>A few things worth asking.</h2></div></div><p class="health-fine">Optional. Answer in the fictional person’s voice to refine the activity brief.</p>${questions.map((q, i) => `<div class="health-question"><label for="health-answer-${i}">${escape(q.question)}</label><textarea id="health-answer-${i}" data-answer="${i}" rows="2" maxlength="600" placeholder="Add a fictional answer…">${escape(state.answers[i]?.answer)}</textarea><div class="health-answer-options">${q.options.map((answer, j) => `<button type="button" class="health-chip" data-quick-answer="${i}" data-option="${j}">${escape(answer)}</button>`).join('')}</div></div>`).join('')}<button class="health-button secondary" type="button" data-refine>Update with my answers ${icon('spark')}</button></section>`;
}

function resultView() {
  const result = state.result;
  if (!result) return `<div class="health-result-placeholder"><span class="health-ai-icon">${icon('spark')}</span><div><h2>Context first. Thoughtful next steps.</h2><p>Your AI explanation, follow-up questions and activity brief will appear here.</p></div></div>`;
  const { analysis: a, meta, evidence, recommendationContext: context } = result;
  const urgent = a.careGuidance.level === 'urgent';
  const evidenceLabel = id => id === 'checkIn' ? 'Your fictional check-in' : id === 'answers' ? 'Your follow-up answers' : (() => { const m = evidence.metrics.find(m => m.id === id); return m ? `${m.label}: ${m.value} ${m.unit}` : id; })();
  return `<div class="health-analysis ${urgent ? 'health-urgent' : ''}">
    <div class="health-section-heading"><span class="health-step">01</span><div><span class="health-kicker">${meta.provider === 'openai' ? 'REAL AI · FICTIONAL INPUT' : 'ACTIVITY PLANNING PAUSED'}</span><h2 tabindex="-1" data-result-heading>${urgent ? 'Put care first.' : 'Here’s what stands out.'}</h2></div><span class="health-pill">${meta.provider === 'openai' ? 'OpenAI response' : 'Local safety check'}</span></div>
    <p class="health-summary">${escape(a.summary)}</p>
    <div class="health-observations">${a.observations.map(o => `<article><h3>${escape(o.title)}</h3><p>${escape(o.explanation)}</p><div class="health-evidence">${o.evidenceIds.map(id => `<span>${escape(evidenceLabel(id))}</span>`).join('')}</div></article>`).join('')}</div>
    ${a.suggestions.length ? `<div class="health-next"><h3>Small next steps</h3><ul>${a.suggestions.map(s => `<li>${escape(s)}</li>`).join('')}</ul></div>` : ''}
    <aside class="health-care ${urgent ? 'urgent' : ''}"><strong>${urgent ? 'Seek urgent help if symptoms are happening now' : a.careGuidance.level === 'professional_review' ? 'Check with a qualified professional' : 'A wellness perspective'}</strong><p>${escape(a.careGuidance.text)}</p>${urgent ? '<p>In Thailand: <a href="tel:1669">1669 emergency medical services</a>. This prototype is not a triage service.</p>' : ''}</aside>
    ${questionView()}
    ${context ? `<section class="health-brief"><div class="health-section-heading"><span class="health-step">03</span><div><span class="health-kicker">YOUR THAILAND ACTIVITY BRIEF</span><h2>Make room for your kind of well.</h2></div></div><p>${escape(context.explanation)}</p><div class="health-tags">${context.interestTags.map(tag => `<span>${escape(tag)}</span>`).join('')}</div><dl><div><dt>Location</dt><dd>${escape(context.city)}</dd></div><div><dt>Budget</dt><dd>${context.budgetTHB === 0 ? 'Free options only' : `Up to ฿${context.budgetTHB.toLocaleString('en')}`}</dd></div><div><dt>Intensity</dt><dd>${escape(context.preferredIntensity)}</dd></div></dl>${context.requiresProfessionalClearance ? '<p class="health-clearance">Discuss restrictions with a qualified professional before choosing physical activities.</p>' : ''}${context.avoid.length ? `<p class="health-fine"><strong>Consider avoiding:</strong> ${context.avoid.map(escape).join(' · ')}</p>` : ''}<div class="health-brief-actions"><button class="health-button" type="button" data-apply>${state.context ? 'Activity brief applied' : 'Use this activity brief'} <span aria-hidden="true">→</span></button><button class="health-button secondary" type="button" data-download>Export activity brief</button><a class="health-text-link" href="#/explore">Browse all activities</a></div><p class="health-fine">This brief describes preferences, not a booking or confirmation that an activity is safe for you.</p><p role="status" class="health-applied">${state.context ? 'Your activity preferences are ready. You can still browse every activity.' : ''}</p></section>` : ''}
    <details class="health-call-details"><summary>Analysis details</summary><dl><div><dt>Provider</dt><dd>${escape(meta.provider)}</dd></div><div><dt>Model</dt><dd>${escape(meta.model ?? 'Not called')}</dd></div><div><dt>Response ID</dt><dd>${escape(meta.responseId ?? 'No AI request')}</dd></div><div><dt>Completed</dt><dd>${escape(meta.generatedAt)}</dd></div></dl></details>
    <p class="health-fine">AI can make mistakes. This demo offers wellness information and activity preferences, not medical diagnosis or treatment.</p>
    </div>`;
}

function contentView() {
  const p = state.profile;
  return `<div class="health-hero"><div><div class="eyebrow"><span class="eyebrow-line"></span>A LITTLE CONTEXT. A BETTER NEXT STEP.</div><h1>Listen to your body.<br><em>Find your kind of well.</em></h1><p class="hero-copy">Explore a fictional health snapshot, ask AI what it means, and shape a more thoughtful day in Thailand.</p></div><div class="health-hero-note">${icon('heart')}<span>Demo health data.<br><strong>Real AI conversation.</strong></span></div></div>
    <div class="health-demo-note"><span class="health-pill">HACKATHON DEMO</span><p>Every health value here is fictional. No wearable connection or device permission is used. Please enter invented details only.</p></div>
    <fieldset class="health-controls" ${state.working ? 'disabled' : ''}>
    <legend class="health-sr-only">Demo health inputs</legend>
    <div class="health-sources" role="group" aria-label="Choose a demo data source">${[['whoop_demo', 'WHOOP', '30 days of synthetic wearable data', 'watch'], ['apple_demo', 'Apple Health', '30 days of synthetic health data', 'heart'], ['manual', 'Fill it in', 'A fictional check-in, at your pace', 'edit']].map(([id, title, subtitle, glyph]) => `<button class="health-source ${state.source === id ? 'active' : ''}" aria-pressed="${state.source === id}" type="button" data-health-source="${id}"><span class="health-source-icon">${icon(glyph)}</span><span><strong>${title}</strong><small>${subtitle}</small></span><span class="health-source-check" aria-hidden="true">${state.source === id ? '✓' : '+'}</span></button>`).join('')}</div>
    <div class="health-workspace"><section class="health-panel"><div class="health-persona-row"><label for="health-persona">${state.source === 'manual' ? 'Start with a fictional scenario' : 'Meet a demo person'}</label><select id="health-persona" data-persona>${personas.map(person => option(person.id, `${person.name} · ${person.label}`, state.personaId)).join('')}</select></div>${state.source === 'manual' ? manualView() : ''}<div data-metrics>${metricsView()}</div></section>
    <section class="health-panel health-checkin"><span class="health-kicker">BEYOND THE NUMBERS</span><h2>How does the day feel?</h2><div class="health-fields"><label for="health-energy">Energy<select id="health-energy" data-field="energy">${['low', 'okay', 'high'].map(v => option(v, v === 'okay' ? 'Okay' : v[0].toUpperCase() + v.slice(1), p.checkIn.energy)).join('')}</select></label><label for="health-stress">Stress<select id="health-stress" data-field="stress">${['low', 'moderate', 'high'].map(v => option(v, v[0].toUpperCase() + v.slice(1), p.checkIn.stress)).join('')}</select></label></div><label for="health-notes">Anything else on your mind?<textarea id="health-notes" data-field="notes" maxlength="1200" rows="4" placeholder="Invent a little context: sleep, discomfort, goals or restrictions…">${escape(p.checkIn.notes)}</textarea></label><div class="health-fields"><label for="health-city">Where in Thailand?<select id="health-city" data-field="city">${['Bangkok', 'Phuket', 'Chiang Mai', 'Anywhere in Thailand'].map(v => option(v, v, p.preferences.city)).join('')}</select></label><label for="health-budget">Budget (THB)<input id="health-budget" data-field="budgetTHB" type="number" min="0" max="100000" step="1" value="${p.preferences.budgetTHB}" inputmode="numeric"><small>0 means free options only</small></label></div></section></div>
    <div class="health-consent-row"><label class="health-consent"><input type="checkbox" data-ai-consent ${state.consent ? 'checked' : ''}><span><strong>I agree to send this fictional profile to OpenAI.</strong><small>Only when I request analysis. This app keeps the session in memory; reset or reload to clear it. OpenAI’s own API data policies apply.</small></span></label><a class="health-text-link" href="#/explore" data-skip-health>Continue without health data</a></div>
    </fieldset>
    <div class="health-action-row"><button class="health-button" type="button" data-analyze ${state.working ? 'disabled' : ''}>${state.working ? '<span class="health-spinner" aria-hidden="true"></span> Reading your demo story…' : `Ask AI to make sense of it ${icon('spark')}`}</button><button class="health-button secondary" type="button" data-reset>Reset demo</button><span class="health-api-status" data-api-status></span></div>
    <div class="health-error" role="alert" data-health-error ${state.error ? '' : 'hidden'}>${escape(state.error)}</div><p class="health-request-status" role="status" aria-live="polite" data-request-status>${state.working ? 'Contacting OpenAI. You can cancel by resetting the demo.' : ''}</p>
    <section class="health-result" data-health-result aria-busy="${state.working}">${resultView()}</section>`;
}

export function renderHealthPage() { return '<section class="page-wrap health-page" data-health-page></section>'; }

export function mountHealthPage(root) {
  const host = root.querySelector('[data-health-page]');
  let alive = true, controller, requestId = 0;
  const statusController = new AbortController();
  function draw() {
    if (!alive) return;
    host.innerHTML = contentView(); bind(); renderStatus();
    host.querySelectorAll('[data-health-result] button, [data-health-result] textarea').forEach(input => { input.disabled = state.working; });
  }
  function renderStatus() {
    const status = host.querySelector('[data-api-status]');
    if (status) status.textContent = state.status === null ? 'Checking AI connection…' : state.status === 'ready' ? 'OpenAI configured · ready to analyze' : state.status === 'missing' ? 'OpenAI key setup needed' : 'Start the Node server to enable AI';
  }
  function showError(message) {
    state.error = message;
    const box = host.querySelector('[data-health-error]');
    box.textContent = message; box.hidden = !message;
  }
  function invalidate() {
    state.result = null; state.answers = []; state.error = '';
    if (state.context) publishContext(null);
    host.querySelector('[data-health-result]').innerHTML = resultView();
    showError('');
  }
  function collectAnswers() {
    return (state.result?.analysis.followUpQuestions ?? []).map((q, i) => ({ question: q.question, answer: host.querySelector(`[data-answer="${i}"]`)?.value.trim() ?? '' })).filter(a => a.answer);
  }
  async function run(refine = false) {
    if (state.working) return;
    if (!state.consent) { showError('Please tick the consent box before sending fictional data to OpenAI.'); host.querySelector('[data-ai-consent]').focus(); return; }
    const answers = refine ? collectAnswers() : [];
    if (refine && !answers.length) { showError('Add at least one fictional answer, or use the current activity brief.'); return; }
    let request;
    try { request = validateRequest({ profile: state.profile, consent: { aiProcessing: state.consent }, answers }); }
    catch (error) { showError(error.message); return; }
    state.working = true; state.error = '';
    if (state.context) publishContext(null);
    const thisRequest = ++requestId;
    const requestController = new AbortController(); controller = requestController;
    const timeout = setTimeout(() => requestController.abort(), 32000);
    draw();
    try {
      const response = await fetch('/api/health/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal: requestController.signal });
      const result = await response.json().catch(() => { throw new Error('Start the Node server to enable the AI endpoint.'); });
      if (!response.ok) throw new Error(result.error?.message ?? 'AI analysis could not finish. Please try again.');
      if (!alive || thisRequest !== requestId) return;
      state.result = result; state.answers = [];
    } catch (error) {
      if (!alive || thisRequest !== requestId) return;
      state.error = (error.name === 'AbortError' ? 'The request timed out. Your input is still here; try again.' : error.message || 'Could not reach the AI server.') + (state.result ? ' The previous analysis is shown below.' : '');
    } finally {
      clearTimeout(timeout);
      if (alive && thisRequest === requestId) { state.working = false; draw(); if (state.result && !state.error) host.querySelector('[data-result-heading]')?.focus({ preventScroll: true }); }
    }
  }
  function reset() {
    requestId++; controller?.abort();
    publishContext(null); const status = state.status; state = initialState(); state.status = status;
    draw();
  }
  function bind() {
    host.querySelectorAll('[data-health-source]').forEach(button => button.addEventListener('click', () => {
      invalidate(); state.source = button.dataset.healthSource;
      state.profile = createDemoProfile(state.personaId, state.source);
      if (state.source === 'manual') state.profile.daily = [{ date: '2026-11-28', sleepMinutes: 390, restingHeartRateBpm: 68, steps: 5500, recoveryPercent: null }];
      draw();
    }));
    host.querySelector('[data-persona]').addEventListener('change', event => {
      invalidate(); state.personaId = event.target.value; state.profile = createDemoProfile(state.personaId, state.source);
      if (state.source === 'manual') state.profile.daily = [{ ...state.profile.daily.at(-1), date: '2026-11-28', recoveryPercent: null, steps: state.personaId === 'ploy' ? 10000 : 4000 }];
      draw();
    });
    host.querySelectorAll('[data-field], [data-metric], [data-date]').forEach(input => input.addEventListener('input', () => {
      invalidate();
      if (input.dataset.metric) { const value = input.value === '' ? null : Number(input.value); state.profile.daily[0][input.dataset.metric] = value === null ? null : input.dataset.metric === 'sleepMinutes' ? Math.round(value * 60) : value; }
      else if (input.hasAttribute('data-date')) { state.profile.daily[0].date = input.value; }
      else if (['city', 'budgetTHB'].includes(input.dataset.field)) state.profile.preferences[input.dataset.field] = input.dataset.field === 'budgetTHB' ? (input.value === '' ? null : Number(input.value)) : input.value;
      else state.profile.checkIn[input.dataset.field] = input.value;
      if (!input.hasAttribute('data-date') || input.value) host.querySelector('[data-metrics]').innerHTML = metricsView();
    }));
    host.querySelector('[data-ai-consent]').addEventListener('change', event => { state.consent = event.target.checked; if (!state.consent) invalidate(); });
    host.querySelector('[data-analyze]').addEventListener('click', () => run());
    host.querySelector('[data-refine]')?.addEventListener('click', () => run(true));
    host.querySelectorAll('[data-answer]').forEach(input => input.addEventListener('input', () => {
      const q = state.result.analysis.followUpQuestions[Number(input.dataset.answer)];
      state.answers[Number(input.dataset.answer)] = { question: q.question, answer: input.value };
      if (state.context) { publishContext(null); host.querySelector('.health-applied').textContent = 'Update the analysis to apply your new answer.'; }
    }));
    host.querySelectorAll('[data-quick-answer]').forEach(button => button.addEventListener('click', () => {
      const i = Number(button.dataset.quickAnswer), q = state.result.analysis.followUpQuestions[i];
      const input = host.querySelector(`[data-answer="${i}"]`); input.value = q.options[Number(button.dataset.option)]; input.dispatchEvent(new Event('input')); input.focus();
    }));
    host.querySelector('[data-apply]')?.addEventListener('click', () => {
      if (state.working || state.error) return;
      const pending = collectAnswers();
      if (pending.length && state.result.analysis.followUpQuestions.length) { showError('Update with your answers first, or clear them to use the original brief.'); return; }
      publishContext(state.result.recommendationContext); draw();
    });
    host.querySelector('[data-download]')?.addEventListener('click', () => {
      if (state.working || state.error) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify(state.result.recommendationContext, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = 'wellness-demo-activity-brief.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    host.querySelector('[data-reset]').addEventListener('click', reset);
    host.querySelector('[data-skip-health]').addEventListener('click', () => { publishContext(null); const status = state.status; state = initialState(); state.status = status; });
  }
  draw();
  fetch('/api/health/status', { signal: statusController.signal }).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(); if (alive) { state.status = data.configured ? 'ready' : 'missing'; renderStatus(); } }).catch(() => { if (alive) { state.status = 'offline'; renderStatus(); } });
  return () => { alive = false; requestId++; controller?.abort(); statusController.abort(); state.working = false; };
}
