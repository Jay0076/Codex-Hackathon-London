import { renderShell } from './components/appShell.js';
import { renderExplorePage } from './pages/explorePage.js';
import { renderGuidePage } from './pages/guidePage.js';
import { renderChallengePage } from './pages/challengePage.js';
import { renderProfilePage } from './pages/profilePage.js';
import { renderCommunityPage, renderPostPage, renderActivityCommunityPage, renderMemberPage, renderMessagesPage, bindCommunityActions } from './pages/communityPage.js';
import { renderHealthPage, mountHealthPage } from './health/page.js';
import { renderOrganizerPage } from './pages/organizerPage.js';
import { bindOrganizerActions } from './components/organizerUI.js';
import { renderWellnessHubPage, mountWellnessHub } from './pages/wellnessHubPage.js';
import { loadActivityCatalogue } from './data/activityCatalogue.js';
import { getVisibleActivities } from './data/activitySelector.js';
import { calendarContext } from './components/activityCalendar.js';
import { activityStartDate, shiftCalendarMonth } from './data/activitySchedule.js';

const PREFERENCES_KEY = 'wellness-demo-preferences';
const DEMO_USER_KEY = 'wellday-demo-user';
const exploreState = {
  view: globalThis.location?.pathname.endsWith('/calendar.html') ? 'calendar' : 'list',
  category: 'All',
  sort: 'forYou',
  selectedDate: null,
  calendarMonth: null,
  filters: { date: 'any', price: 'any', intensity: 'any', setting: 'any', language: 'any', area: 'all', source: 'all' },
};

const pages = {
  explore: ({ preferences, user }) => renderExplorePage({ preferences, user, state: exploreState }),
  guide: () => renderGuidePage(),
  challenge: () => renderChallengePage(),
  profile: ({ preferences, user }) => renderProfilePage({ preferences, user }) + '<div class="community-profile-entry"><a href="#/member/you">Your community profile <span aria-hidden="true">→</span></a></div>',
  community: () => renderCommunityPage(),
  post: ({ id }) => renderPostPage(id),
  activity: ({ id }) => renderActivityCommunityPage(id),
  member: ({ id }) => renderMemberPage(id),
  messages: ({ id }) => renderMessagesPage(id),
  health: () => renderHealthPage(),
  organizer: ({ id }) => renderOrganizerPage(id),
  hub: () => renderWellnessHubPage(),
};

let disposePage;

export function renderApp(root) {
  disposePage?.();
  disposePage = null;
  const [requestedRoute, encodedId] = window.location.hash.replace(/^#\/?/, '').split('/');
  const route = Object.hasOwn(pages, requestedRoute) ? requestedRoute : 'explore';
  let id;
  try { id = encodedId ? decodeURIComponent(encodedId) : undefined; } catch { id = undefined; }
  const user = readDemoUser();
  const preferences = user ? readPreferences() : null;
  root.innerHTML = renderShell({ route, user, content: pages[route]({ preferences, user, id }) });
  bindPageActions(root, route);
  root.querySelector('[data-skip-main]')?.addEventListener('click', (event) => { event.preventDefault(); root.querySelector('main')?.focus(); });
  const disposeContent = route === 'health' ? mountHealthPage(root) : route === 'hub' ? mountWellnessHub(root) : bindCommunityActions(root, () => renderApp(root));
  const disposeOrganizer = bindOrganizerActions(root);
  disposePage = () => { disposeContent?.(); disposeOrganizer(); };
}

function readDemoUser() {
  try {
    const user = JSON.parse(localStorage.getItem(DEMO_USER_KEY) || 'null');
    return user && typeof user.displayName === 'string' ? user : null;
  } catch {
    return null;
  }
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
  if (route === 'profile') { bindDemoAuthActions(root); bindPreferenceActions(root); }
}

function bindDemoAuthActions(root) {
  root.querySelectorAll('[data-auth-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      root.querySelectorAll('[data-auth-mode]').forEach((item) => {
        item.classList.toggle('is-active', item === button);
        item.setAttribute('aria-selected', item === button ? 'true' : 'false');
      });
      root.querySelectorAll('[data-auth-panel]').forEach((panel) => { panel.hidden = panel.dataset.authPanel !== button.dataset.authMode; });
    });
  });
  root.querySelector('[data-demo-sign-in]')?.addEventListener('click', () => {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify({ displayName: 'Alex', mode: 'demo' }));
    renderApp(root);
  });
  root.querySelector('[data-demo-sign-up]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const displayName = new FormData(event.currentTarget).get('displayName').trim().slice(0, 32) || 'WellDay member';
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify({ displayName, mode: 'demo' }));
    renderApp(root);
  });
  root.querySelector('[data-continue-guest]')?.addEventListener('click', () => {
    window.location.hash = '/explore';
  });
  root.querySelector('[data-sign-out]')?.addEventListener('click', () => {
    localStorage.removeItem(DEMO_USER_KEY);
    localStorage.removeItem(PREFERENCES_KEY);
    window.location.hash = '/explore';
  });
}

