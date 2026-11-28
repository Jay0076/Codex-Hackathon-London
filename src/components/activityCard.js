import { escapeHTML as esc } from './communityUI.js';
import { activityGuestButton } from './activityGuests.js';
import { activityDate, activityTime, activityPrice, activityPhoto, activityHref, organizerHref } from './activityPresentation.js';

export function renderActivityCard(activity, index = 0, match = null) {
  return `<article class="event-card photo-activity-card" style="--card-delay:${Math.min(index, 5) * 50}ms">
    <a class="event-detail-link activity-photo-link" href="${activityHref(activity.id)}" aria-label="View ${esc(activity.title)}">
      <img class="activity-card-photo" src="${esc(activityPhoto(activity))}" alt="${esc(activity.coverAlt || activity.title)}" width="720" height="480" loading="lazy" decoding="async" />
      <span class="activity-example-label">Example activity</span><span class="activity-category-label">${esc(activity.category)}</span>
    </a>
    <div class="event-info activity-card-info">
      <h3><a href="${activityHref(activity.id)}">${esc(activity.title)}</a></h3>
      <p class="activity-card-description">${esc(activity.description)}</p>
      ${match?.reason ? `<div class="recommendation-reason"><span>✳</span> ${esc(match.reason)}</div>` : ''}
      <dl class="activity-card-facts">
        <div><dt>When</dt><dd><time datetime="${esc(activity.startsAt)}">${activityDate(activity)}</time><small>${activityTime(activity)}</small></dd></div>
        <div><dt>Where</dt><dd>${esc(activity.placeName)}<small>${esc(activity.city)}${activity.format === 'online' ? ' · join from anywhere' : ' · demo venue'}</small></dd></div>
        <div class="activity-card-price"><dt>Price</dt><dd>${esc(activityPrice(activity))}<small>${activity.pricingMode === 'pay-at-venue' ? 'per person · pay at venue' : activity.pricingMode === 'free' ? 'No fee' : 'per person'}</small></dd></div>
      </dl>
      ${activity.organizerId ? `<a class="activity-card-host" href="${organizerHref(activity.organizerId)}">Hosted by <strong>${esc(activity.organizer)}</strong><span aria-hidden="true">↗</span></a>` : ''}
      ${activityGuestButton(activity)}
    </div>
  </article>`;
}

