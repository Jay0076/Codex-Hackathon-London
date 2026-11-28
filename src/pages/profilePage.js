import { icon } from '../components/communityUI.js';

const interests = [
  ['Movement', 'Move more'],
  ['Mindfulness', 'Slow down'],
  ['Food', 'Explore food'],
  ['Wellness', 'Try wellness experiences'],
  ['healthy eating', 'Eat thoughtfully'],
  ['community', 'Meet people'],
];

export function renderProfilePage({ preferences, user, healthProfile, step }) {
  if (!user) return renderSignInPage();
  if (!healthProfile || step === 'health') return renderHealthProfilePage({ user, healthProfile });

  const selected = new Set(preferences?.interests || []);
  const safeName = escapeHtml(user.displayName);
  return `
    <section class="page-wrap simple-page profile-page">
      ${renderDataAIEntry()}
      <div class="eyebrow"><span class="eyebrow-line"></span>YOUR INTERESTS, YOUR ORDER</div>
      <div class="profile-layout">
        <div class="profile-intro"><div class="profile-orbit">✳</div><h1>Good to see you,<br /><em>${safeName}.</em></h1><p class="hero-copy">Pick a few things you enjoy. We’ll bring matching activities closer to the top while keeping every activity open to explore.</p><div class="profile-values"><span>✓ Your demo profile stays on this device</span><span>✓ Change your interests any time</span><span>✓ All activities stay open to explore</span></div></div>
        <form class="preference-card" data-preference-form>
          <div class="profile-account-row"><span class="demo-user-badge">DEMO PROFILE · ${safeName}</span><a class="edit-health-link" href="#/profile/health">Health details</a><button type="button" class="sign-out-button" data-sign-out>End demo</button></div>
          <div class="form-step">YOUR ACTIVITY PICKS <span>04 / 04</span></div>
          <h2>What are you curious about?</h2>
          <p class="form-intro">Choose all that sound good.</p>
          <div class="interest-grid">${interests.map(([value, label]) => `<label class="interest-option"><input type="checkbox" name="interest" value="${value}" ${selected.has(value) ? 'checked' : ''} /><span class="interest-check">✓</span><span>${label}</span></label>`).join('')}</div>
          <fieldset class="goal-fieldset"><legend>What would you like more of?</legend>
            <label class="goal-option"><input type="radio" name="goal" value="move" ${preferences?.goal === 'move' ? 'checked' : ''} /><span>More movement</span></label>
            <label class="goal-option"><input type="radio" name="goal" value="unwind" ${preferences?.goal === 'unwind' ? 'checked' : ''} /><span>Time to unwind</span></label>
            <label class="goal-option"><input type="radio" name="goal" value="explore" ${!preferences?.goal || preferences?.goal === 'explore' ? 'checked' : ''} /><span>New local experiences</span></label>
          </fieldset>
          <label class="intensity-field">Activity pace<select name="intensity"><option value="any" ${!preferences?.intensity || preferences.intensity === 'any' ? 'selected' : ''}>I'm open to anything</option><option value="gentle" ${preferences?.intensity === 'gentle' ? 'selected' : ''}>Gentle pace</option><option value="moderate" ${preferences?.intensity === 'moderate' ? 'selected' : ''}>Moderate pace</option></select></label>
          <button class="primary-button" type="submit">Show my activity picks <span>→</span></button>
          <div class="signin-note">Fictional demo · Preferences and health checks stay on this device, separately for each profile. Ending a session keeps its saved records.</div>
          ${preferences ? '<button class="reset-preferences" type="button" data-clear-preferences>Clear my saved picks</button>' : ''}
        </form>
      </div>
      <div class="consent-strip"><span class="consent-icon">✳</span><div><strong>These are interests, not health records.</strong><p>Your fictional health checks are kept in a separate timeline on this device. AI processing is optional and requires your consent.</p></div><span class="coming-soon">DEMO MODE</span></div>
    </section>`;
}

