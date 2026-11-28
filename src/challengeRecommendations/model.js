/** Pure matching contract. Plans and registrations never count as participation. */
const paces = ['any', 'gentle', 'moderate', 'high'];
const clean = (value, max = 100) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const strings = (value, max = 24) => [...new Set((Array.isArray(value) ? value : []).filter(v => typeof v === 'string').map(v => clean(v)).filter(Boolean))].slice(0, max);
const categoryFor = value => ({ fitness: 'movement', 'fitness & physical wellness': 'movement', 'wellness events': 'wellness', nutrition: 'food', 'nutrition & healthy eating': 'food', 'mental & emotional wellness': 'mindfulness' }[clean(value).toLowerCase()] || clean(value).toLowerCase());
const matches = (left, right) => categoryFor(left) === categoryFor(right);

export function normalizeRecommendationContext(value = {}) {
  const preferences = value.preferences || {};
  const brief = value.healthBrief;
  return {
    schemaVersion: '1.0', isDemo: value.isDemo === true,
    preferences: {
      interests: strings(preferences.interests, 12),
      intensity: paces.includes(preferences.intensity) ? preferences.intensity : 'any',
      city: clean(preferences.city),
      budgetTHB: typeof preferences.budgetTHB === 'number' && Number.isFinite(preferences.budgetTHB) && preferences.budgetTHB >= 0 ? preferences.budgetTHB : null,
    },
    history: (Array.isArray(value.history) ? value.history : []).slice(-100).filter(item =>
      item && ['self_reported', 'organizer_confirmed', 'task_completed'].includes(item.participation) && clean(item.category)
    ).map(item => ({ id: clean(item.id), category: clean(item.category), participation: item.participation })),
    excludedActivityIds: strings(value.excludedActivityIds, 200),
    healthBrief: brief ? {
      careLevel: ['wellness', 'professional_review', 'urgent'].includes(brief.careLevel) ? brief.careLevel : 'professional_review',
      requiresProfessionalClearance: brief.requiresProfessionalClearance !== false,
      categories: strings(brief.categories, 8), interestTags: strings(brief.interestTags, 12),
      preferredIntensity: paces.includes(brief.preferredIntensity) ? brief.preferredIntensity : 'gentle',
      city: clean(brief.city),
      budgetTHB: typeof brief.budgetTHB === 'number' && Number.isFinite(brief.budgetTHB) && brief.budgetTHB >= 0 ? brief.budgetTHB : null,
      avoid: strings(brief.avoid, 8),
    } : null,
  };
}

export function recommendationGate(value) {
  const context = normalizeRecommendationContext(value);
  if (context.healthBrief && (context.healthBrief.careLevel !== 'wellness' || context.healthBrief.requiresProfessionalClearance || context.healthBrief.avoid.length)) return 'review';
  return 'ready';
}

const bangkokDay = now => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now));
const validDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

