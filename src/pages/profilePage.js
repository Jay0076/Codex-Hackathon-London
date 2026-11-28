export function renderProfilePage() {
  return `
    <section class="page-wrap simple-page profile-page">
      <div class="eyebrow"><span class="eyebrow-line"></span>A MORE PERSONAL WAY TO EXPLORE</div>
      <div class="profile-layout">
        <div><h1>Make it<br /><em>your kind of well.</em></h1><p class="hero-copy">Choose what you enjoy and we’ll bring the most relevant activities closer to the top.</p><div class="profile-values"><span>✓ Browse everything as a guest</span><span>✓ Personalise your activity order</span><span>✓ Change your interests any time</span></div></div>
        <div class="signin-card"><div class="signin-icon">↗</div><span class="aside-kicker">DEMO ACCOUNT</span><h2>Welcome in.</h2><p>Sign-in and preference setup will be interactive in the next build.</p><label>Email address<input type="email" placeholder="you@example.com" autocomplete="email" /></label><button class="primary-button" type="button" data-demo-signin>Continue in demo <span>→</span></button><div data-signin-note class="signin-note">No real account is created or stored.</div></div>
      </div>
      <div class="consent-strip"><span class="consent-icon">✳</span><div><strong>Your health data stays your choice.</strong><p>Any future health-app connection will be optional and require your permission. Manual preferences will always be available.</p></div><span class="coming-soon">DESIGN PREVIEW</span></div>
    </section>`;
}
