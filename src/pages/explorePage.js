import './bangkokCalendar.js';
import { demoActivities } from '../data/demoActivities.js';
import { ACTIVITY_CATEGORIES } from '../data/activityCategories.js';
import { getVisibleActivities } from '../data/activitySelector.js';
import { renderActivityCard } from '../components/activityCard.js';
import { renderMapPanel } from '../components/mapPanel.js';

const categories = ['All', ...ACTIVITY_CATEGORIES];

export function renderExplorePage({ preferences, user, healthProfile, state }) {
  const activities = getVisibleActivities(preferences, state, healthProfile);
  const hasPreferences = Boolean(preferences?.interests?.length);
  const activeFilters = Object.entries(state.filters).filter(([key, value]) => !['radius', 'area'].includes(key) && value !== 'any').length;
  const mapMarkup = renderMapPanel(activities);

  return `
    <section class="page-wrap explore-page">
      <div class="mobile-kicker">WELLNESS, YOUR WAY</div>
      <div class="hero-row">
        <div>
          <div class="eyebrow"><span class="eyebrow-line"></span>THOUGHTFUL THINGS TO DO IN THAILAND</div>
          <h1>Less willpower.<br /> <em>More play.</em></h1>
          <p class="hero-copy">Move, pause, and eat well in Thailand.</p>
        </div>
        <div class="hero-side-note"><span class="sun-mark">✳</span><span>Made for curious<br />locals & travellers</span></div>
      </div>

      <link rel="stylesheet" href="/src/pages/bangkokCalendar.css">
      <bangkok-calendar></bangkok-calendar>

      ${(user || hasPreferences) ? `<a class="personalise-banner ${hasPreferences ? 'has-preferences' : ''}" href="#/profile" data-route="profile">
        <span class="personalise-icon">${hasPreferences ? '✓' : '✳'}</span>
        <span class="personalise-copy"><strong>${hasPreferences ? 'Your picks are personalised' : user ? 'Make your picks more personal' : 'Find activities picked for you'}</strong><small>${hasPreferences ? `${preferences.interests.length} interests saved on this device` : user ? 'Choose a few interests to shape your recommendations' : 'Try a demo sign-in, or keep exploring as a guest'}</small></span>
        <span class="personalise-arrow">${hasPreferences ? 'Edit' : user ? 'Choose interests' : 'Sign in'} <b>→</b></span>
      </a>` : ''}

      <div class="explore-controls">
        <label class="location-control"><span class="control-icon">⌖</span><span class="control-copy"><small>EXPLORE NEAR</small><select data-area aria-label="Choose an area"><option value="all">${state.location ? 'Near me' : state.sampleLocation ? 'Demo District' : 'Choose an area'}</option><option value="demo">Demo District</option></select></span></label>
        <label class="radius-control"><span class="control-copy"><small>SEARCH RADIUS</small><select data-radius aria-label="Choose search radius"><option value="5" ${state.filters.radius === '5' ? 'selected' : ''}>Within 5 km</option><option value="10" ${state.filters.radius === '10' ? 'selected' : ''}>Within 10 km</option><option value="20" ${state.filters.radius === '20' ? 'selected' : ''}>Within 20 km</option><option value="any" ${state.filters.radius === 'any' ? 'selected' : ''}>Any distance</option></select></span></label>
        <button class="location-button ${state.sampleLocation || state.location ? 'is-on' : ''}" type="button" data-use-location><span>◎</span><span class="location-button-label">${state.location ? 'Location on' : state.sampleLocation ? 'Demo location on' : 'Use my location'}</span></button>
      </div>
      ${state.locationMessage ? `<p class="location-status" role="status">${state.locationMessage}</p>` : ''}

      <div class="section-head">
          <div><div class="eyebrow small-eyebrow">${hasPreferences ? 'PICKED FOR YOUR PROFILE' : 'EXPLORE AT YOUR OWN PACE'}</div><h2>${hasPreferences ? 'Recommended for you' : 'Explore activities'} <span class="count">${activities.length}</span></h2></div>
        <div class="view-switch" role="group" aria-label="Choose activity view">
          <button class="view-button ${state.view === 'list' ? 'is-selected' : ''}" data-view="list" type="button"><span>☷</span> List</button>
          <button class="view-button ${state.view === 'map' ? 'is-selected' : ''}" data-view="map" type="button"><span>⌖</span> Map</button>
        </div>
      </div>

      <div class="filter-row">
        <div class="category-filters" role="group" aria-label="Filter by category">
          ${categories.map((category) => `<button class="category-chip ${state.category === category ? 'is-active' : ''}" data-category="${category}" type="button">${category === 'All' ? 'All activities' : category}</button>`).join('')}
          <button class="filter-more" type="button" data-open-filters>＋ <span>Filters</span>${activeFilters ? `<i>${activeFilters}</i>` : ''}</button>
        </div>
        <label class="sort-control"><span>Sort</span><select data-sort aria-label="Sort activities"><option value="forYou" ${state.sort === 'forYou' ? 'selected' : ''}>${hasPreferences ? 'For you' : 'Featured'}</option><option value="nearest" ${state.sort === 'nearest' ? 'selected' : ''}>Nearest</option><option value="soonest" ${state.sort === 'soonest' ? 'selected' : ''}>Starting soon</option><option value="popular" ${state.sort === 'popular' ? 'selected' : ''}>Most popular</option><option value="price" ${state.sort === 'price' ? 'selected' : ''}>Price: low to high</option></select><b>⌄</b></label>
      </div>

      <div class="content-layout ${state.view === 'map' ? 'map-only' : ''}">
        <section class="results-area" data-results ${state.view === 'map' ? 'hidden' : ''}>
          <div class="results-note"><span class="results-dot"></span>${hasPreferences ? 'All activities · Ranked around your interests' : 'All sample activities'} <span class="note-separator">·</span> Demo content</div>
          ${activities.length ? `<div class="event-grid">${activities.map((activity, index) => renderActivityCard(activity, index, { reason: activity.matchReason })).join('')}</div>` : `<div class="empty-state"><span>✳</span><strong>No activities match those filters.</strong><button type="button" data-clear-filters>Clear filters</button></div>`}
        </section>
        <div class="map-view-wrap" data-map ${state.view !== 'map' ? 'hidden' : ''}>
          ${mapMarkup}
          <div class="map-side-caption"><strong>Find your kind of well.</strong><span>Illustrative map · sample activity locations</span></div>
        </div>
        <aside class="map-aside">
          ${mapMarkup}
          <div class="map-aside-bottom"><div><span class="aside-kicker">SMALL STEPS, GOOD MOMENTUM</span><strong>Build a trail<br />that feels like<br />your kind of day.</strong></div><a href="#/challenge" data-route="challenge">Open Snack Challenge <span>↗</span></a></div>
        </aside>
      </div>
      <div class="placeholder-banner"><span class="banner-icon">✳</span><span><strong>Local knowledge makes this better.</strong> Event details and place names are fictional placeholders for the Thailand team to verify.</span></div>

      <div class="sheet-overlay" data-filter-sheet hidden>
        <button class="sheet-backdrop" type="button" data-close-filters aria-label="Close filters"></button>
        <section class="filter-sheet" role="dialog" aria-modal="true" aria-labelledby="filter-title">
          <div class="sheet-handle"></div><div class="sheet-heading"><div><span class="aside-kicker">MAKE IT YOUR KIND OF DAY</span><h2 id="filter-title">Filter activities</h2></div><button type="button" class="sheet-close" data-close-filters aria-label="Close filters">×</button></div>
          <div class="filter-fields">
            ${selectField('date', 'When', [['any','Any time'],['today','Today'],['week','Coming up']], state.filters.date)}
            ${selectField('price', 'Price', [['any','Any price'],['free','Free'],['paid','Paid or pay at venue']], state.filters.price)}
            ${selectField('intensity', 'Activity intensity', [['any','Any intensity'],['gentle','Gentle'],['moderate','Moderate'],['high','High']], state.filters.intensity)}
            ${selectField('setting', 'Setting', [['any','Indoor or outdoor'],['indoor','Indoor'],['outdoor','Outdoor']], state.filters.setting)}
            ${selectField('language', 'Language', [['any','Any language'],['english','English'],['thai','Thai']], state.filters.language)}
          </div>
          <div class="sheet-actions"><button class="clear-button" type="button" data-clear-filters>Clear all</button><button class="primary-button" type="button" data-apply-filters>Show ${activities.length} activities <span>→</span></button></div>
        </section>
      </div>
    </section>`;
}

function selectField(name, label, options, selectedValue = 'any') {
  return `<label class="filter-field"><span>${label}</span><select name="${name}">${options.map(([value, text]) => `<option value="${value}" ${selectedValue === value ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`;
}
