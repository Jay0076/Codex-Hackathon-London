import { demoActivities } from './demoActivities.js';

/** Demo-only client-side filters and ranking over the shared sample activity records. */
export function getVisibleActivities(preferences, state) {
  let activities = [...demoActivities];
  const { filters } = state;

  if (state.category !== 'All') activities = activities.filter((activity) => activity.category === state.category);
  if (filters.price !== 'any') activities = activities.filter((activity) => filters.price === 'free' ? activity.pricingMode === 'free' : activity.pricingMode !== 'free');
  if (filters.intensity !== 'any') activities = activities.filter((activity) => activity.intensity === filters.intensity);
  if (filters.setting !== 'any') activities = activities.filter((activity) => activity.setting === filters.setting);
  if (filters.language !== 'any') activities = activities.filter((activity) => activity.languages.some((language) => language.toLowerCase().includes(filters.language)));
  if (filters.radius !== 'any' && state.sampleLocation) activities = activities.filter((activity) => activity.format === 'online' || activity.distanceKm <= Number(filters.radius));
  if (filters.area === 'demo' && state.sampleLocation) activities = activities.filter((activity) => activity.format === 'online' || activity.placeName.includes('Demo District'));
  if (filters.date === 'today') activities = activities.filter((activity) => new Date(activity.startsAt).toDateString() === new Date().toDateString());
  if (filters.date === 'week') activities = activities.filter((activity) => new Date(activity.startsAt).getTime() < Date.now() + 14 * 24 * 60 * 60 * 1000);

  const tagsFor = (activity) => [...activity.interestTags, activity.category.toLowerCase()];
  const matchingInterest = (activity) => preferences?.interests?.find((interest) => tagsFor(activity).some((tag) => tag.toLowerCase().includes(interest.toLowerCase())));
  const score = (activity) => {
    const matched = preferences?.interests?.filter((interest) => tagsFor(activity).some((tag) => tag.toLowerCase().includes(interest.toLowerCase()))).length || 0;
    return matched + (preferences?.intensity && preferences.intensity !== 'any' && activity.intensity === preferences.intensity ? 0.25 : 0);
  };
  const sorters = {
    forYou: (a, b) => score(b) - score(a) || b.popularity - a.popularity,
    nearest: (a, b) => a.distanceKm - b.distanceKm,
    soonest: (a, b) => new Date(a.startsAt) - new Date(b.startsAt),
    popular: (a, b) => b.popularity - a.popularity,
    price: (a, b) => (a.priceTHB ?? 0) - (b.priceTHB ?? 0),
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

