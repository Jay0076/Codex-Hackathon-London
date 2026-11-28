import { saveChallengeHealthCheckpoint } from '../health/collectionStore.js';

const QUEST_KEY = 'wellday-14-day-quest-v1';
const QUEST_WEEK_KEY = 'wellday-14-day-quest-week';

const DAYS = [
  ['Health & Medical Wellness', 'Know your starting point', 'Complete your wellness check-in.', 20, '✦'],
  ['Fitness & Physical Wellness', 'A gentle walk', 'Take a 10-minute walk outdoors.', 15, '↗'],
  ['Nutrition & Healthy Eating', 'Water rhythm', 'Track three mindful water breaks.', 10, '◌'],
  ['Fitness & Physical Wellness', 'Stretch & reset', 'Try a five-minute mobility reset.', 15, '⌁'],
  ['Nutrition & Healthy Eating', 'Mindful meal', 'Add a colourful fruit or vegetable.', 15, '◒'],
  ['Mental & Emotional Wellness', 'Sleep wind-down', 'Set a calm bedtime reminder.', 15, '☾'],
  ['Health checkpoint', 'Week-one health checkpoint', 'Save your body measurements for this week.', 20, '♡'],
  ['Fitness & Physical Wellness', 'Choose your next move', 'Pick a movement activity you enjoy.', 20, '✦'],
  ['Fitness & Physical Wellness', 'Partner class discovery', 'Save one nearby class or event.', 20, '⌕'],
  ['Social & Community Wellness', 'Move together', 'Invite a friend for a walk.', 25, '♙'],
  ['Mental & Emotional Wellness', 'Breathing break', 'Take three unhurried breaths.', 10, '〰'],
  ['Fitness & Physical Wellness', 'Try a new class', 'Join yoga, Pilates, or a running group.', 30, '◉'],
  ['Fitness & Physical Wellness', 'Nature minute', 'Spend 10 minutes outside.', 20, '⌁'],
  ['Health checkpoint', 'Final health checkpoint', 'Save your final body measurements.', 40, '★'],
];

const PROGRAMMES = [
  ['Bangkok Hospital Weight Management Programme', 'Bangkok', 'Nutrition, exercise, eating behaviours and health psychology', 'https://www.bangkokhospital.com/en/bangkok/center-clinic/other/weight-management-and-obesity-clinic/overview'],
  ['Synphaet Hospital Obesity Programme', 'Bangkok', '10-session personalised exercise and health programme', 'https://www.synphaet.co.th/ramintra/program/obesity-program-synphaet-ramintra-hospital-thailand'],
  ['RAKxa Integrative Wellness', 'Samut Prakan', 'Personalised weight management and holistic wellness', 'https://www.rakxawellness.com/'],
  ['Kamalaya – Ideal Weight', 'Koh Samui', 'Nutrition, emotional wellbeing and lifestyle management', 'https://kamalaya.com/'],
  ['Aleenta Fitness and Weight Management Retreat', 'Phang Nga', 'Cooking classes, yoga, mindfulness and fitness', 'https://www.aleenta.com/en/aleenta-phuket-phang-nga/ayurah-wellness/the-fitness-and-weight-management-retreat'],
  ['Chiva-Som – Sustainable Weight Management', 'Hua Hin', 'Nutrition, physical activity and sustainable lifestyle changes', 'https://www.chivasom.com/'],
  ['BDMS – Integrative Weight Reset', 'Koh Samui', 'Seven-day programme with nutrition, movement and mindfulness', 'https://destinationdeluxe.com/bdms-wellness-clinic-samui-program/'],
];

function readQuest() {
  try { return JSON.parse(localStorage.getItem(QUEST_KEY) || '{"completed":[]}'); } catch { return { completed: [] }; }
}

function readWeek(current) {
  const saved = localStorage.getItem(QUEST_WEEK_KEY);
  return saved === '1' || (saved !== '0' && current >= 7) ? 1 : 0;
}

