import { activityGuestButton } from './activityGuests.js';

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
      <div class="event-art art-${index % 4}">
        <span class="art-orb orb-one"></span><span class="art-orb orb-two"></span>
        <span class="art-label">SAMPLE EVENT</span>
        <span class="art-glyph">${categoryIcons[activity.category] || '✳'}</span>
        <span class="category-pill">${activity.category}</span>
      </div>
      <div class="event-info">
      <div class="event-date">${date} <span>·</span> ${activity.format === 'online' ? 'Online' : `${activity.distanceKm} km away`}</div>
        <h3>${activity.title}</h3>
        <p>${activity.description}</p>
      ${match?.reason ? `<div class="recommendation-reason"><span>✳</span> ${match.reason}</div>` : ''}
        <div class="event-meta"><span class="meta-place">⌖ ${activity.placeName}</span><span class="event-price ${activity.pricingMode === 'free' ? 'free' : ''}">${price}</span></div>
        ${activityGuestButton(activity)}
      </div>
    </article>`;
}

