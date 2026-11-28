import { getExploreActivities } from './activityCatalogue.js';
import { activityStartDate, activityEndDate, dayKey } from './activitySchedule.js';

/** One filtered activity pool for Calendar and List, retaining unknown provider fields. */
export function getVisibleActivities(preferences, state, records = getExploreActivities(), now = new Date()) {
  let activities = [...records];
  const { filters } = state;

  if (state.category !== 'All') activities = activities.filter((activity) => activity.category === state.category);
  if (filters.source && filters.source !== 'all') activities = activities.filter(activity => activity.sourceKind === filters.source);
  if (filters.area && filters.area !== 'all') activities = activities.filter(activity => filters.area === 'Online' ? activity.format === 'online' : activity.city === filters.area);
  if (filters.price !== 'any') activities = activities.filter(activity => filters.price === 'free' ? activity.pricingMode === 'free' : filters.price === 'unknown' ? activity.priceTHB == null && activity.pricingMode !== 'free' : activity.pricingMode !== 'free' && (Number.isFinite(activity.priceTHB) || ['paid', 'pay-at-venue'].includes(activity.pricingMode)));
  if (filters.intensity !== 'any') activities = activities.filter((activity) => activity.intensity === filters.intensity);
  if (filters.setting !== 'any') activities = activities.filter((activity) => activity.setting === filters.setting);
  if (filters.language !== 'any') activities = activities.filter(activity => (activity.languages || []).some(language => language.toLowerCase().includes(filters.language)));
  const today = dayKey(now), until = dayKey(new Date(new Date(now).getTime() + 14 * 86400000));
  if (filters.date === 'today') activities = activities.filter(activity => activityStartDate(activity) && activityStartDate(activity) <= today && activityEndDate(activity) >= today);
  if (filters.date === 'week') activities = activities.filter(activity => activityStartDate(activity) && activityStartDate(activity) <= until && activityEndDate(activity) >= today);

  const tagsFor = (activity) => [...(activity.interestTags || []), activity.category.toLowerCase()];
  const matchingInterest = (activity) => preferences?.interests?.find((interest) => tagsFor(activity).some((tag) => tag.toLowerCase().includes(interest.toLowerCase())));
  const score = (activity) => {
    const matched = preferences?.interests?.filter((interest) => tagsFor(activity).some((tag) => tag.toLowerCase().includes(interest.toLowerCase()))).length || 0;
    return matched + (preferences?.intensity && preferences.intensity !== 'any' && activity.intensity === preferences.intensity ? 0.25 : 0);
  };
  const sorters = {
    forYou: (a, b) => score(b) - score(a) || (b.popularity ?? -1) - (a.popularity ?? -1),
    soonest: (a, b) => `${activityStartDate(a) || '9999'}T${a.startTime || '99:99'}`.localeCompare(`${activityStartDate(b) || '9999'}T${b.startTime || '99:99'}`),
    popular: (a, b) => (b.popularity ?? -1) - (a.popularity ?? -1),
    price: (a, b) => (a.pricingMode === 'free' ? 0 : a.priceTHB ?? Infinity) - (b.pricingMode === 'free' ? 0 : b.priceTHB ?? Infinity),
  };
  activities.sort(sorters[state.sort] || sorters.forYou);

  return activities.map((activity) => {
    const matched = matchingInterest(activity);
    return {
      ...activity,
      matchReason: preferences?.interests?.length && matched ? `Because you like ${matched}` : null,
    };
  });
}
