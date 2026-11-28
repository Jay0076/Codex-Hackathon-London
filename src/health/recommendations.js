import { normalizeActivityCategory } from '../data/activityCategories.js';

/** Match existing catalogue records to AI preferences; never invent events or medical clearance. */
export function recommendHealthEvents(result, activities, { now = Date.now(), limit = 3 } = {}) {
  const context = result?.recommendationContext;
  if (!context || result.analysis?.careGuidance?.level !== 'wellness' || context.careLevel !== 'wellness' || context.requiresProfessionalClearance) return [];
  if (!Number.isFinite(context.budgetTHB) || context.budgetTHB < 0) return [];
  const allowedIntensity = context.preferredIntensity === 'gentle' ? ['gentle'] : ['gentle', 'moderate'];
  const categories = (context.categories ?? []).map(normalizeActivityCategory);
  const interests = context.interestTags ?? [];
  return activities.flatMap(activity => {
    const start = Date.parse(activity.startsAt);
    if (!Number.isFinite(start) || start < now || !allowedIntensity.includes(activity.intensity)) return [];
    const free = activity.pricingMode === 'free';
    if (!free && (!Number.isFinite(activity.priceTHB) || activity.priceTHB < 0 || activity.priceTHB > context.budgetTHB)) return [];
    // Fictional demo venues are explicitly labelled; they do not establish a real city match.
    const demoVenue = activity.isDemo === true;
    const unplacedDemo = demoVenue && activity.city === 'Demo City';
    if (activity.format !== 'online' && !unplacedDemo && context.city !== 'Anywhere in Thailand' && activity.city !== context.city) return [];
    const tags = (activity.interestTags ?? []).filter(tag => interests.includes(tag));
    const categoryMatch = categories.includes(normalizeActivityCategory(activity.category));
    if (!tags.length && !categoryMatch) return [];
    const reasons = [tags.length ? `Matches your ${tags.join(' / ')} preferences` : `Matches your ${activity.category.toLowerCase()} preference`, `${activity.intensity} intensity`, free ? 'free to join' : `within your ฿${context.budgetTHB.toLocaleString('en')} budget`];
    return [{ activity, reason: reasons.join(' · '), demoVenue, score: tags.length * 3 + Number(categoryMatch) * 2 }];
  }).sort((a, b) => b.score - a.score || Date.parse(a.activity.startsAt) - Date.parse(b.activity.startsAt)).slice(0, limit);
}
