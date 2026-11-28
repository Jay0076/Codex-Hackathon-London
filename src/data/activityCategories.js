export const ACTIVITY_CATEGORIES = [
  'Health & Medical Wellness',
  'Nutrition & Healthy Eating',
  'Fitness & Physical Wellness',
  'Mental & Emotional Wellness',
  'Social & Community Wellness',
];

const CATEGORY_ALIASES = {
  movement: 'Fitness & Physical Wellness',
  fitness: 'Fitness & Physical Wellness',
  food: 'Nutrition & Healthy Eating',
  nutrition: 'Nutrition & Healthy Eating',
  mindfulness: 'Mental & Emotional Wellness',
  social: 'Social & Community Wellness',
  community: 'Social & Community Wellness',
  wellness: 'Health & Medical Wellness',
  'medical & healthcare': 'Health & Medical Wellness',
};

export function normalizeActivityCategory(value) {
  const label = String(value ?? '').trim();
  if (!label) return label;
  const canonical = ACTIVITY_CATEGORIES.find((category) => category.toLowerCase() === label.toLowerCase());
  return canonical || CATEGORY_ALIASES[label.toLowerCase()] || label;
}
