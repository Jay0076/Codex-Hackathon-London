import { renderShell } from './components/appShell.js';
import { renderExplorePage } from './pages/explorePage.js';
import { renderGuidePage } from './pages/guidePage.js';
import { renderChallengePage } from './pages/challengePage.js';
import { renderProfilePage } from './pages/profilePage.js';
import { renderCommunityPage, renderPostPage, renderActivityCommunityPage, renderMemberPage, renderMessagesPage, bindCommunityActions } from './pages/communityPage.js';

const PREFERENCES_KEY = 'wellness-demo-preferences';
const exploreState = {
  view: 'list',
  category: 'All',
  sort: 'forYou',
  sampleLocation: false,
  filters: { date: 'any', price: 'any', intensity: 'any', setting: 'any', language: 'any', radius: '10', area: 'all' },
};

const pages = {
  explore: ({ preferences }) => renderExplorePage({ preferences, state: exploreState }),
  guide: () => renderGuidePage(),
  challenge: () => renderChallengePage(),
  profile: ({ preferences }) => renderProfilePage({ preferences }) + '<div class="community-profile-entry"><a href="#/member/you">Your community profile <span aria-hidden="true">→</span></a></div>',
  community: () => renderCommunityPage(),
  post: ({ id }) => renderPostPage(id),
  activity: ({ id }) => renderActivityCommunityPage(id),
  member: ({ id }) => renderMemberPage(id),
  messages: ({ id }) => renderMessagesPage(id),
};

let disposePage;

export function renderApp(root) {
  disposePage?.();
  const [requestedRoute, encodedId] = window.location.hash.replace(/^#\/?/, '').split('/');
  const route = Object.hasOwn(pages, requestedRoute) ? requestedRoute : 'explore';
  let id;
  try { id = encodedId ? decodeURIComponent(encodedId) : undefined; } catch { id = undefined; }
  const preferences = readPreferences();
  root.innerHTML = renderShell({ route, content: pages[route]({ preferences, id }) });
  bindPageActions(root, route);
  root.querySelector('[data-skip-main]')?.addEventListener('click', (event) => { event.preventDefault(); root.querySelector('main')?.focus(); });
  const disposeCommunity = bindCommunityActions(root, () => renderApp(root));
  disposePage = disposeCommunity;
}

function readPreferences() {
  try {
    return JSON.parse(localStorage.getItem(PREFERENCES_KEY) || 'null');
  } catch {
    return null;
  }
}

function bindPageActions(root, route) {
  if (route === 'explore') bindExploreActions(root);
  if (route === 'profile') bindPreferenceActions(root);
}

function bindExploreActions(root) {
  root.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      exploreState.view = button.dataset.view;
      renderApp(root);
    });
  });
  root.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      exploreState.category = button.dataset.category;
      renderApp(root);
    });
  });
  root.querySelector('[data-sort]')?.addEventListener('change', (event) => {
    exploreState.sort = event.target.value;
    renderApp(root);
  });
  root.querySelector('[data-radius]')?.addEventListener('change', (event) => {
    exploreState.filters.radius = event.target.value;
    renderApp(root);
  });
  root.querySelector('[data-area]')?.addEventListener('change', (event) => {
    exploreState.filters.area = event.target.value;
    if (event.target.value === 'demo') exploreState.sampleLocation = true;
    renderApp(root);
  });
  root.querySelector('[data-use-location]')?.addEventListener('click', () => {
    exploreState.sampleLocation = true;
    exploreState.filters.area = 'demo';
    renderApp(root);
  });
  root.querySelector('[data-open-filters]')?.addEventListener('click', () => {
    root.querySelector('[data-filter-sheet]').hidden = false;
  });
  root.querySelectorAll('[data-close-filters]').forEach((button) => {
    button.addEventListener('click', () => { root.querySelector('[data-filter-sheet]').hidden = true; });
  });
  root.querySelector('[data-apply-filters]')?.addEventListener('click', () => {
    const sheet = root.querySelector('[data-filter-sheet]');
    ['date', 'price', 'intensity', 'setting', 'language'].forEach((key) => {
      exploreState.filters[key] = sheet.querySelector(`[name="${key}"]`).value;
    });
    sheet.hidden = true;
    renderApp(root);
  });
  root.querySelector('[data-clear-filters]')?.addEventListener('click', () => {
    exploreState.filters = { ...exploreState.filters, date: 'any', price: 'any', intensity: 'any', setting: 'any', language: 'any' };
    renderApp(root);
  });
}

function bindPreferenceActions(root) {
  root.querySelector('[data-preference-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const interests = [...form.querySelectorAll('[name="interest"]:checked')].map((input) => input.value);
    const preferences = {
      interests,
      goal: form.querySelector('[name="goal"]:checked')?.value || 'explore',
      intensity: form.querySelector('[name="intensity"]')?.value || 'any',
    };
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    window.location.hash = '/explore';
  });
  root.querySelector('[data-clear-preferences]')?.addEventListener('click', () => {
    localStorage.removeItem(PREFERENCES_KEY);
    renderApp(root);
  });
}

