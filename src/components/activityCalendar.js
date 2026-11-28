import { escapeHTML as esc } from './communityUI.js';
import { renderActivityCard } from './activityCard.js';
import { activityStartDate, activitiesOnDate, initialActivityDate, dayKey } from '../data/activitySchedule.js';

export function calendarContext(activities, state) {
  const selectedDate = state.selectedDate || initialActivityDate(activities);
  return { selectedDate, month: state.calendarMonth || selectedDate.slice(0, 7) };
}

export function renderActivityCalendar(activities, state) {
  const { selectedDate, month } = calendarContext(activities, state);
  const dated = activities.filter(activity => activityStartDate(activity));
  const flexible = activities.filter(activity => !activityStartDate(activity));
  const selected = activitiesOnDate(dated, selectedDate);
  const cards = rows => rows.map((activity, index) => renderActivityCard(activity, index, { reason: activity.matchReason })).join('');
  const format = value => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
  const start = new Date(`${month}-01T12:00:00Z`), year = start.getUTCFullYear(), number = start.getUTCMonth();
  const offset = (start.getUTCDay() + 6) % 7, days = new Date(Date.UTC(year, number + 1, 0)).getUTCDate(), today = dayKey();
  let grid = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(label => `<span class="explore-weekday">${label}</span>`).join('');
  grid += '<span class="explore-calendar-blank" aria-hidden="true"></span>'.repeat(offset);
  for (let day = 1; day <= days; day++) {
    const date = `${month}-${String(day).padStart(2, '0')}`, events = activitiesOnDate(dated, date);
    grid += `<button type="button" class="explore-calendar-day ${date === selectedDate ? 'is-selected' : ''} ${date === today ? 'is-today' : ''}" data-calendar-date="${date}" aria-pressed="${date === selectedDate}" aria-label="${format(date)}, ${events.length} ${events.length === 1 ? 'activity' : 'activities'}"><span>${day}</span>${events.length ? `<span class="explore-day-title" aria-hidden="true">${esc(events[0].title)}</span><small aria-hidden="true">${events.length} ${events.length === 1 ? 'activity' : 'activities'}</small>` : ''}</button>`;
  }
  return `<div class="unified-calendar" data-calendar-view>
    ${dated.length ? `<section class="explore-calendar-panel" aria-label="Activity calendar"><div class="explore-month-heading"><div><span>CHOOSE A DAY</span><h3>${start.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h3></div><div><button type="button" data-calendar-shift="-1" aria-label="Previous month">‹</button><button type="button" data-calendar-shift="1" aria-label="Next month">›</button></div></div><div class="explore-calendar-grid">${grid}</div></section>
      <section class="explore-day-agenda" aria-label="Activities on selected date"><div class="explore-agenda-heading"><div><span>ON YOUR CALENDAR</span><h3>${format(selectedDate)}</h3></div><span>${selected.length} ${selected.length === 1 ? 'activity' : 'activities'}</span></div>${selected.length ? `<div class="event-grid">${cards(selected)}</div>` : '<div class="explore-day-empty">No activities on this date. Choose another day, or switch to List to browse all results.</div>'}</section>` : '<div class="explore-day-empty">These activities have no fixed dates. Browse the flexible-date activities below, or switch to List.</div>'}
    ${flexible.length ? `<details class="explore-flexible" ${dated.length ? '' : 'open'}><summary><span><strong>Flexible dates & appointments</strong><small>Contact the provider to arrange a time.</small></span><span>${flexible.length} activities</span></summary><div class="event-grid">${cards(flexible)}</div></details>` : ''}
  </div>`;
}
