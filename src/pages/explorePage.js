import { getVisibleActivities } from '../data/activitySelector.js';
import { getExploreCategories, getCatalogueState } from '../data/activityCatalogue.js';
import { renderActivityCard } from '../components/activityCard.js';
import { renderActivityCalendar } from '../components/activityCalendar.js';
import { escapeHTML as esc } from '../components/communityUI.js';

export function renderExplorePage({ preferences, user, state }) {
  const activities = getVisibleActivities(preferences, state);
  const hasPreferences = Boolean(preferences?.interests?.length);
  const activeFilters = ['date', 'price', 'intensity', 'setting', 'language'].filter(key => state.filters[key] !== 'any').length;
  const catalogue = getCatalogueState();
  const examples = activities.filter(activity => activity.isDemo).length;
  const categories = getExploreCategories();

  return `
    <section class="page-wrap explore-page unified-explore">
      <div class="mobile-kicker"><span class="kicker-spark">✳</span> WELLNESS, YOUR WAY</div>
      <div class="hero-row">
        <div>
          <div class="eyebrow"><span class="eyebrow-line"></span>THOUGHTFUL THINGS TO DO IN THAILAND</div>
          <h1>Find your next<br /><em>good day.</em></h1>
          <p class="hero-copy">Move, pause, and eat well in Thailand.</p>
        </div>
        <div class="hero-side-note"><span class="sun-mark">✳</span><span>Made for curious<br />locals & travellers</span></div>
      </div>

      <a class="personalise-banner ${hasPreferences ? 'has-preferences' : ''}" href="#/profile" data-route="profile">
        <span class="personalise-icon">${hasPreferences ? '✓' : '✳'}</span>
        <span class="personalise-copy"><strong>${hasPreferences ? 'Your picks are personalised' : user ? 'Make your picks more personal' : 'Find activities picked for you'}</strong><small>${hasPreferences ? `${preferences.interests.length} interests saved on this device` : user ? 'Choose a few interests to shape your recommendations' : 'Try a demo sign-in, or keep exploring as a guest'}</small></span>
        <span class="personalise-arrow">${hasPreferences ? 'Edit' : user ? 'Choose interests' : 'Sign in'} <b>→</b></span>
      </a>

      <div class="section-head">
        <div><div class="eyebrow small-eyebrow">EXPLORE AT YOUR OWN PACE</div><h2>Explore activities <span class="count" data-activity-count>${activities.length}</span></h2></div>
        <div class="view-switch" role="group" aria-label="Choose activity view">
          <button class="view-button ${state.view === 'calendar' ? 'is-selected' : ''}" data-view="calendar" aria-pressed="${state.view === 'calendar'}" type="button">Calendar</button>
          <button class="view-button ${state.view === 'list' ? 'is-selected' : ''}" data-view="list" aria-pressed="${state.view === 'list'}" type="button">List</button>
        </div>
      </div>

      <div class="explore-shared-filters" aria-label="Activity filters">
        <label><span>Category</span><select data-category-select aria-label="Activity category"><option value="All">All categories</option>${categories.map(category => `<option value="${esc(category)}" ${state.category === category ? 'selected' : ''}>${esc(category)}</option>`).join('')}</select></label>
        <label><span>Location</span><select data-area aria-label="Activity location">${[['all','All locations'],['Bangkok','Bangkok'],['Chiang Mai','Chiang Mai'],['Phuket','Phuket'],['Online','Online']].map(([value,label]) => `<option value="${value}" ${state.filters.area === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        <label><span>Activities</span><select data-source-filter aria-label="Activity source">${[['all','All activities'],['catalogue','Provider listings'],['example','Example activities']].map(([value,label]) => `<option value="${value}" ${state.filters.source === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        <button class="filter-more" type="button" data-open-filters>More filters${activeFilters ? ` <span>(${activeFilters})</span>` : ''}</button>
        <label class="explore-sort"><span>Sort</span><select data-sort aria-label="Sort activities"><option value="forYou" ${state.sort === 'forYou' ? 'selected' : ''}>${hasPreferences ? 'For you' : 'Featured'}</option><option value="soonest" ${state.sort === 'soonest' ? 'selected' : ''}>Starting soon</option><option value="popular" ${state.sort === 'popular' ? 'selected' : ''}>Most popular</option><option value="price" ${state.sort === 'price' ? 'selected' : ''}>Price: low to high</option></select></label>
      </div>

      ${catalogue.status === 'error' ? `<div class="explore-catalogue-error" role="status">${esc(catalogue.error)} <button type="button" data-retry-catalogue>Try again</button></div>` : ''}
      <div class="explore-results-summary" role="status" aria-live="polite"><span>${activities.length} ${activities.length === 1 ? 'activity' : 'activities'} · ${activities.length - examples} provider listings · ${examples} examples</span><small>Calendar and List share these results and filters.</small></div>
      <section class="results-area" data-results aria-label="Filtered activities">
        ${activities.length ? state.view === 'calendar' ? renderActivityCalendar(activities, state) : `<div class="event-grid" data-list-view>${activities.map((activity,index) => renderActivityCard(activity,index,{reason:activity.matchReason})).join('')}</div>` : '<div class="empty-state"><strong>No activities match those filters.</strong><button type="button" data-clear-filters>Clear filters</button></div>'}
      </section>

      <dialog class="explore-filter-dialog" data-filter-dialog aria-labelledby="filter-title">
          <div class="sheet-handle"></div><div class="sheet-heading"><div><span class="aside-kicker">MAKE IT YOUR KIND OF DAY</span><h2 id="filter-title">Filter activities</h2></div><button type="button" class="sheet-close" data-close-filters aria-label="Close filters">×</button></div>
          <div class="filter-fields">
            ${selectField('date', 'When', [['any','Any time'],['today','Today'],['week','Coming up']], state.filters.date)}
            ${selectField('price', 'Price', [['any','Any price'],['free','Free'],['paid','Paid or pay at venue'],['unknown','Price not listed']], state.filters.price)}
            ${selectField('intensity', 'Activity intensity', [['any','Any intensity'],['gentle','Gentle'],['moderate','Moderate'],['high','High']], state.filters.intensity)}
            ${selectField('setting', 'Setting', [['any','Indoor or outdoor'],['indoor','Indoor'],['outdoor','Outdoor']], state.filters.setting)}
            ${selectField('language', 'Language', [['any','Any language'],['english','English'],['thai','Thai']], state.filters.language)}
          </div>
          <div class="sheet-actions"><button class="clear-button" type="button" data-clear-filters>Clear all</button><button class="primary-button" type="button" data-apply-filters>Apply filters <span>→</span></button></div>
      </dialog>
    </section>`;
}

function selectField(name, label, options, selectedValue = 'any') {
  return `<label class="filter-field" for="explore-filter-${name}"><span>${label}</span><select id="explore-filter-${name}" name="${name}" aria-label="${label}">${options.map(([value, text]) => `<option value="${value}" ${selectedValue === value ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`;
}
