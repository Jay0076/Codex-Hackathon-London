import { loadActivityCatalogue, getExploreActivities } from '../data/activityCatalogue.js';
import { mountChallengeRecommendations } from './panel.js';
import { buildChallengeRecommendationContext } from './model.js';

// Preview fixtures are in memory only. They never seed or overwrite the user's profile.
await loadActivityCatalogue();
const root = document.querySelector('#app');
root.innerHTML = '<main class="page-wrap" style="max-width:760px;padding-bottom:48px"><nav aria-label="Development preview" style="display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px"><strong>PICCA DUO · Challenge</strong><a href="/#/challenge" style="min-height:44px;display:inline-flex;align-items:center;color:inherit">Back to challenge</a></nav><p role="status" style="font-size:12px;color:#536457">Development preview · fictional activity history</p><div data-recommendation-preview></div></main>';
const history = [
  { id: 'preview-walk', category: 'Movement', participation: 'self_reported' },
  { id: 'preview-stretch', category: 'Movement', participation: 'self_reported' },
  { id: 'preview-reflect', category: 'Mindfulness', participation: 'task_completed' },
];
const context = buildChallengeRecommendationContext({ preferences: { interests: ['Movement', 'Mindfulness'], intensity: 'gentle' }, journey: { activities: history } });
export const disposePreview = mountChallengeRecommendations(root.querySelector('[data-recommendation-preview]'), { getContext: () => context, getActivities: getExploreActivities });
// Existing details continue to use the real app router; no plan/completion state is changed here.
window.addEventListener('hashchange', () => { if (window.location.hash) window.location.assign('/' + window.location.hash); });
