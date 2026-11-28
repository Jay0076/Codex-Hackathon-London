import { getCommunityState } from '../data/communityStore.js';
import { icon, escapeHTML as esc } from './communityUI.js';

const categoryIcons = {
  Movement: '↗',
  Mindfulness: '✳',
  Food: '◒',
  Wellness: '✺',
};

export function renderActivityCard(activity, index = 0, match = null) {
  const price = activity.pricingMode === 'free'
    ? 'Free'
    : activity.pricingMode === 'pay-at-venue'
      ? 'Pay at venue'
      : `฿${activity.priceTHB}`;
  const date = new Date(activity.startsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `
    <article class="event-card" style="--card-delay:${index * 70}ms">
      <a class="event-detail-link" href="#/activity/${encodeURIComponent(activity.id)}" aria-label="View ${esc(activity.title)}"><div class="event-art art-${index % 4}">
        <span class="art-orb orb-one"></span><span class="art-orb orb-two"></span>
        <span class="art-label">SAMPLE EVENT</span>
        <span class="art-glyph">${categoryIcons[activity.category] || '✳'}</span>
        <span class="category-pill">${esc(activity.category)}</span>
      </div></a>
      <div class="event-info">
      <div class="event-date">${date} <span>·</span> ${activity.format === 'online' ? 'Online' : `${activity.distanceKm} km away`}</div>
        <h3><a href="#/activity/${encodeURIComponent(activity.id)}">${esc(activity.title)}</a></h3>
        <p>${esc(activity.description)}</p>
      ${match?.reason ? `<div class="recommendation-reason"><span>✳</span> ${esc(match.reason)}</div>` : ''}
        <div class="event-meta"><span class="meta-place">⌖ ${esc(activity.placeName)}</span><span class="event-price ${activity.pricingMode === 'free' ? 'free' : ''}">${esc(price)}</span></div>
        <a class="activity-community-link" href="#/activity/${encodeURIComponent(activity.id)}">${icon('people')} ${(getCommunityState().registrations[activity.id] ?? []).length} registered · See who’s going ${icon('arrow')}</a>
      </div>
    </article>`;
}

