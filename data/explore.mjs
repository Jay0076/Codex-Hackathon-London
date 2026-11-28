// Pass the parsed activities.json array to both list and map views.
// Coordinates, when verified, use { latitude, longitude } in decimal degrees.
function distanceKm(a, b) {
  if (!a || !b) return null;
  const radians = degrees => degrees * Math.PI / 180;
  const haversine = Math.sin(radians(b.latitude - a.latitude) / 2) ** 2
    + Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude))
    * Math.sin(radians(b.longitude - a.longitude) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

export function explore(activities, options = {}) {
  const {date, category, pricingMode, language, intensity, setting, location,
    radiusKm, sort = 'recommended', interests = []} = options;
  const results = activities.map(activity => ({
    ...activity, distanceKm: distanceKm(location, activity.coordinates)
  })).filter(a => {
    if (date && (!a.startDate || date < a.startDate || date > (a.endDate ?? a.startDate))) return false;
    if (radiusKm != null && (a.distanceKm == null || a.distanceKm > radiusKm)) return false;
    return (!category || category === a.category) && (!pricingMode || pricingMode === a.pricingMode)
      && (!language || language === a.language) && (!intensity || intensity === a.intensity)
      && (!setting || setting === a.setting);
  });
  // Dated entries use venue-local calendar dates. Unknown times follow timed entries on that day.
  const score = a => [a.category, ...a.interestTags].filter(tag => interests.includes(tag)).length;
  const keys = {
    recommended: a => -score(a),
    nearest: a => a.distanceKm,
    popular: a => a.popularity == null ? null : -a.popularity,
    price: a => a.priceTHB,
    soon: a => a.startDate && a.startDate + 'T' + (a.startTime ?? '99:99')
  };
  if (!Object.hasOwn(keys, sort)) throw new RangeError('Unknown sort option');
  return results.sort((a,b) => {
    const x = keys[sort](a), y = keys[sort](b);
    if (x == null || y == null) return Number(x == null) - Number(y == null);
    return x < y ? -1 : x > y ? 1 : 0;
  });
}
