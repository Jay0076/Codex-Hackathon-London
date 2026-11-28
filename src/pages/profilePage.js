const interests = [
  ['Movement', 'Move more'],
  ['Mindfulness', 'Slow down'],
  ['Food', 'Explore food'],
  ['Wellness', 'Try wellness experiences'],
  ['healthy eating', 'Eat thoughtfully'],
  ['community', 'Meet people'],
];

export function renderProfilePage({ preferences, user }) {
  if (!user) return renderSignInPage();

  const selected = new Set(preferences?.interests || []);
  const safeName = escapeHtml(user.displayName);
  return `
    <section class="page-wrap simple-page profile-page">
      <div class="eyebrow"><span class="eyebrow-line"></span>YOUR INTERESTS, YOUR ORDER</div>
      <div class="profile-layout">
        <div class="profile-intro"><div class="profile-orbit">✳</div><h1>Good to see you,<br /><em>${safeName}.</em></h1><p class="hero-copy">Pick a few things you enjoy. We’ll bring matching activities closer to the top while keeping every activity open to explore.</p><div class="profile-values"><span>✓ Your demo profile stays on this device</span><span>✓ Change your interests any time</span><span>✓ All activities stay open to explore</span></div></div>
        <form class="preference-card" data-preference-form>
          <div class="profile-account-row"><span class="demo-user-badge">DEMO PROFILE · ${safeName}</span><button type="button" class="sign-out-button" data-sign-out>Sign out</button></div>
          <div class="form-step">A FEW QUICK PICKS <span>01 / 02</span></div>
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
          <div class="signin-note">Demo only · Preferences are saved in this browser, not sent to a server.</div>
          ${preferences ? '<button class="reset-preferences" type="button" data-clear-preferences>Clear my saved picks</button>' : ''}
        </form>
      </div>
      <div class="consent-strip"><span class="consent-icon">✳</span><div><strong>These are interests, not health records.</strong><p>This demo does not ask for medical information or connect to health apps. Any future health-data connection would be optional and permission-based.</p></div><span class="coming-soon">DEMO MODE</span></div>
    </section>`;
}

function renderSignInPage() {
  return `
    <section class="page-wrap simple-page profile-page sign-in-page">
      <div class="eyebrow"><span class="eyebrow-line"></span>WELCOME TO WELLDAY</div>
      <div class="profile-layout">
        <div class="profile-intro"><div class="profile-orbit">✳</div><h1>Your next good day<br /><em>starts here.</em></h1><p class="hero-copy">Sign in to shape your activity picks around what you enjoy. Just exploring? Guests can browse every activity too.</p><div class="profile-values"><span>✓ No real account needed</span><span>✓ Try the complete journey</span><span>✓ Your choices stay on this device</span></div></div>
        <section class="preference-card auth-card" aria-labelledby="auth-title">
          <div class="form-step">YOUR WELLDAY <span>01 / 02</span></div>
          <h2 id="auth-title">Welcome to WellDay</h2>
          <p class="form-intro">Choose how you’d like to explore.</p>
          <div class="auth-tabs" role="tablist" aria-label="Demo account options">
            <button class="auth-tab is-active" type="button" role="tab" aria-selected="true" data-auth-mode="signin">Sign in</button>
            <button class="auth-tab" type="button" role="tab" aria-selected="false" data-auth-mode="signup">Create account</button>
          </div>
          <div class="auth-panel" data-auth-panel="signin" role="tabpanel">
            <div class="demo-account-card"><span class="demo-account-avatar">A</span><span><strong>Alex Morgan</strong><small>Sample WellDay profile</small></span><span class="demo-check">✓</span></div>
            <button class="primary-button auth-submit" type="button" data-demo-sign-in>Continue as Alex <span>→</span></button>
          </div>
          <form class="auth-panel" data-auth-panel="signup" role="tabpanel" hidden data-demo-sign-up>
            <label class="display-name-field">What should we call you?<input name="displayName" type="text" maxlength="32" placeholder="Enter a display name" autocomplete="off" required /></label>
            <button class="primary-button auth-submit" type="submit">Create a demo profile <span>→</span></button>
          </form>
          <div class="auth-demo-note"><span>✳</span><p>Demo only. No email or password is requested, and nothing is sent to a server.</p></div>
          <div class="guest-divider"><span>OR</span></div>
          <button type="button" class="guest-button" data-continue-guest>Continue as a guest <span>→</span></button>
          <p class="signin-note">Guests can browse the full activity list, use the map, and read the Thailand Guide.</p>
        </section>
      </div>
      <div class="consent-strip"><span class="consent-icon">✳</span><div><strong>Your privacy comes first.</strong><p>This demo uses a local sample profile only. It does not collect credentials, health records, or device data.</p></div><span class="coming-soon">NO BACKEND</span></div>
    </section>`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
