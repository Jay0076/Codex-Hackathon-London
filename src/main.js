import { renderApp } from './app.js';
import { loadActivityCatalogue, getExploreActivities } from './data/activityCatalogue.js';
import { mountActivityGuests } from './components/activityGuests.js';

const root = document.querySelector('#app');
root.innerHTML = '<p class="explore-loading" role="status">Loading activities…</p>';
await loadActivityCatalogue();
renderApp(root);

window.addEventListener('hashchange', () => {
  renderApp(root);
  window.scrollTo(0, 0);
  root.querySelector('main')?.focus({ preventScroll: true });
});

mountActivityGuests(getExploreActivities());

