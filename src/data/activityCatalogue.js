import { demoActivities } from './demoActivities.js';
import { setCommunityActivities } from './communityActivities.js';
import { activityStartDate, activityEndDate, dayKey } from './activitySchedule.js';
import { normalizeActivityCategory } from './activityCategories.js';

export function sourceWebsite(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
}

export function normalizeCatalogueActivity(record) {
  if (!record || typeof record.id !== 'string' || !record.id.trim() || typeof record.title !== 'string') throw new Error('Invalid catalogue record');
  const byAppointment = record.format === 'Appointment';
  const validDate = value => !value || /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`)) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
  if (!validDate(record.startDate) || !validDate(record.endDate) || record.startDate && record.endDate && record.endDate < record.startDate) throw new Error('Invalid catalogue dates');
  const description = record.description || 'Open the provider listing for the full activity description and current availability.';
  return {
    ...record, category: normalizeActivityCategory(record.category), isDemo: false, sourceKind: 'catalogue', organizerId: null,
    startsAt: null, endsAt: null, startDate: record.startDate || null, endDate: record.endDate || null,
    timeZone: record.timeZone || null, city: record.city || '', placeName: record.place || 'Venue not listed',
    description, about: description, address: [record.place, record.city].filter(Boolean).join(', ') || 'Location not listed by the provider.',
    format: record.format === 'Online' ? 'online' : ['In-person', 'Package', 'Class', 'Appointment'].includes(record.format) ? 'in-person' : 'unspecified',
    languages: record.language ? [record.language] : [], interestTags: Array.isArray(record.interestTags) ? record.interestTags : [],
    byAppointment, canRegister: !byAppointment,
    isPast: Boolean(record.startDate && (record.endDate || record.startDate) < dayKey()),
    sourceUrl: sourceWebsite(record.websiteUrl || record.posterSource || (record.source === 'HDmall' ? 'https://hdmall.co.th/' : null)),
    coverImage: record.posterUrl, coverAlt: record.posterAlt || `${record.title} · listing image`,
    priceDetails: record.priceTHB == null && record.pricingMode !== 'free' ? 'Price not listed. Check the provider page for current fees.' : 'Listed price; package conditions may apply. Confirm the fee and inclusions with the provider.',
    hostNote: `Source listing: ${record.source || 'provider'}. Confirm dates, fees and availability on the provider page. Guest lists in PICCA DUO remain a local demo, not a booking.`,
  };
}

export function combineExploreActivities(records = []) {
  if (!Array.isArray(records)) throw new Error('Invalid activity catalogue');
  const catalogue = records.map(normalizeCatalogueActivity);
  const time = value => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Bangkok' }).format(date);
  };
  const examples = demoActivities.map(activity => ({ ...activity, sourceKind: 'example', source: 'PICCA DUO demo', timeZone: 'Asia/Bangkok', startDate: activityStartDate(activity), endDate: activityEndDate(activity), startTime: time(activity.startsAt), endTime: time(activity.endsAt), canRegister: true }));
  const combined = [...catalogue, ...examples];
  if (new Set(combined.map(activity => activity.id)).size !== combined.length) throw new Error('Activity IDs must stay unique');
  return combined;
}

let activities = combineExploreActivities();
let status = 'idle', error = '', pending;
export const getExploreActivities = () => activities;
export const getCatalogueState = () => ({ status, error });
export const getExploreCategories = () => [...new Set(activities.flatMap(activity => activity.facets ? Object.keys(activity.facets) : [activity.category]))].sort();

export async function loadActivityCatalogue({ fetchImpl = globalThis.fetch, force = false } = {}) {
  if (pending) return pending;
  if (status === 'ready' && !force) return activities;
  status = 'loading'; error = '';
  pending = Promise.resolve().then(async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetchImpl('/data/activities.json', { signal: controller.signal });
      if (!response.ok) throw new Error('Catalogue unavailable');
      const combined = combineExploreActivities(await response.json());
      setCommunityActivities(combined);
      activities = combined; status = 'ready';
    } catch {
      status = 'error';
      error = activities.some(activity => !activity.isDemo) ? 'Source listings could not be refreshed. The previous results are still available.' : 'Source listings could not be loaded. Example activities are still available.';
    } finally { clearTimeout(timeout); }
    return activities;
  }).finally(() => { pending = undefined; });
  return pending;
}
