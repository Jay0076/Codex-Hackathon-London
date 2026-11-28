const interests = [
  ['Movement', 'Move more'],
  ['Mindfulness', 'Slow down'],
  ['Food', 'Explore food'],
  ['Wellness', 'Try wellness experiences'],
  ['healthy eating', 'Eat thoughtfully'],
  ['community', 'Meet people'],
];

export function renderProfilePage({ preferences }) {
  const selected = new Set(preferences?.interests || []);
  return `
    <section class="page-wrap simple-page profile-page">
      <div class="eyebrow"><span class="eyebrow-line"></span>YOUR INTERESTS, YOUR ORDER</div>
      <div class="profile-layout">
        <div class="profile-intro"><div class="profile-orbit">✳</div><h1>Tell us what<br /><em>feels like you.</em></h1><p class="hero-copy">Pick a few things you enjoy. We’ll bring matching activities closer to the top while keeping every activity open to explore.</p><div class="profile-values"><span>✓ No account needed for this demo</span><span>✓ Change your interests any time</span><span>✓ Your choices stay in this browser</span></div></div>
        <form class="preference-card" data-preference-form>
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
      <div class="consent-strip"><span class="consent-icon">✳</span><div><strong>These are interests, not health records.</strong><p>This demo does not ask for medical information or connect to health apps. Any future health-data connection would be optional and permission-based.</p></div><span class="coming-soon">NO ACCOUNT REQUIRED</span></div>
    </section>`;
}