function renderSignInPage() {
  return `
    <section class="onboarding-page auth-page">
      <div class="auth-visual">
        <a class="onboarding-brand" href="#/welcome" aria-label="PICCA DUO welcome"><img class="brand-icon" src="/assets/branding/picca-duo-mark.png" alt="" /><img class="onboarding-wordmark" src="/assets/branding/picca-duo-wordmark.svg" alt="PICCA DUO" /></a>
      </div>
      <div class="auth-content">
        ${renderDataAIEntry()}
        <div class="form-step">YOUR WELLDAY <span>02 / 04</span></div>
        <h1>Welcome back.</h1>
        <p class="form-intro">Sign in to build your personal PICCA DUO journey.</p>
        <div class="auth-tabs" role="tablist" aria-label="Demo account options">
          <button class="auth-tab is-active" type="button" role="tab" aria-selected="true" data-auth-mode="signin">Sign in</button>
          <button class="auth-tab" type="button" role="tab" aria-selected="false" data-auth-mode="signup">Create account</button>
        </div>
        <div class="auth-panel" data-auth-panel="signin" role="tabpanel">
          <div class="demo-account-card"><span class="demo-account-avatar">A</span><span><strong>Alex Morgan</strong><small>Fictional health history &amp; challenge progress</small></span><span class="demo-check">✓</span></div>
          <button class="primary-button auth-submit" type="button" data-demo-sign-in>Continue as Alex <span>→</span></button>
        </div>
        <form class="auth-panel" data-auth-panel="signup" role="tabpanel" hidden data-demo-sign-up>
          <p class="form-intro">Start fresh with your own profile. Your health timeline, activity history and challenge progress begin empty.</p>
          <label class="display-name-field">What should we call you?<input name="displayName" type="text" maxlength="32" placeholder="Enter a display name" autocomplete="off" required /></label>
          <button class="primary-button auth-submit" type="submit">Create a demo profile <span>→</span></button>
        </form>
        <div class="auth-demo-note"><span>✳</span><p>Demo sign-in only. No email or password is requested, and nothing is sent to a server.</p></div>
        <div class="guest-divider"><span>OR</span></div>
        <button type="button" class="guest-button" data-continue-guest>Continue as a guest <span>→</span></button>
        <p class="signin-note">Guests can browse every activity, explore the map, and join the community.</p>
      </div>
    </section>`;
}

function renderHealthProfilePage({ user, healthProfile }) {
  const esc = (value) => escapeHtml(String(value ?? ''));
  const genderOptions = [['female','Female'],['male','Male'],['nonbinary','Non-binary'],['prefer-not-to-say','Prefer not to say']];
  return `
    <section class="onboarding-page health-intake-page">
      <div class="health-intake-hero"><a class="onboarding-brand" href="#/explore" aria-label="PICCA DUO"><img class="brand-icon" src="/assets/branding/picca-duo-mark.png" alt="" /><img class="onboarding-wordmark" src="/assets/branding/picca-duo-wordmark.svg" alt="PICCA DUO" /></a><span class="health-step">YOUR WELLNESS PROFILE · 03 / 04</span></div>
      <div class="health-intake-content">
        ${renderDataAIEntry()}
        <div class="form-step">A FEW DETAILS <span>03 / 04</span></div>
        <h1>Let’s make this personal.</h1>
        <p class="form-intro">Use fictional details to start your weight-management timeline. Your first upload becomes your starting point.</p>
        <form class="health-profile-form" data-health-profile-form>
          <div class="health-profile-grid">
            <label>Age<input name="age" type="number" min="1" max="120" step="1" inputmode="numeric" value="${esc(healthProfile?.age)}" placeholder="e.g. 32" required /></label>
            <label>Gender<select name="gender" required><option value="">Choose one</option>${genderOptions.map(([value,label])=>`<option value="${value}" ${healthProfile?.gender===value?'selected':''}>${label}</option>`).join('')}</select></label>
            <label>Height <span class="field-unit">cm</span><input name="heightCm" type="number" min="50" max="260" step="0.1" inputmode="decimal" value="${esc(healthProfile?.heightCm)}" placeholder="e.g. 168" required /></label>
            <label>Weight <span class="field-unit">kg</span><input name="weightKg" type="number" min="10" max="350" step="0.1" inputmode="decimal" value="${esc(healthProfile?.weightKg)}" placeholder="e.g. 62" required /></label>
          </div>
          <label class="health-history-field">Health conditions or history to keep in mind <span>Optional</span><textarea name="healthHistory" rows="3" maxlength="600" placeholder="Only share what you’re comfortable including.">${esc(healthProfile?.healthHistory)}</textarea><small>This is for activity context only, not diagnosis or treatment.</small></label>
          <label class="health-local-consent"><input type="checkbox" name="localConsent" required ${healthProfile?.savedLocally?'checked':''} /><span><strong>Save my fictional profile on this device.</strong><small>Your first timestamped check stays in this browser. AI sharing is optional.</small></span></label>
          <button class="primary-button auth-submit" type="submit">${healthProfile?'Save health details':'Save & continue'} <span>→</span></button>
        </form>
        <p class="health-privacy-note">You can update these details later. Your new profile starts with an empty timeline.</p>
        <button type="button" class="sign-out-button" data-sign-out>End demo</button>
      </div>
    </section>`;
}

function renderDataAIEntry() {
  return `<a class="profile-health-entry" href="#/health" aria-label="Health data and AI"><span class="profile-health-icon">${icon('data-ai')}</span><span class="profile-health-copy"><strong>Data &amp; AI</strong><span>Your health data and AI assistant.</span></span>${icon('arrow')}</a>`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
