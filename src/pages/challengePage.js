const steps = [
  { label: 'Choose a first activity', state: 'current' },
  { label: 'Show up and check in', state: 'locked' },
  { label: 'Keep your rhythm', state: 'locked' },
  { label: 'A little bonus', state: 'reward' },
  { label: 'Your next chapter', state: 'locked' },
];

export function renderChallengePage() {
  return `
    <section class="page-wrap simple-page challenge-page">
      <div class="eyebrow"><span class="eyebrow-line"></span>SMALL STEPS, GOOD MOMENTUM</div>
      <h1>Your own path<br /><em>to feeling well.</em></h1>
      <p class="hero-copy">Build a challenge from activities you choose. Each step lights up after your host confirms you took part.</p>
      <div class="challenge-board">
        <div class="challenge-topline"><div><span class="aside-kicker">MY CHALLENGE</span><h2>The good-day trail</h2></div><span class="progress-label">0 OF 6 STEPS</span></div>
        <div class="snake-path">${steps.map((step, index) => `
          <div class="snake-step ${step.state}" style="--step:${index}">
            <span class="step-node">${step.state === 'reward' ? '✳' : index + 1}</span>
            <span class="step-label">${step.label}</span>
          </div>`).join('')}
        </div>
        <div class="challenge-foot"><span>✦</span><p>Activity completion is confirmed by the organizer.<br /><small>Registration alone does not unlock a step.</small></p><a href="#/explore" data-route="explore">Find an activity <b>↗</b></a></div>
      </div>
      <p class="demo-caption">Challenge progress and rewards are visual demo states.</p>
    </section>`;
}

