import { activityStartDate, activityEndDate } from '../data/activitySchedule.js';

export const activityHref = (id) => `#/activity/${encodeURIComponent(id)}`;
export const organizerHref = (id) => `#/organizer/${encodeURIComponent(id)}`;
export const activityPhoto = (activity) => /^\/assets\/community\/[a-z0-9-]+\.(webp|jpg|png)$/.test(activity.coverImage ?? '') ? activity.coverImage : '/assets/community/forest.webp';
export const activityDate = (activity, long = false) => {
  const date = activityStartDate(activity);
  if (!date) return activity.byAppointment ? 'By appointment' : activity.schedule === 'recurring' ? 'Recurring activity' : 'Date not listed';
  const format = value => new Intl.DateTimeFormat('en-GB', { weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short', ...(long ? { year: 'numeric' } : {}), timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
  const end = activityEndDate(activity);
  return `${format(date)}${end && end !== date ? ` – ${format(end)}` : ''}`;
};
export const activityTime = (activity) => {
  if (!activityStartDate(activity)) return activity.byAppointment ? 'Arrange a time with the provider' : 'Check the provider for dates and times';
  if (activity.isDemo === false) {
    if (!activity.startTime) return 'Time not listed';
    const zone = activity.timeZone === 'Asia/Bangkok' ? 'ICT (UTC+7)' : activity.timeZone || 'time zone not listed';
    return `${activity.startTime}${activity.endTime ? `–${activity.endTime}` : ''} ${zone}`;
  }
  const format = (date) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Bangkok' }).format(new Date(date));
  return `${format(activity.startsAt)}${activity.endsAt ? `–${format(activity.endsAt)}` : ''} ICT (UTC+7)`;
};
export const activityPrice = (activity) => activity.pricingMode === 'free' ? 'Free' : Number.isFinite(activity.priceTHB) ? `${activity.priceQualifier === 'from' ? 'From ' : ''}฿${activity.priceTHB.toLocaleString('en-GB')}` : 'Price not listed';
export const activityPriceUnit = activity => activity.isDemo === false ? activity.pricingMode === 'free' ? 'Listed as free' : 'Check provider terms' : activity.pricingMode === 'free' ? 'No fee' : `per person${activity.pricingMode === 'pay-at-venue' ? ' · pay at venue' : ''}`;
