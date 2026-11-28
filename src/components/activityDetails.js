import { escapeHTML as esc, icon } from './communityUI.js';
import { activityDate, activityTime, activityPrice, activityPhoto } from './activityPresentation.js';
import { getDemoOrganizer } from '../data/demoOrganizers.js';
import { renderOrganizerCard, renderOrganizerContact } from './organizerUI.js';

export function renderActivityOverview(activity, joined = false) {
  const organizer = getDemoOrganizer(activity.organizerId);
  const list = (items) => (items ?? []).map((item) => `<li>${esc(item)}</li>`).join('');
  return `<header class="activity-detail-heading"><div class="activity-detail-labels"><span>${esc(activity.category)}</span><span>Fictional example${activity.isPast ? ' · Past activity' : ''}</span></div><h1>${esc(activity.title)}</h1><p>${esc(activity.description)}</p></header>
    <div class="activity-detail-layout"><div class="activity-detail-main">
      <figure class="activity-detail-cover"><img src="${esc(activityPhoto(activity))}" alt="${esc(activity.coverAlt || activity.title)}" width="1200" height="800" decoding="async" /><figcaption>Illustrative photo · fictional demo activity</figcaption></figure>
      <section class="activity-about"><span class="activity-section-kicker">A LITTLE MORE ABOUT YOUR DAY</span><h2>About this activity</h2><p>${esc(activity.about || activity.description)}</p></section>
      <section class="activity-agenda"><h2>How the session flows</h2><ol>${(activity.agenda ?? []).map((step, index) => `<li><span>${index + 1}</span><p>${esc(step)}</p></li>`).join('')}</ol></section>
      <div class="activity-practical"><section><h2>What’s included</h2><ul>${list(activity.included)}</ul></section><section><h2>What to bring</h2><ul>${list(activity.bring)}</ul></section></div>
      <section class="activity-venue"><h2>${activity.format === 'online' ? 'Joining the session' : 'Where we’ll meet'}</h2><strong>${icon('pin')}${esc(activity.placeName)}</strong><p>${esc(activity.address || activity.placeName)}</p><small>Example location for this demo. Do not use it to plan real travel.</small></section>
      <p class="activity-fiction-note">${esc(activity.hostNote || 'Fictional demo activity. No real booking or payment is arranged.')}</p>
    </div><aside class="activity-detail-aside">
      <section class="activity-booking-card" aria-label="Activity time, location and price"><span class="activity-section-kicker">THE DETAILS, AT A GLANCE</span>
        <dl class="activity-detail-facts"><div><dt>When</dt><dd><time datetime="${esc(activity.startsAt)}">${activityDate(activity, true)}</time><small>${activityTime(activity)}</small></dd></div><div><dt>Where</dt><dd>${esc(activity.placeName)}<small>${esc(activity.city)}${activity.format === 'online' ? ' · Online' : ', Thailand'}</small></dd></div><div><dt>Price</dt><dd class="activity-detail-price">${esc(activityPrice(activity))}<small>${activity.pricingMode === 'free' ? 'No fee' : `per person${activity.pricingMode === 'pay-at-venue' ? ' · pay at venue' : ''}`}</small></dd></div></dl>
        <p class="activity-price-note">${esc(activity.priceDetails || 'Example price only. No payment is collected.')}</p>
        ${activity.isPast ? '<div class="activity-ended">This example activity has ended.<br /><a href="#/explore">Explore upcoming activities →</a></div>' : `<button class="social-button ${joined ? 'secondary' : ''}" data-register="${esc(activity.id)}" type="button">${icon(joined ? 'check' : 'plus')}${joined ? 'Cancel demo registration' : 'Join demo guest list'}</button><p class="activity-booking-note">Demo guest list only · no booking or payment</p>`}
      </section>${renderOrganizerCard(organizer)}
    </aside></div>${renderOrganizerContact(organizer)}`;
}