/** Hard constraints run before either local scoring or AI ranking. Missing facts stay unknown. */
export function matchChallengeActivities(value, activities, { now = Date.now(), limit = 24 } = {}) {
  const context = normalizeRecommendationContext(value);
  if (recommendationGate(context) !== 'ready') return [];
  const { preferences: pref, healthBrief: brief } = context;
  const budgets = [pref.budgetTHB, brief?.budgetTHB].filter(v => typeof v === 'number');
  const budget = budgets.length ? Math.min(...budgets) : null;
  const pacesToMatch = [pref.intensity, brief?.preferredIntensity].filter(p => p && p !== 'any');
  const cities = [pref.city, brief?.city].filter(city => city && city !== 'Anywhere in Thailand');
  const seen = new Set(), today = bangkokDay(now);
  const ranked = [];
  for (const activity of Array.isArray(activities) ? activities : []) {
    if (!activity || !clean(activity.id) || !clean(activity.title, 200) || seen.has(activity.id)) continue;
    seen.add(activity.id);
    if (context.excludedActivityIds.includes(activity.id) || context.history.some(item => item.id === activity.id && item.participation !== 'task_completed') || activity.isPast || activity.byAppointment || !['movement', 'mindfulness', 'food', 'wellness'].includes(categoryFor(activity.category))) continue;
    const online = activity.format === 'online';
    if (!online && cities.some(city => city !== activity.city)) continue;
    if (pacesToMatch.some(pace => !paces.includes(activity.intensity) || activity.intensity === 'any' || paces.indexOf(activity.intensity) > paces.indexOf(pace))) continue;
    if (brief && activity.intensity === 'high') continue;
    const free = activity.pricingMode === 'free';
    if (budget !== null && !free && (typeof activity.priceTHB !== 'number' || !Number.isFinite(activity.priceTHB) || activity.priceTHB < 0 || activity.priceTHB > budget)) continue;
    if (activity.startsAt) {
      const start = Date.parse(activity.startsAt), end = Date.parse(activity.endsAt);
      if (!Number.isFinite(start) || (Number.isFinite(end) ? end : start) < now) continue;
    } else if (activity.startDate || activity.endDate) {
      if (!validDay(activity.startDate) || activity.endDate && (!validDay(activity.endDate) || activity.endDate < activity.startDate) || (activity.endDate || activity.startDate) < today) continue;
    } else if (!['recurring', 'ongoing'].includes(activity.schedule) && activity.formatLabel !== 'Class' && !activity.sourceKind) continue;
    const tags = [activity.category, ...(activity.interestTags || [])];
    const evidence = [];
    const interest = pref.interests.find(i => tags.some(tag => matches(i, tag)));
    if (interest) evidence.push({ id: 'interest', text: `Matches your interest in ${interest.toLowerCase()}.`, weight: 5 });
    const history = context.history.filter(item => matches(item.category, activity.category));
    const reported = history.filter(item => item.participation !== 'task_completed');
    if (reported.length) evidence.push({ id: 'history', text: `Related to ${reported.length} ${activity.category.toLowerCase()} ${reported.length === 1 ? 'activity' : 'activities'} in your participation history.`, weight: Math.min(6, reported.length * 2) });
    else if (history.length) evidence.push({ id: 'tasks', text: `Builds on your completed ${categoryFor(activity.category)} tasks.`, weight: 2 });
    if (brief && (brief.categories.some(c => matches(c, activity.category)) || brief.interestTags.some(i => tags.some(tag => matches(i, tag))))) evidence.push({ id: 'brief', text: 'Matches the activity brief you chose to share.', weight: 4 });
    if (pacesToMatch.length) evidence.push({ id: 'pace', text: `Listed ${activity.intensity} intensity fits your selected pace.`, weight: 1 });
    if (budget !== null) evidence.push({ id: 'budget', text: free ? 'Listed as free to join.' : `Listed price is within your ฿${budget.toLocaleString('en')} budget.`, weight: 1 });
    if (!evidence.length) evidence.push({ id: 'discover', text: 'An idea to explore while you build your preferences.', weight: 0 });
    const notes = [];
    if (!activity.startsAt && !activity.startDate) notes.push('Confirm the next session with the provider.');
    if (!free && (typeof activity.priceTHB !== 'number' || !Number.isFinite(activity.priceTHB))) notes.push('Price is not listed.');
    if (!activity.intensity) notes.push('Intensity is not listed.');
    ranked.push({ activity, evidence, notes, score: evidence.reduce((sum, item) => sum + item.weight, 0) });
  }
  return ranked.sort((a, b) => b.score - a.score || String(a.activity.startDate || a.activity.startsAt || '9999').localeCompare(String(b.activity.startDate || b.activity.startsAt || '9999')) || a.activity.id.localeCompare(b.activity.id)).slice(0, limit);
}

/** Convert host-owned data into the contract without reading or changing its stores. */
export function buildChallengeRecommendationContext({ preferences, journey, challenge, completedTasks = [], healthBrief, isDemo = true } = {}) {
  return normalizeRecommendationContext({
    isDemo, preferences, healthBrief,
    history: [...(journey?.activities || []), ...completedTasks],
    excludedActivityIds: [...(challenge?.activityIds || []), ...(challenge?.completedActivityIds || [])],
  });
}
