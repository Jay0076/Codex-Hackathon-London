export function renderWelcomePage() {
  return `
    <section class="welcome-page">
      <div class="welcome-cover">
        <a class="onboarding-brand welcome-brand" href="#/welcome" aria-label="WellDay"><span class="brand-mark"><span></span><span></span><span></span></span><span>WellDay</span></a>
        <div class="welcome-message"><span>WELLNESS, AT YOUR OWN PACE</span><h1>Find your next<br /><em>good day.</em></h1><p>Local wellness, made easy to explore.</p></div>
        <div class="welcome-actions"><a class="welcome-primary" href="#/profile">Get started <span>→</span></a><button class="welcome-guest" type="button" data-continue-guest>Explore as a guest</button><small>01 / 04 · Bangkok and beyond</small></div>
      </div>
    </section>`;
}
