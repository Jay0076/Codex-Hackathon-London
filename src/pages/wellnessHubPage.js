const STORE = 'wellday-wellness-hub';

const features = [
  { id: 'track', number: '01', icon: '⌁', title: 'Health Data & Tracking', text: 'Record the routines you choose to track and notice patterns over time.', link: '#/health/collect', action: 'Add a check-in' },
  { id: 'assistant', number: '02', icon: '✦', title: 'AI Health Assistant', text: 'Turn your goal and available context into a practical, non-clinical next step.', link: '#/health/chat', action: 'Ask WellDay guide' },
  { id: 'discover', number: '03', icon: '⌕', title: 'Activity Discovery', text: 'Find approachable classes, events and experiences that match your goal.', link: '#/explore', action: 'Explore activities' },
  { id: 'journey', number: '04', icon: '↗', title: 'Health Journey', text: 'Complete small missions, celebrate progress and unlock your next step.', link: '#/challenge', action: 'View challenge' },
  { id: 'community', number: '05', icon: '◌', title: 'Health Community', text: 'Find encouragement through shared activities and friendly group challenges.', link: '#/community', action: 'Visit community' }
];

const goals = {
  energy: { label: 'Feel more energised', kicker: 'START WITH A SMALL WIN', title: 'A steady day starts with one <em>clear next step.</em>', copy: 'Begin with a short daylight walk, then use your check-in to notice what helps you feel more awake.', mission: 'Take a 15-minute daylight walk', points: 50, next: 'Choose an easy movement class this week', active: ['track', 'assistant', 'discover'] },
  calm: { label: 'Feel calmer', kicker: 'MAKE SPACE TO RESET', title: 'Your next moment can be a little <em>lighter.</em>', copy: 'Pick an activity that helps you slow down and notice how your day feels before and after.', mission: 'Try a 10-minute guided reset', points: 40, next: 'Join a restorative yoga or mindfulness session', active: ['track', 'assistant', 'discover', 'community'] },
  move: { label: 'Move more often', kicker: 'BUILD YOUR RHYTHM', title: 'Movement works best when it feels <em>possible.</em>', copy: 'Choose a manageable activity, celebrate the completion, then make the next session easy to find.', mission: 'Complete 6,000 steps today', points: 60, next: 'Book a beginner-friendly activity', active: ['track', 'discover', 'journey', 'community'] }
};

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
    return { goal: goals[saved.goal] ? saved.goal : 'energy', done: Boolean(saved.done) };
  } catch { return { goal: 'energy', done: false }; }
}

let state = readState();
const persist = () => localStorage.setItem(STORE, JSON.stringify(state));
const card = (feature, selected) => '<article class="hub-feature-card ' + (selected ? 'is-active' : '') + '"><span class="hub-feature-number">' + feature.number + '</span><span class="hub-feature-icon">' + feature.icon + '</span><p class="hub-feature-eyebrow">CORE FEATURE</p><h3>' + feature.title + '</h3><p>' + feature.text + '</p><a href="' + feature.link + '">' + feature.action + ' <span>→</span></a></article>';

export function renderWellnessHubPage() {
  const plan = goals[state.goal];
  const goalButtons = Object.entries(goals).map(([id, item]) => '<button type="button" data-hub-goal="' + id + '" class="' + (state.goal === id ? 'is-selected' : '') + '" aria-pressed="' + (state.goal === id) + '">' + item.label + '</button>').join('');
  const loop = features.map((item, index) => '<button type="button" class="hub-loop-item ' + (plan.active.includes(item.id) ? 'is-in-plan' : '') + '" data-hub-focus="' + item.id + '"><span>' + String(index + 1).padStart(2, '0') + '</span><strong>' + item.title.replace('Health ', '') + '</strong></button>').join('');
  return '<section class="page-wrap wellness-hub"><div class="hub-hero"><div><p class="hub-kicker">✦ ' + plan.kicker + '</p><h1>' + plan.title + '</h1><p class="hub-copy">' + plan.copy + '</p></div><div class="hub-goal-picker"><span>Your focus today</span>' + goalButtons + '</div></div><section class="hub-plan"><div class="hub-plan-top"><div><p class="hub-section-label">YOUR WELLNESS LOOP</p><h2>A plan that connects the whole experience.</h2></div><span class="hub-status"><i></i> Demo plan</span></div><div class="hub-loop">' + loop + '</div><div id="hub-feature-detail" class="hub-feature-detail"><span class="hub-detail-icon">✦</span><div><strong>Tap any step to explore its role.</strong><p>Your selected goal highlights the features that can support your next action.</p></div></div></section><section class="hub-mission"><div class="hub-mission-copy"><p class="hub-section-label">TODAY\'S FIRST MISSION</p><h2>' + plan.mission + '</h2><p>Complete a simple action, keep a record of it, and let that progress open the next suggestion.</p><div class="hub-mission-meta"><span>+ ' + plan.points + ' XP</span><span>Level 1 · Getting started</span></div></div><div class="hub-mission-action"><span class="hub-progress-ring ' + (state.done ? 'is-complete' : '') + '"><b>' + (state.done ? '✓' : '1') + '</b></span><strong>' + (state.done ? 'Mission completed' : 'Ready when you are') + '</strong><small>' + (state.done ? 'Next: ' + plan.next : 'Your progress is saved on this device.') + '</small><button type="button" data-hub-complete class="' + (state.done ? 'is-complete' : '') + '">' + (state.done ? 'Completed' : 'Mark as complete') + ' <span>→</span></button></div></section><section class="hub-feature-grid"><div class="hub-grid-heading"><p class="hub-section-label">FIVE CORE FEATURES</p><h2>One platform, from insight to action.</h2><p>Each feature has a useful role on its own. Together, they make it easier to begin and keep going.</p></div><div class="hub-cards">' + features.map(item => card(item, plan.active.includes(item.id))).join('') + '</div></section><p class="hub-note">Demo only. Wellness guidance supports everyday decisions and does not diagnose or treat health conditions.</p></section>';
}

export function mountWellnessHub(root) {
  root.querySelectorAll('[data-hub-goal]').forEach(button => button.addEventListener('click', () => { state = { goal: button.dataset.hubGoal, done: false }; persist(); window.location.hash = '/hub'; }));
  root.querySelectorAll('[data-hub-focus]').forEach(button => button.addEventListener('click', () => { const feature = features.find(item => item.id === button.dataset.hubFocus); const detail = root.querySelector('#hub-feature-detail'); detail.innerHTML = '<span class="hub-detail-icon">' + feature.icon + '</span><div><strong>' + feature.title + '</strong><p>' + feature.text + '</p><a href="' + feature.link + '">' + feature.action + ' <span>→</span></a></div>'; }));
  root.querySelector('[data-hub-complete]').addEventListener('click', () => { state.done = true; persist(); window.location.hash = '/hub'; });
}
