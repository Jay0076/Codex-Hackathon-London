import { demoActivities } from './demoActivities.js';

/** Demo-only client-side filters and ranking over the shared sample activity records. */
export function getVisibleActivities(preferences, state, healthProfile = null) {
  let activities = [...demoActivities];
  const { filters } = state;
  const distanceFor = activity => state.location && activity.coordinates
    ? distanceKm(state.location, activity.coordinates)
    : activity.distanceKm;

  if (state.category !== 'All') activities = activities.filter((activity) => activity.category === state.category);
  if (filters.price !== 'any') activities = activities.filter((activity) => filters.price === 'free' ? activity.pricingMode === 'free' : activity.pricingMode !== 'free');
  if (filters.intensity !== 'any') activities = activities.filter((activity) => activity.intensity === filters.intensity);
  if (filters.setting !== 'any') activities = activities.filter((activity) => activity.setting === filters.setting);
  if (filters.language !== 'any') activities = activities.filter((activity) => activity.languages.some((language) => language.toLowerCase().includes(filters.language)));
  if (filters.radius !== 'any' && (state.sampleLocation || state.location)) activities = activities.filter((activity) => activity.format === 'online' || distanceFor(activity) <= Number(filters.radius));
  if (filters.area === 'demo' && state.sampleLocation) activities = activities.filter((activity) => activity.format === 'online' || activity.placeName.includes('Demo District'));
  if (filters.date === 'today') activities = activities.filter((activity) => new Date(activity.startsAt).toDateString() === new Date().toDateString());
  if (filters.date === 'week') activities = activities.filter((activity) => new Date(activity.startsAt).getTime() < Date.now() + 14 * 24 * 60 * 60 * 1000);

  const tagsFor = (activity) => [...activity.interestTags, activity.category.toLowerCase()];
  const matchingInterest = (activity) => preferences?.interests?.find((interest) => tagsFor(activity).some((tag) => tag.toLowerCase().includes(interest.toLowerCase())));
  const score = (activity) => {
    const matched = preferences?.interests?.filter((interest) => tagsFor(activity).some((tag) => tag.toLowerCase().includes(interest.toLowerCase()))).length || 0;
    const paceMatch = preferences?.intensity && preferences.intensity !== 'any' && activity.intensity === preferences.intensity ? 0.25 : 0;
    const ageMatch = Number(healthProfile?.age) >= 60 && activity.ageFriendly ? 1.5 : 0;
    return matched + paceMatch + ageMatch;
  };
  const sorters = {
    forYou: (a, b) => score(b) - score(a) || b.popularity - a.popularity,
    nearest: (a, b) => distanceFor(a) - distanceFor(b),
    soonest: (a, b) => new Date(a.startsAt) - new Date(b.startsAt),
    popular: (a, b) => b.popularity - a.popularity,
    price: (a, b) => (a.priceTHB ?? 0) - (b.priceTHB ?? 0),
  };
  activities.sort(sorters[state.sort] || sorters.forYou);

  return activities.map((activity) => {
    const matched = matchingInterest(activity);
    return {
      ...activity,
      distanceKm: activity.format === 'online' ? 0 : Math.round(distanceFor(activity) * 10) / 10,
      matchReason: preferences?.interests?.length && matched ? `Because you like ${matched}` : Number(healthProfile?.age) >= 60 && activity.ageFriendly ? 'A welcoming, gentle community activity' : null,
    };
  });
}

function distanceKm(from, to) {
  const radians = degrees => degrees * Math.PI / 180;
  const lat = radians(to.lat - from.lat);
  const lng = radians(to.lng - from.lng);
  const a = Math.sin(lat / 2) ** 2 + Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(lng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