function bindExploreActions(root) {
  root.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      exploreState.view = button.dataset.view;
      renderApp(root);
      root.querySelector(`[data-view="${exploreState.view}"]`)?.focus({ preventScroll: true });
    });
  });
  root.querySelector('[data-category-select]')?.addEventListener('change', event => {
    exploreState.category = event.target.value;
    renderApp(root);
    root.querySelector('[data-category-select]')?.focus({ preventScroll: true });
  });
  root.querySelector('[data-sort]')?.addEventListener('change', (event) => {
    exploreState.sort = event.target.value;
    renderApp(root);
    root.querySelector('[data-sort]')?.focus({ preventScroll: true });
  });
  root.querySelector('[data-area]')?.addEventListener('change', (event) => {
    exploreState.filters.area = event.target.value;
    renderApp(root);
    root.querySelector('[data-area]')?.focus({ preventScroll: true });
  });
  root.querySelector('[data-source-filter]')?.addEventListener('change', event => {
    exploreState.filters.source = event.target.value;
    renderApp(root);
    root.querySelector('[data-source-filter]')?.focus({ preventScroll: true });
  });
  root.querySelector('[data-open-filters]')?.addEventListener('click', () => {
    root.querySelector('[data-filter-dialog]').showModal();
  });
  root.querySelectorAll('[data-close-filters]').forEach((button) => {
    button.addEventListener('click', () => { root.querySelector('[data-filter-dialog]').close(); });
  });
  root.querySelector('[data-apply-filters]')?.addEventListener('click', () => {
    const sheet = root.querySelector('[data-filter-dialog]');
    ['date', 'price', 'intensity', 'setting', 'language'].forEach((key) => {
      exploreState.filters[key] = sheet.querySelector(`[name="${key}"]`).value;
    });
    sheet.close();
    renderApp(root);
    root.querySelector('[data-open-filters]')?.focus({ preventScroll: true });
  });
  root.querySelector('[data-clear-filters]')?.addEventListener('click', () => {
    const dialog = root.querySelector('[data-filter-dialog]');
    if (dialog?.open) dialog.close();
    exploreState.category = 'All';
    exploreState.filters = { date: 'any', price: 'any', intensity: 'any', setting: 'any', language: 'any', area: 'all', source: 'all' };
    exploreState.selectedDate = null;
    exploreState.calendarMonth = null;
    renderApp(root);
    root.querySelector('[data-open-filters]')?.focus({ preventScroll: true });
  });
  root.querySelectorAll('[data-calendar-date]').forEach(button => button.addEventListener('click', () => {
    exploreState.selectedDate = button.dataset.calendarDate;
    renderApp(root);
    root.querySelector(`[data-calendar-date="${exploreState.selectedDate}"]`)?.focus({ preventScroll: true });
  }));
  root.querySelectorAll('[data-calendar-shift]').forEach(button => button.addEventListener('click', () => {
    const activities = getVisibleActivities(readPreferences(), exploreState);
    const context = calendarContext(activities, exploreState);
    const shift = Number(button.dataset.calendarShift);
    const month = shiftCalendarMonth(context.month, shift);
    exploreState.calendarMonth = month;
    exploreState.selectedDate = activities.map(activityStartDate).filter(date => date?.startsWith(month)).sort()[0] || `${month}-01`;
    renderApp(root);
    root.querySelector(`[data-calendar-shift="${shift}"]`)?.focus({ preventScroll: true });
  }));
  root.querySelector('[data-retry-catalogue]')?.addEventListener('click', async event => {
    event.currentTarget.disabled = true;
    await loadActivityCatalogue({ force: true });
    if (!window.location.hash || /^#\/?explore(?:\/|$)/.test(window.location.hash)) renderApp(root);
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

