import { escapeHTML as esc, icon } from './communityUI.js';
import { activityDate, activityTime, activityPrice, activityPriceUnit, activityPhoto } from './activityPresentation.js';
import { activityStartDate } from '../data/activitySchedule.js';
import { getDemoOrganizer } from '../data/demoOrganizers.js';
import { renderOrganizerCard, renderOrganizerContact } from './organizerUI.js';

export function renderActivityOverview(activity, joined = false) {
  const organizer = getDemoOrganizer(activity.organizerId);
  const example = activity.isDemo !== false;
  const providerCard = `<section class="activity-host-card"><span class="activity-section-kicker">PROVIDER INFORMATION</span><h3>${esc(activity.organizer || activity.source || 'Provider')}</h3><p>Organizer biography and event history have not been supplied with this listing.</p>${activity.sourceUrl ? `<a class="social-button secondary" href="${esc(activity.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open provider listing ${icon('arrow')}</a>` : '<p>Provider contact details are not listed.</p>'}</section>`;
  const list = (items) => (items ?? []).map((item) => `<li>${esc(item)}</li>`).join('');
  return `<header class="activity-detail-heading"><div class="activity-detail-labels"><span>${esc(activity.category)}</span><span>${example ? 'Fictional example' : `Source listing · ${esc(activity.source || 'provider')}`}${activity.isPast ? ' · Past activity' : ''}</span></div><h1>${esc(activity.title)}</h1><p>${esc(activity.description)}</p></header>
    <div class="activity-detail-layout"><div class="activity-detail-main">
      <figure class="activity-detail-cover"><img src="${esc(activityPhoto(activity))}" alt="${esc(activity.coverAlt || activity.title)}" width="1200" height="800" decoding="async" /><figcaption>${example ? 'Illustrative photo · fictional demo activity' : 'Listing image · check the provider for current details'}</figcaption></figure>
      <section class="activity-about"><span class="activity-section-kicker">A LITTLE MORE ABOUT YOUR DAY</span><h2>About this activity</h2><p>${esc(activity.about || activity.description)}</p></section>
      ${activity.agenda?.length ? `<section class="activity-agenda"><h2>How the session flows</h2><ol>${activity.agenda.map((step, index) => `<li><span>${index + 1}</span><p>${esc(step)}</p></li>`).join('')}</ol></section>` : ''}
      ${activity.included?.length || activity.bring?.length ? `<div class="activity-practical"><section><h2>What’s included</h2><ul>${list(activity.included)}</ul></section><section><h2>What to bring</h2><ul>${list(activity.bring)}</ul></section></div>` : '<section class="activity-practical"><p>Check the provider listing for the session outline, inclusions and what to bring.</p></section>'}
      <section class="activity-venue"><h2>${example ? activity.format === 'online' ? 'Joining the session' : 'Where we’ll meet' : 'Venue & joining details'}</h2><strong>${icon('pin')}${esc(activity.placeName)}</strong><p>${esc(activity.address || activity.placeName)}</p><small>${example ? 'Example location for this demo. Do not use it to plan real travel.' : 'Confirm the exact venue or joining instructions with the provider.'}</small></section>
      <p class="activity-fiction-note">${esc(activity.hostNote || 'Fictional demo activity. No real booking or payment is arranged.')}</p>
    </div><aside class="activity-detail-aside">
      <section class="activity-booking-card" aria-label="Activity time, location and price"><span class="activity-section-kicker">THE DETAILS, AT A GLANCE</span>
        <dl class="activity-detail-facts"><div><dt>When</dt><dd>${activityStartDate(activity) ? `<time datetime="${esc(activity.startsAt || activityStartDate(activity))}">${activityDate(activity, true)}</time>` : activityDate(activity, true)}<small>${esc(activityTime(activity))}</small></dd></div><div><dt>Where</dt><dd>${esc(activity.placeName)}<small>${esc(activity.city)}${activity.format === 'online' ? ' · Online' : activity.city ? ', Thailand' : ''}</small></dd></div><div><dt>Price</dt><dd class="activity-detail-price">${esc(activityPrice(activity))}<small>${esc(activityPriceUnit(activity))}</small></dd></div></dl>
        <p class="activity-price-note">${esc(activity.priceDetails || 'Example price only. No payment is collected.')}</p>
        ${activity.isPast ? `<div class="activity-ended">${example ? 'This example activity has ended.' : 'The listed activity dates have passed.'}<br /><a href="#/explore">Explore upcoming activities →</a></div>` : activity.canRegister === false ? `<div class="activity-ended">Contact the provider to arrange an appointment.${activity.sourceUrl ? `<br /><a href="${esc(activity.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open provider listing →</a>` : ''}</div>` : `<button class="social-button ${joined ? 'secondary' : ''}" data-register="${esc(activity.id)}" type="button">${icon(joined ? 'check' : 'plus')}${joined ? 'Cancel demo registration' : 'Join demo guest list'}</button><p class="activity-booking-note">Demo guest list only · no booking or payment</p>`}
      </section>${example ? renderOrganizerCard(organizer) : providerCard}
    </aside></div>${renderOrganizerContact(organizer)}`;
}
