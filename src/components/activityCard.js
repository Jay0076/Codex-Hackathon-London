import { getCommunityState } from '../data/communityStore.js';
import { icon } from './communityUI.js';

const categoryIcons = {
  Movement: '↗',
  Mindfulness: '✳',
  Food: '◒',
  Wellness: '✺',
};

export function renderActivityCard(activity, index = 0) {
  const price = activity.pricingMode === 'free'
    ? 'Free'
    : activity.pricingMode === 'pay-at-venue'
      ? 'Pay at venue'
      : `฿${activity.priceTHB}`;
  const date = new Date(activity.startsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `
    <article class="event-card" style="--card-delay:${index * 70}ms">
      <div class="event-art art-${index % 4}">
        <span class="art-orb orb-one"></span><span class="art-orb orb-two"></span>
        <span class="art-label">SAMPLE EVENT</span>
        <span class="art-glyph">${categoryIcons[activity.category] || '✳'}</span>
        <span class="category-pill">${activity.category}</span>
      </div>
      <div class="event-info">
        <div class="event-date">${date} <span>·</span> ${activity.format === 'online' ? 'Online' : 'In person'}</div>
        <h3>${activity.title}</h3>
        <p>${activity.description}</p>
        <div class="event-meta"><span class="meta-place">⌖ ${activity.placeName}</span><span class="event-price ${activity.pricingMode === 'free' ? 'free' : ''}">${price}</span></div>
        <a class="activity-community-link" href="#/activity/${activity.id}">${icon('people')} ${(getCommunityState().registrations[activity.id] ?? []).length} registered · See who’s going ${icon('arrow')}</a>
      </div>
    </article>`;
}