export function renderChallengePage() {
  const completed = new Set(readQuest().completed || []);
  const count = completed.size;
  const openIndex = DAYS.findIndex((_, index) => !completed.has(index));
  const current = openIndex === -1 ? 13 : openIndex;
  const xp = 120 + DAYS.reduce((total, day, index) => total + (completed.has(index) ? day[3] : 0), 0);
  const week = readWeek(current);
  const visible = DAYS.slice(week * 7, week * 7 + 7);
  const route = visible.map((day, offset) => {
    const index = week * 7 + offset;
    const done = completed.has(index);
    const active = index === current;
    const orb = done ? '✓' : active ? day[4] : '🔒';
    return '<button class="quest-node ' + (done ? 'is-done' : active ? 'is-current' : 'is-locked') + '" type="button" data-quest-day="' + index + '" ' + (!done && !active ? 'disabled' : '') + ' aria-label="Day ' + (index + 1) + ': ' + day[1] + '"><span class="quest-orb">' + orb + '</span><span class="quest-copy"><b>Day ' + (index + 1) + ' · ' + day[0] + '</b><small>' + day[1] + '</small></span></button>';
  }).join('');
  const selectedIndex = week === Math.floor(current / 7) ? current : week * 7;
  const selected = DAYS[selectedIndex];
  const canComplete = selectedIndex === current;
  const actionMarkup = [6, 13].includes(selectedIndex)
    ? '<form class="quest-health-form" data-quest-health-form data-day="' + (selectedIndex + 1) + '"><div class="quest-health-fields"><label>Weight <span>Required · kg</span><input name="weightKg" type="number" min="10" max="350" step="0.1" inputmode="decimal" placeholder="e.g. 62" required /></label><label>Height <span>Optional · cm</span><input name="heightCm" type="number" min="50" max="260" step="0.1" inputmode="decimal" placeholder="e.g. 168" /></label></div><label class="quest-health-note">Anything else you would like to note? <span>Optional</span><textarea name="note" rows="2" maxlength="400" placeholder="Optional note"></textarea></label><p class="quest-health-privacy">Saved to Data Collection on this browser. This check-in is not sent to AI.</p><button class="quest-action" type="submit">Save health check-in · Continue</button></form>'
     : '<button class="quest-action" type="button" data-quest-day="' + selectedIndex + '" ' + (canComplete ? '' : 'disabled') + '>' + (canComplete ? 'Complete today’s activity' : 'Complete earlier days to unlock') + '</button>';
  const programmeCards = PROGRAMMES.map((programme) => '<a class="quest-programme" href="' + programme[3] + '" target="_blank" rel="noreferrer"><span class="quest-programme-place">' + programme[1] + '</span><strong>' + programme[0] + '</strong><small>' + programme[2] + '</small><span class="quest-programme-link">Explore ↗</span></a>').join('');

  return '<section class="page-wrap quest-page"><style>.quest-page{max-width:760px;color:#263d31}.quest-hero{background:#355847;color:#fff;border-radius:28px;padding:26px;margin:18px 0}.quest-hero-top,.quest-stats,.quest-tabbar,.quest-detail-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.quest-brand{font-family:Georgia,serif;font-size:27px;font-weight:700}.quest-stats{font-size:13px;font-weight:800}.quest-stat{background:rgba(255,255,255,.14);padding:8px 10px;border-radius:99px}.quest-title{font-family:Georgia,serif;font-size:42px;line-height:1;margin:20px 0 6px;letter-spacing:-.05em}.quest-hero p{margin:0;color:#dcebd6}.quest-tabbar{margin:22px 0 14px}.quest-tab{border:1px solid #cad8be;border-radius:12px;background:#fffef9;color:#355847;padding:9px 13px;font:700 13px inherit;cursor:pointer}.quest-tab.is-active{background:#355847;color:#fff}.quest-progress{font-size:12px;font-weight:800;color:#6f7c72}.quest-map{position:relative;padding:12px 0;background:#f8f6ed;border-radius:22px}.quest-map:before{content:"";position:absolute;left:50%;top:36px;bottom:36px;width:3px;background:repeating-linear-gradient(to bottom,#cfdbca 0 12px,transparent 12px 22px)}.quest-node{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr) 64px minmax(0,1fr);align-items:center;width:100%;min-height:76px;border:0;background:transparent;color:#263d31;text-align:left;font:inherit}.quest-orb{grid-column:2;display:grid;place-items:center;justify-self:center;width:54px;height:54px;border:4px solid #dce7d4;border-radius:50%;background:#e8f0e1;box-shadow:0 3px 0 #c2d2b7;font-size:20px;font-weight:800}.quest-copy{grid-column:1;justify-self:start;width:100%;padding:0 22px;text-align:left}.quest-copy b,.quest-copy small{display:block}.quest-copy b{font-size:14px}.quest-copy small{font-size:11px;color:#6f7c72;margin-top:2px}.quest-node.is-done .quest-orb{background:#87a278;border-color:#b8d8a8;color:#fff}.quest-node.is-current .quest-orb{width:66px;height:66px;background:#c9df74;border-color:#e7f3aa;box-shadow:0 0 0 5px rgba(135,162,120,.16),0 4px 0 #9caf52}.quest-node.is-current .quest-copy b{color:#355847}.quest-node.is-locked{opacity:.64}.quest-node.is-locked .quest-orb{font-size:17px}.quest-detail,.quest-programmes{margin-top:16px;padding:18px;border-radius:20px;background:#fffef9;box-shadow:0 7px 20px rgba(38,61,49,.08)}.quest-label{color:#87a278;font-size:11px;font-weight:900;letter-spacing:.08em;text-transform:uppercase}.quest-detail h2,.quest-programmes h2{font-family:Georgia,serif;font-size:24px;margin:5px 0}.quest-detail p,.quest-programmes>p{margin:0;color:#6f7c72;font-size:13px}.quest-reward{font-size:13px;font-weight:900;color:#355847;white-space:nowrap}.quest-action{width:auto;display:inline-flex;align-items:center;justify-content:center;margin:14px 0 0;border:0;border-radius:12px;padding:12px 18px;background:#355847;color:#fff;font:800 14px inherit}.quest-action:disabled{opacity:.5}.quest-fineprint{margin:14px 0 0;color:#6f7c72;font-size:12px;text-align:center}.quest-programme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}.quest-programme{display:flex;min-height:124px;flex-direction:column;gap:5px;padding:14px;border:1px solid #dbe4d6;border-radius:14px;color:#263d31;background:#f8f6ed;text-decoration:none}.quest-programme:hover{border-color:#87a278}.quest-programme-place,.quest-programme-link{font-size:11px;font-weight:800;color:#6c8b62}.quest-programme strong{font-size:13px;line-height:1.25}.quest-programme small{font-size:11px;line-height:1.35;color:#6f7c72}.quest-programme-link{margin-top:auto}.quest-health-form{display:grid;gap:12px;margin-top:14px}.quest-health-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.quest-health-form label{display:grid;gap:6px;color:#355847;font-size:12px;font-weight:800}.quest-health-form label span{color:#7a897e;font-size:10px;font-weight:500}.quest-health-form input,.quest-health-form textarea{width:100%;min-height:42px;padding:10px;border:1px solid #dbe4d6;border-radius:10px;background:#fff;color:#263d31;font:500 14px var(--font-sans)}.quest-health-form textarea{resize:vertical}.quest-health-privacy{margin:0;color:#6f7c72;font-size:11px}.quest-health-form .quest-action{margin:0}@media(max-width:540px){.quest-title{font-size:34px}.quest-hero{margin:8px 0;border-radius:22px}.quest-node{grid-template-columns:minmax(0,1fr) 58px minmax(0,1fr);min-height:72px}.quest-copy{padding:0 12px}.quest-copy b{font-size:12px}.quest-programme-grid{grid-template-columns:1fr}.quest-detail-top{align-items:flex-start}.quest-reward{font-size:11px}}</style><div class="quest-hero"><div class="quest-hero-top"><span class="quest-brand">PICCA DUO Quest</span><span class="quest-stats"><span class="quest-stat">✦ ' + xp + ' XP</span><span class="quest-stat">◉ ' + (10 + count * 2) + '</span></span></div><h1 class="quest-title">14-day starter trail</h1><p>Small real-world actions, one gentle day at a time.</p></div><div class="quest-tabbar"><span><button class="quest-tab ' + (week === 0 ? 'is-active' : '') + '" type="button" data-quest-week="0" onclick="localStorage.setItem(&quot;wellday-14-day-quest-week&quot;,&quot;0&quot;);window.location.reload()">Week 1 · Begin</button> <button class="quest-tab ' + (week === 1 ? 'is-active' : '') + '" type="button" data-quest-week="1" onclick="localStorage.setItem(&quot;wellday-14-day-quest-week&quot;,&quot;1&quot;);window.location.reload()">Week 2 · Build</button></span><span class="quest-progress">' + count + ' / 14 complete</span></div><div class="quest-map">' + route + '</div><section class="quest-detail"><div class="quest-detail-top"><div><span class="quest-label">Day ' + (selectedIndex + 1) + ' · ' + selected[0] + '</span><h2>' + selected[1] + '</h2><p>' + selected[2] + '</p></div><strong class="quest-reward">+' + selected[3] + ' XP</strong></div>'+actionMarkup+'</section><section class="quest-programmes"><h2>Wellness programmes & retreats</h2><p>Explore trusted options around Thailand when you are ready for more support.</p><div class="quest-programme-grid">' + programmeCards + '</div></section><p class="quest-fineprint">Gentle progress, not perfection. Progress stays in this browser.</p></section>';
}
