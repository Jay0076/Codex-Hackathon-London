const QUEST_KEY = 'wellday-14-day-quest-v1';

const DAYS = [
  ['Check-in', 'Know your starting point', 'Complete your wellness check-in.', 20, '✦'],
  ['Move', 'A gentle walk', 'Take a 10-minute walk outdoors.', 15, '↗'],
  ['Daily', 'Water rhythm', 'Track three mindful water breaks.', 10, '◌'],
  ['Move', 'Stretch & reset', 'Try a five-minute mobility reset.', 15, '⌁'],
  ['Nourish', 'Mindful meal', 'Add a colourful fruit or vegetable.', 15, '◒'],
  ['Sleep', 'Sleep wind-down', 'Set a calm bedtime reminder.', 15, '☾'],
  ['Reflect', 'Week-one reflection', 'Celebrate what felt good this week.', 20, '♡'],
  ['Plan', 'Choose your next move', 'Pick a movement activity you enjoy.', 20, '✦'],
  ['Discover', 'Partner class discovery', 'Save one nearby class or event.', 20, '⌕'],
  ['Social', 'Move together', 'Invite a friend for a walk.', 25, '♙'],
  ['Balance', 'Breathing break', 'Take three unhurried breaths.', 10, '〰'],
  ['Partner', 'Try a new class', 'Join yoga, Pilates, or a running group.', 30, '◉'],
  ['Outdoor', 'Nature minute', 'Spend 10 minutes outside.', 20, '⌁'],
  ['Checkpoint', 'Two-week checkpoint', 'Review your journey and unlock a badge.', 40, '★'],
];

function readQuest() {
  try { return JSON.parse(localStorage.getItem(QUEST_KEY) || '{"completed":[]}'); } catch { return { completed: [] }; }
}

