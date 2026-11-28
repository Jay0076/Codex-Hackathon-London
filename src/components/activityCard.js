import { escapeHTML as esc } from './communityUI.js';
import { activityGuestButton } from './activityGuests.js';
import { getChallengeState } from '../data/challengeStore.js';
import { normalizeActivityCategory } from '../data/activityCategories.js';

const categoryPhotos = {
  'Fitness & Physical Wellness': '/assets/community/yoga.webp',
  'Mental & Emotional Wellness': '/assets/community/journal.webp',
  'Nutrition & Healthy Eating': '/assets/community/salad.webp',
  'Health & Medical Wellness': '/assets/community/forest.webp',
};

export function renderActivityCard(activity, index = 0, match = null) {
  const inChallenge = getChallengeState().activityIds.includes(activity.id);
  const price = activity.pricingMode === 'free'
    ? 'Free'
    : activity.pricingMode === 'pay-at-venue'
      ? 'Pay at venue'
      : `฿${activity.priceTHB}`;
  const date = new Date(activity.startsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `
    <article class="event-card" style="--card-delay:${index * 70}ms">
      <a class="event-detail-link" href="#/activity/${encodeURIComponent(activity.id)}" aria-label="View ${esc(activity.title)}"><div class="event-art art-${index % 4}">
        <img class="event-photo" src="${categoryPhotos[normalizeActivityCategory(activity.category)] || categoryPhotos['Health & Medical Wellness']}" alt="" loading="lazy" />
        <span class="event-photo-shade" aria-hidden="true"></span>
        <span class="category-pill">${esc(activity.category)}</span>
      </div></a>
      <div class="event-info">
      <div class="event-date">${date} <span>·</span> ${activity.format === 'online' ? 'Online' : `${activity.distanceKm} km away`}</div>
        <h3><a href="#/activity/${encodeURIComponent(activity.id)}">${esc(activity.title)}</a></h3>
        <p>${esc(activity.description)}</p>
      ${match?.reason ? `<div class="recommendation-reason"><span>✳</span> ${esc(match.reason)}</div>` : ''}
        <div class="event-meta"><span class="meta-place">⌖ ${esc(activity.placeName)}</span><span class="event-price ${activity.pricingMode === 'free' ? 'free' : ''}">${esc(price)}</span></div>
        <div class="event-card-actions">${activityGuestButton(activity)}<button class="challenge-add-button ${inChallenge ? 'is-added' : ''}" type="button" data-add-challenge="${esc(activity.id)}" aria-pressed="${inChallenge}">${inChallenge ? 'In your trail · Remove' : 'Add to Snack Challenge'} <span>${inChallenge ? '✓' : '+'}</span></button></div>
      </div>
    </article>`;
}

