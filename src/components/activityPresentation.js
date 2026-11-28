export const activityHref = (id) => `#/activity/${encodeURIComponent(id)}`;
export const organizerHref = (id) => `#/organizer/${encodeURIComponent(id)}`;
export const activityPhoto = (activity) => /^\/assets\/community\/[a-z0-9-]+\.(webp|jpg|png)$/.test(activity.coverImage ?? '') ? activity.coverImage : '/assets/community/forest.webp';
export const activityDate = (activity, long = false) => new Intl.DateTimeFormat('en-GB', { weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short', ...(long ? { year: 'numeric' } : {}), timeZone: 'Asia/Bangkok' }).format(new Date(activity.startsAt));
export const activityTime = (activity) => {
  const format = (date) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Bangkok' }).format(new Date(date));
  return `${format(activity.startsAt)}${activity.endsAt ? `–${format(activity.endsAt)}` : ''} ICT (UTC+7)`;
};
export const activityPrice = (activity) => activity.pricingMode === 'free' ? 'Free' : Number.isFinite(activity.priceTHB) ? `฿${activity.priceTHB.toLocaleString('en-GB')}` : 'Ask the host';
