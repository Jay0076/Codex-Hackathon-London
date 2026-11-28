export function dayKey(value = new Date(), timeZone = 'Asia/Bangkok') {
  const parts = new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).formatToParts(new Date(value));
  const part = type => parts.find(item => item.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export const activityStartDate = activity => activity.startDate || (activity.startsAt ? dayKey(activity.startsAt, activity.timeZone || 'Asia/Bangkok') : null);
export const activityEndDate = activity => activity.endDate || activityStartDate(activity);
export const activityOnDate = (activity, date) => Boolean(activityStartDate(activity) && activityStartDate(activity) <= date && activityEndDate(activity) >= date);
export const activitiesOnDate = (activities, date) => activities.filter(activity => activityOnDate(activity, date));

export function initialActivityDate(activities, now = new Date()) {
  const today = dayKey(now);
  if (activities.some(activity => activityOnDate(activity, today))) return today;
  const dates = activities.map(activityStartDate).filter(Boolean).sort();
  return dates.find(date => date >= today) || dates[0] || today;
}

export function shiftCalendarMonth(month, amount) {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + amount, 1)).toISOString().slice(0, 7);
}
