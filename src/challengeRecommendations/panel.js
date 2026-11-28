import { normalizeRecommendationContext, matchChallengeActivities, recommendationGate } from './model.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>';

/** Host owns data and progress. This component owns only its current, disposable UI session. */
export function mountChallengeRecommendations(host, { getContext = () => ({}), getActivities = () => [], onAddActivity, fetchImpl = globalThis.fetch } = {}) {
  let consent = false, busy = false, notice = '', ai = null, controller, revision = 0, disposed = false;
  let context, candidates = [], fingerprint;
  host.classList.add('cr-panel');

  function read() {
    context = normalizeRecommendationContext(getContext());
    candidates = matchChallengeActivities(context, getActivities());
    return JSON.stringify(context);
  }
  function draw() {
    if (disposed) return;
    const focus = host.contains(document.activeElement) ? document.activeElement.dataset.crAction : null;
    const latest = read();
    if (fingerprint && fingerprint !== latest) { controller?.abort(); revision++; ai = null; busy = false; consent = false; }
    fingerprint = latest;
    const paused = recommendationGate(context) !== 'ready';
    const rows = ai ? ai.recommendations.flatMap(item => {
      const candidate = candidates.find(c => c.activity.id === item.activityId);
      return candidate ? [{ ...candidate, reasons: item.reasons }] : [];
    }) : candidates.slice(0, 3).map(c => ({ ...c, reasons: c.evidence.slice(0, 2).map(e => e.text) }));
    const historyCount = context.history.filter(h => h.participation !== 'task_completed').length;
    const taskCount = context.history.length - historyCount;
    host.innerHTML = `<div class="cr-heading"><div><span class="cr-eyebrow">YOUR NEXT GOOD DAY</span><h2>Activities for your next step</h2></div><span class="cr-mode">${ai ? 'AI selected' : 'Local matches'}</span></div>
      <p class="cr-intro">${historyCount || taskCount ? 'Ideas shaped by the rhythm you are building.' : 'Explore a few ideas, then add your interests to make them more personal.'}</p>
      <div class="cr-rhythm" aria-label="Recommendation sources">${historyCount ? `<span>${historyCount} participation ${historyCount === 1 ? 'record' : 'records'}</span>` : ''}${taskCount ? `<span>${taskCount} completed ${taskCount === 1 ? 'task' : 'tasks'}</span>` : ''}${context.preferences.interests.length ? `<span>${esc(context.preferences.interests.slice(0, 3).join(' · '))}</span>` : ''}${context.healthBrief ? '<span>Shared activity brief</span>' : ''}${!historyCount && !taskCount && !context.preferences.interests.length && !context.healthBrief ? '<a href="#/profile">Choose your interests</a>' : ''}</div>
      ${paused ? '<div class="cr-empty"><h3>Review your activity restrictions first</h3><p>Your shared brief pauses activity suggestions. Review it with your qualified professional before choosing a new activity.</p><a href="#/health">Review your activity brief</a></div>' : rows.length ? `<div class="cr-cards">${rows.map(({ activity: a, reasons, notes }, index) => `<article class="cr-card"><div class="cr-card-label"><span>${esc(a.category)}</span><span>${a.isDemo ? 'Fictional example' : 'Provider listing'}</span></div><h3>${esc(a.title)}</h3><p class="cr-meta">${esc([a.format === 'online' ? 'Online' : a.city, a.startDate || (a.startsAt ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: a.timeZone || 'Asia/Bangkok' }).format(new Date(a.startsAt)) : 'Regular sessions'), a.pricingMode === 'free' ? 'Free' : typeof a.priceTHB === 'number' && Number.isFinite(a.priceTHB) ? `฿${a.priceTHB.toLocaleString('en')}` : 'Price to confirm'].filter(Boolean).join(' · '))}</p><div class="cr-why"><strong>Why this fits</strong><ul>${reasons.map(reason => `<li>${esc(reason)}</li>`).join('')}</ul></div>${notes.length ? `<p class="cr-notes">${esc(notes.join(' '))}</p>` : ''}<div class="cr-card-actions"><a class="cr-view" href="#/activity/${encodeURIComponent(a.id)}">View activity ${arrow}<span class="cr-sr">: ${esc(a.title)}</span></a>${onAddActivity ? `<button class="cr-secondary" type="button" data-cr-action="add-${index}" data-cr-add="${esc(a.id)}">Add to my plan</button>` : ''}</div></article>`).join('')}</div>` : '<div class="cr-empty"><h3>No activities match these preferences yet</h3><p>Try updating your interests, city, budget or pace. Listings with unknown prices or intensity cannot satisfy those limits.</p><a href="#/explore">Browse all activities</a></div>'}
      ${!paused && candidates.length ? `<div class="cr-ai"><div><h3>Let AI choose your next three</h3><p>Share your interests, activity categories and any activity brief you chose to use. Your name and body measurements are left out.</p></div><label class="cr-consent"><input type="checkbox" data-cr-action="consent" ${consent ? 'checked' : ''}>Share this summary with OpenAI for this request</label><button class="cr-primary" type="button" data-cr-action="recommend" ${!consent || busy ? 'disabled' : ''}>${busy ? 'Choosing activities…' : ai ? 'Refresh AI recommendations' : 'Get AI recommendations'} ${arrow}</button></div>` : ''}
      <p class="cr-status" role="status" aria-live="polite">${esc(notice)}</p>
      ${ai ? `<details class="cr-details"><summary>Recommendation details</summary><p>${esc(ai.meta.provider)} · ${esc(ai.meta.model)}<br>Response: ${esc(ai.meta.responseId)}</p></details>` : ''}
      <p class="cr-footnote">Suggestions do not book a place or complete a challenge step. Confirm dates, fees and availability with the provider.</p>`;
    host.setAttribute('aria-busy', String(busy));
    if (focus) [...host.querySelectorAll('[data-cr-action]')].find(el => el.dataset.crAction === focus)?.focus({ preventScroll: true });
  }

  async function recommend() {
    if (!consent || busy) return;
    const before = fingerprint;
    if (read() !== before) { notice = 'Your activity summary changed. Review it and choose whether to share again.'; draw(); return; }
    controller?.abort(); controller = new AbortController();
    const requestController = controller;
    const request = ++revision, sent = fingerprint;
    busy = true; notice = ''; draw();
    const timer = setTimeout(() => requestController.abort(), 25000);
    try {
      const response = await fetchImpl('/api/challenge/recommendations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: requestController.signal, body: JSON.stringify({ context, consent: { aiProcessing: true } }) });
      const result = await response.json();
      if (disposed || request !== revision) return;
      if (read() !== sent) { consent = false; ai = null; notice = 'Your activity summary changed. Review it before requesting new recommendations.'; return; }
      if (!response.ok) throw new Error(result.error?.message || 'AI is unavailable. Your local matches are still available.');
      if (result.mode === 'empty' || result.mode === 'paused') { ai = null; notice = 'No AI suggestions are available for this activity summary.'; return; }
      const ids = new Set();
      if (result.mode !== 'ai' || !result.meta?.responseId || !Array.isArray(result.recommendations) || !result.recommendations.length || result.recommendations.length > 3 || result.recommendations.some(item => {
        const candidate = candidates.find(c => c.activity.id === item?.activityId);
        if (!candidate || ids.has(item.activityId) || !Array.isArray(item.reasons) || !item.reasons.length || item.reasons.some(reason => !candidate.evidence.some(e => e.text === reason))) return true;
        ids.add(item.activityId); return false;
      })) throw new Error('AI returned an invalid selection. Your local matches are still available.');
      ai = result; notice = 'AI recommendations updated from your current activity summary.';
    } catch (error) {
      if (disposed || request !== revision) return;
      ai = null; notice = requestController.signal.aborted ? 'The request stopped. Your local matches are still available.' : error instanceof SyntaxError ? 'AI is unavailable here. Your local matches are still available.' : error.message;
    } finally { clearTimeout(timer); if (!disposed && request === revision) { busy = false; draw(); } }
  }
  const change = event => {
    if (event.target.dataset.crAction !== 'consent') return;
    consent = event.target.checked;
    if (!consent) { controller?.abort(); revision++; busy = false; ai = null; notice = ''; }
    draw();
  };
  const click = event => {
    const button = event.target.closest('button');
    if (!button || !host.contains(button)) return;
    if (button.dataset.crAction === 'recommend') void recommend();
    if (button.dataset.crAdd && onAddActivity) {
      const id = button.dataset.crAdd;
      if (matchChallengeActivities(getContext(), getActivities()).some(c => c.activity.id === id)) {
        try { onAddActivity(id); notice = 'Added to your plan. Participation is recorded separately.'; }
        catch (error) { notice = error.message || 'This activity could not be added.'; }
        draw();
      }
    }
  };
  host.addEventListener('change', change); host.addEventListener('click', click); draw();
  return () => { disposed = true; revision++; controller?.abort(); host.removeEventListener('change', change); host.removeEventListener('click', click); };
}