export function renderChallengePage({ user } = {}) {
  const completed = new Set(readQuest().completed || []);
  const count = completed.size;
  const current = DAYS.findIndex((_, index) => !completed.has(index)) === -1 ? 13 : DAYS.findIndex((_, index) => !completed.has(index));
  const xp = 120 + DAYS.reduce((total, day, index) => total + (completed.has(index) ? day[3] : 0), 0);
  const week = current < 7 ? 0 : 1;
  const visible = DAYS.slice(week * 7, week * 7 + 7);
  const route = visible.map((day, offset) => {
    const index = week * 7 + offset;
    const done = completed.has(index);
    const active = index === current;
    return '<button class="quest-node ' + (done ? 'is-done' : active ? 'is-current' : 'is-locked') + '" type="button" data-quest-day="' + index + '" ' + (!done && !active ? 'disabled' : '') + ' aria-label="Day ' + (index + 1) + ': ' + day[1] + '"><span class="quest-orb">' + (done ? '✓' : day[4]) + '</span><span class="quest-copy"><b>Day ' + (index + 1) + ' · ' + day[0] + '</b><small>' + day[1] + '</small></span></button>';
  }).join('');
  const selected = DAYS[current];
  return '<section class="page-wrap quest-page"><style>.quest-page{max-width:760px;color:#263d31}.quest-hero{background:#355847;color:#fff;border-radius:28px;padding:26px;margin:18px 0}.quest-hero-top,.quest-stats,.quest-tabbar,.quest-detail-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.quest-brand{font-family:Georgia,serif;font-size:27px;font-weight:700}.quest-stats{font-size:13px;font-weight:800}.quest-stat{background:rgba(255,255,255,.14);padding:8px 10px;border-radius:99px}.quest-title{font-family:Georgia,serif;font-size:42px;line-height:1;margin:20px 0 6px;letter-spacing:-.05em}.quest-hero p{margin:0;color:#dcebd6}.quest-tabbar{margin:22px 0 14px}.quest-tab{border:1px solid #cad8be;border-radius:12px;background:#fffef9;color:#355847;padding:9px 13px;font:700 13px inherit}.quest-tab.is-active{background:#355847;color:#fff}.quest-progress{font-size:12px;font-weight:800;color:#6f7c72}.quest-map{position:relative;padding:12px 0;background:#f8f6ed;border-radius:22px}.quest-map:before{content:"";position:absolute;left:50%;top:36px;bottom:36px;width:3px;background:repeating-linear-gradient(to bottom,#cfdbca 0 12px,transparent 12px 22px)}.quest-node{position:relative;z-index:1;display:grid;grid-template-columns:1fr 64px 1fr;align-items:center;width:100%;min-height:67px;border:0;background:transparent;color:#263d31;text-align:left;font:inherit}.quest-node:nth-child(even){direction:rtl;text-align:right}.quest-node:nth-child(even) .quest-copy{direction:ltr;text-align:right}.quest-orb{grid-column:2;display:grid;place-items:center;justify-self:center;width:54px;height:54px;border:4px solid #dce7d4;border-radius:50%;background:#e8f0e1;box-shadow:0 3px 0 #c2d2b7;font-size:22px;font-weight:800}.quest-copy{grid-column:1;padding:0 14px}.quest-node:nth-child(even) .quest-copy{grid-column:3}.quest-copy b,.quest-copy small{display:block}.quest-copy b{font-size:14px}.quest-copy small{font-size:11px;color:#6f7c72;margin-top:2px}.quest-node.is-done .quest-orb{background:#87a278;border-color:#b8d8a8;color:#fff}.quest-node.is-current .quest-orb{width:66px;height:66px;background:#c9df74;border-color:#e7f3aa;box-shadow:0 0 0 5px rgba(135,162,120,.16),0 4px 0 #9caf52}.quest-node.is-current .quest-copy b{color:#355847}.quest-node.is-locked{opacity:.64}.quest-detail{margin-top:16px;padding:18px;border-radius:20px;background:#fffef9;box-shadow:0 7px 20px rgba(38,61,49,.08)}.quest-label{color:#87a278;font-size:11px;font-weight:900;letter-spacing:.08em;text-transform:uppercase}.quest-detail h2{font-family:Georgia,serif;font-size:24px;margin:5px 0}.quest-detail p{margin:0;color:#6f7c72;font-size:13px}.quest-reward{font-size:13px;font-weight:900;color:#355847;white-space:nowrap}.quest-action{width:100%;margin-top:14px;border:0;border-radius:12px;padding:12px;background:#355847;color:#fff;font:800 14px inherit}.quest-fineprint{margin:14px 0 0;color:#6f7c72;font-size:12px;text-align:center}@media(max-width:540px){.quest-title{font-size:34px}.quest-hero{margin:8px 0;border-radius:22px}.quest-copy{padding:0 8px}.quest-copy b{font-size:12px}}</style><div class="quest-hero"><div class="quest-hero-top"><span class="quest-brand">WellDay Quest</span><span class="quest-stats"><span class="quest-stat">✦ ' + xp + ' XP</span><span class="quest-stat">◉ ' + (10 + count * 2) + '</span></span></div><h1 class="quest-title">14-day starter trail</h1><p>Small real-world actions, one gentle day at a time.</p></div><div class="quest-tabbar"><span><button class="quest-tab ' + (week === 0 ? 'is-active' : '') + '" type="button">Week 1 · Begin</button> <button class="quest-tab ' + (week === 1 ? 'is-active' : '') + '" type="button">Week 2 · Build</button></span><span class="quest-progress">' + count + ' / 14 complete</span></div><div class="quest-map">' + route + '</div><section class="quest-detail"><div class="quest-detail-top"><div><span class="quest-label">Day ' + (current + 1) + ' · ' + selected[0] + '</span><h2>' + selected[1] + '</h2><p>' + selected[2] + '</p></div><strong class="quest-reward">+' + selected[3] + ' XP</strong></div><button class="quest-action" type="button" data-quest-day="' + current + '">Complete today’s activity</button></section><p class="quest-fineprint">Gentle progress, not perfection. Progress stays in this browser.</p></section>';
}
