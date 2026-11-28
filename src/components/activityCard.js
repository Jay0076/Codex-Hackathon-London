import { escapeHTML as esc } from './communityUI.js';
import { activityGuestButton } from './activityGuests.js';
import { activityDate, activityTime, activityPrice, activityPriceUnit, activityPhoto, activityHref, organizerHref } from './activityPresentation.js';
import { activityStartDate } from '../data/activitySchedule.js';

export function renderActivityCard(activity, index = 0, match = null) {
  return `<article class="event-card photo-activity-card ${activity.isDemo === false ? 'source-listing-card' : ''}" style="--card-delay:${Math.min(index, 5) * 50}ms">
    <a class="event-detail-link activity-photo-link" href="${activityHref(activity.id)}" aria-label="View ${esc(activity.title)}">
      <img class="activity-card-photo" src="${esc(activityPhoto(activity))}" alt="${esc(activity.coverAlt || activity.title)}" width="720" height="480" loading="lazy" decoding="async" />
      <span class="activity-example-label">${activity.isDemo === false ? 'Source listing' : 'Example activity'}</span><span class="activity-category-label">${esc(activity.category)}</span>
    </a>
    <div class="event-info activity-card-info">
      <h3><a href="${activityHref(activity.id)}">${esc(activity.title)}</a></h3>
      <p class="activity-card-description">${esc(activity.description)}</p>
      ${match?.reason ? `<div class="recommendation-reason"><span>✳</span> ${esc(match.reason)}</div>` : ''}
      <dl class="activity-card-facts">
        <div><dt>When</dt><dd>${activityStartDate(activity) ? `<time datetime="${esc(activity.startsAt || activityStartDate(activity))}">${activityDate(activity)}</time>` : activityDate(activity)}<small>${esc(activityTime(activity))}</small></dd></div>
        <div><dt>Where</dt><dd>${esc(activity.placeName)}<small>${esc(activity.city)}${activity.format === 'online' ? ' · Online' : activity.isDemo === false ? '' : ' · demo venue'}</small></dd></div>
        <div class="activity-card-price"><dt>Price</dt><dd>${esc(activityPrice(activity))}<small>${esc(activityPriceUnit(activity))}</small></dd></div>
      </dl>
      ${activity.organizerId ? `<a class="activity-card-host" href="${organizerHref(activity.organizerId)}">Hosted by <strong>${esc(activity.organizer)}</strong><span aria-hidden="true">↗</span></a>` : ''}
      ${activity.isDemo === false ? `<p class="activity-card-source">Listed by ${esc(activity.organizer || activity.source || 'provider')}</p>` : ''}
      ${activity.canRegister === false || activity.isPast ? '' : activityGuestButton(activity)}
    </div>
  </article>`;
}

