import { demoActivities } from '../data/demoActivities.js';
import { renderActivityCard } from '../components/activityCard.js';
import { renderMapPanel } from '../components/mapPanel.js';

export function renderExplorePage() {
  return `
    <section class="page-wrap explore-page">
      <div class="hero-row">
        <div>
          <div class="eyebrow"><span class="eyebrow-line"></span>YOUR WELLNESS, YOUR WAY</div>
          <h1>Find your next<br /><em>good day.</em></h1>
          <p class="hero-copy">Discover thoughtful ways to feel well — from movement and mindful moments to nourishing food and local experiences.</p>
        </div>
        <div class="hero-side-note"><span class="sun-mark">✳</span><span>Made for curious<br />locals & travellers</span></div>
      </div>

      <div class="explore-controls">
        <div class="location-control">
          <span class="control-icon">⌖</span>
          <div><small>EXPLORE NEAR</small><button class="text-button" type="button">Choose a location <span>⌄</span></button></div>
        </div>
        <div class="control-divider"></div>
        <div class="radius-control"><small>SEARCH RADIUS</small><button class="text-button" type="button">Within 10 km <span>⌄</span></button></div>
        <button class="location-button" type="button"><span>◎</span> Use my location</button>
      </div>

      <div class="section-head">
        <div><div class="eyebrow small-eyebrow">A LITTLE SOMETHING FOR YOU</div><h2>Explore activities <span class="count">${demoActivities.length}</span></h2></div>
        <div class="view-switch" role="group" aria-label="Choose activity view">
          <button class="view-button is-selected" data-view="list" type="button"><span>☷</span> List</button>
          <button class="view-button" data-view="map" type="button"><span>⌖</span> Map</button>
        </div>
      </div>

      <div class="filter-row">
        <div class="category-filters" role="group" aria-label="Filter by category">
          <button class="category-chip is-active" data-category="All" type="button">All activities</button>
          <button class="category-chip" data-category="Movement" type="button">Movement</button>
          <button class="category-chip" data-category="Mindfulness" type="button">Mindfulness</button>
          <button class="category-chip" data-category="Food" type="button">Food</button>
          <button class="category-chip" data-category="Wellness" type="button">Wellness</button>
          <button class="filter-more" type="button">＋ Filters</button>
        </div>
        <label class="sort-control"><span>Sort</span><select aria-label="Sort activities"><option>For you</option><option>Nearest</option><option>Starting soon</option><option>Most popular</option><option>Price: low to high</option></select><b>⌄</b></label>
      </div>

      <div class="content-layout">
        <section class="results-area" data-results>
          <div class="results-note"><span class="results-dot"></span>Showing all sample activities <span class="note-separator">·</span> Demo content</div>
          <div class="event-grid">${demoActivities.map(renderActivityCard).join('')}</div>
        </section>
        <div class="map-view-wrap" data-map hidden>
          ${renderMapPanel(demoActivities)}
          <div class="map-side-caption"><strong>Find your kind of well.</strong><span>Activity pins are illustrative. Choose a location to explore nearby.</span></div>
        </div>
        <aside class="map-aside">
          ${renderMapPanel(demoActivities)}
          <div class="map-aside-bottom"><div><span class="aside-kicker">A NEW WAY TO EXPLORE</span><strong>Good things<br />are closer than<br />you think.</strong></div><a href="#/guide" data-route="guide">Explore the guide <span>↗</span></a></div>
        </aside>
      </div>
      <div class="placeholder-banner"><span class="banner-icon">✳</span><span><strong>Local knowledge makes this better.</strong> Event details and place names shown here are sample placeholders for the Thailand team to verify.</span></div>
    </section>`;
}
