import { saveChallengeHealthCheckpoint } from './health/collectionStore.js';
import { renderShell } from './components/appShell.js';
import { renderExplorePage } from './pages/explorePage.js';
import { renderChallengePage } from './pages/challengePage.js';
import { renderProfilePage } from './pages/profilePage.js';
import { renderWelcomePage } from './pages/welcomePage.js';
import { renderCommunityPage, renderPostPage, renderActivityCommunityPage, renderMemberPage, renderMessagesPage, bindCommunityActions } from './pages/communityPage.js';
import { renderHealthPage, mountHealthPage } from './health/page.js';
import { toggleChallengeActivity, completeChallengeActivity, completeHealthCheckpoint, claimChallengeReward, getChallengeState } from './data/challengeStore.js';

const PREFERENCES_KEY = 'wellness-demo-preferences';
const DEMO_USER_KEY = 'wellday-demo-user';
const DEMO_GUEST_KEY = 'wellday-demo-guest';
const HEALTH_PROFILE_KEY = 'wellday-demo-health-profile';
const QUEST_KEY = 'wellday-14-day-quest-v1';
const QUEST_WEEK_KEY = 'wellday-14-day-quest-week';
const exploreState = {
  view: 'list',
  category: 'All',
  sort: 'forYou',
  sampleLocation: false,
  location: null,
  locationMessage: '',
  filters: { date: 'any', price: 'any', intensity: 'any', setting: 'any', language: 'any', radius: '10', area: 'all' },
};

const pages = {
  welcome: () => renderWelcomePage(),
  explore: ({ preferences, user, healthProfile }) => renderExplorePage({ preferences, user, healthProfile, state: exploreState }),
  challenge: ({ preferences, user, healthProfile }) => renderChallengePage({ preferences, user, healthProfile }),
  profile: ({ preferences, user, healthProfile, id }) => renderProfilePage({ preferences, user, healthProfile, step: id }) + (user && id !== 'health' ? '<div class="community-profile-entry"><a href="#/member/you">Your community profile <span aria-hidden="true">→</span></a></div>' : ''),
  community: () => renderCommunityPage(),
  post: ({ id }) => renderPostPage(id),
  activity: ({ id }) => renderActivityCommunityPage(id),
  member: ({ id }) => renderMemberPage(id),
  messages: ({ id }) => renderMessagesPage(id),
  health: () => renderHealthPage(),
};

let disposePage;

export function renderApp(root) {
  disposePage?.();
  disposePage = null;
  const [requestedRoute, encodedId] = window.location.hash.replace(/^#\/?/, '').split('/');
  const user = readDemoUser();
  const healthProfile = readHealthProfile();
  const guest = localStorage.getItem(DEMO_GUEST_KEY) === 'true';
  const preferences = user ? readPreferences() : null;
  const defaultRoute = user ? (healthProfile && preferences ? 'challenge' : 'profile') : guest ? 'explore' : 'welcome';
  const route = Object.hasOwn(pages, requestedRoute) ? requestedRoute : defaultRoute;
  let id;
  try { id = encodedId ? decodeURIComponent(encodedId) : undefined; } catch { id = undefined; }
  root.innerHTML = renderShell({ route, user, healthProfile, content: pages[route]({ preferences, user, healthProfile, id }) });
  bindPageActions(root, route);
  root.querySelector('[data-skip-main]')?.addEventListener('click', (event) => { event.preventDefault(); root.querySelector('main')?.focus(); });
  disposePage = route === 'health'
    ? mountHealthPage(root)
    : bindCommunityActions(root, () => renderApp(root));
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

function readHealthProfile() {
  try {
    const profile = JSON.parse(localStorage.getItem(HEALTH_PROFILE_KEY) || 'null');
    return profile && typeof profile === 'object' ? profile : null;
  } catch { return null; }
}

function bindPageActions(root, route) {
  if (route === 'welcome' || route === 'profile') bindGuestAction(root);
  if (route === 'explore') bindExploreActions(root);
  if (['challenge', 'explore', 'activity'].includes(route)) bindChallengeActions(root);
  if (route === 'profile') { bindDemoAuthActions(root); bindHealthProfileActions(root); bindPreferenceActions(root); }
}

function bindChallengeActions(root) {
  root.querySelectorAll('[data-quest-open]').forEach((button) => button.addEventListener('click', () => {
    const popover = root.querySelector('[data-quest-popover]');
    if (popover) popover.hidden = false;
  }));
  root.querySelector('[data-close-quest-popover]')?.addEventListener('click', () => {
    const popover = root.querySelector('[data-quest-popover]');
    if (popover) popover.hidden = true;
  });
  root.querySelectorAll('[data-add-challenge]').forEach(button => button.addEventListener('click', () => {
    const state = getChallengeState();
    if (!state.activityIds.includes(button.dataset.addChallenge) && state.activityIds.length >= 6) {
      button.textContent = 'Your trail has 6 activities';
      button.disabled = true;
      return;
    }
    toggleChallengeActivity(button.dataset.addChallenge);
    renderApp(root);
  }));
  root.querySelectorAll('[data-host-confirm]').forEach(button => button.addEventListener('click', () => {
    completeChallengeActivity(button.dataset.hostConfirm);
    renderApp(root);
  }));
  root.querySelector('[data-health-checkpoint]')?.addEventListener('click', () => {
    completeHealthCheckpoint();
    renderApp(root);
  });
  root.querySelector('[data-claim-reward]')?.addEventListener('click', () => {
    claimChallengeReward();
    renderApp(root);
  });
}

function bindGuestAction(root) {
  root.querySelectorAll('[data-continue-guest]').forEach((button) => button.addEventListener('click', () => {
    localStorage.setItem(DEMO_GUEST_KEY, 'true');
    window.location.hash = '/explore';
  }));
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
    localStorage.removeItem(QUEST_KEY);
    localStorage.removeItem(QUEST_WEEK_KEY);
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify({ displayName: 'Alex', mode: 'demo' }));
    localStorage.removeItem(DEMO_GUEST_KEY);
    continueAfterAuth(root);
  });
  root.querySelector('[data-demo-sign-up]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const displayName = new FormData(event.currentTarget).get('displayName').trim().slice(0, 32) || 'PICCA DUO member';
    localStorage.removeItem(QUEST_KEY);
    localStorage.removeItem(QUEST_WEEK_KEY);
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify({ displayName, mode: 'demo' }));
    localStorage.removeItem(DEMO_GUEST_KEY);
    continueAfterAuth(root);
  });
  root.querySelector('[data-sign-out]')?.addEventListener('click', () => {
    localStorage.removeItem(DEMO_USER_KEY);
    localStorage.removeItem(DEMO_GUEST_KEY);
    localStorage.removeItem(PREFERENCES_KEY);
    localStorage.removeItem(HEALTH_PROFILE_KEY);
    localStorage.removeItem('wellday-snack-challenge-v1');
    localStorage.removeItem(QUEST_KEY);
    localStorage.removeItem(QUEST_WEEK_KEY);
    window.location.hash = '/welcome';
  });
}

function continueAfterAuth(root) {
  if (readHealthProfile() && readPreferences()) window.location.hash = '/challenge';
  else renderApp(root);
}

function bindHealthProfileActions(root) {
  root.querySelector('[data-health-profile-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    localStorage.setItem(HEALTH_PROFILE_KEY, JSON.stringify({
      age: Number(values.get('age')),
      gender: String(values.get('gender') || ''),
      heightCm: Number(values.get('heightCm')),
      weightKg: Number(values.get('weightKg')),
      healthHistory: String(values.get('healthHistory') || '').trim(),
      savedLocally: true,
      updatedAt: new Date().toISOString(),
    }));
    if (readPreferences() && window.location.hash.endsWith('/health')) {
      window.location.hash = '/challenge';
      return;
    }
    renderApp(root);
  });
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
    if (event.target.value === 'demo') { exploreState.sampleLocation = true; exploreState.location = null; }
    else exploreState.sampleLocation = false;
    renderApp(root);
  });
  root.querySelector('[data-use-location]')?.addEventListener('click', () => {
    const button = root.querySelector('[data-use-location]');
    if (!navigator.geolocation) {
      exploreState.locationMessage = 'Location is unavailable in this browser. Choose Demo District instead.';
      renderApp(root);
      return;
    }
    button.disabled = true;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      exploreState.location = { lat: coords.latitude, lng: coords.longitude };
      exploreState.sampleLocation = false;
      exploreState.filters.area = 'all';
      exploreState.locationMessage = 'Using your location for distance sorting and radius filters.';
      renderApp(root);
    }, () => {
      exploreState.locationMessage = 'Location was not shared. Choose Demo District or continue without distance filtering.';
      renderApp(root);
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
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
    exploreState.category = 'All';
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
    window.location.hash = '/challenge';
  });
  root.querySelector('[data-clear-preferences]')?.addEventListener('click', () => {
    localStorage.removeItem(PREFERENCES_KEY);
    renderApp(root);
  });
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-quest-day]');
  if (!trigger) return;
  const day = Number(trigger.dataset.questDay);
  if (!Number.isInteger(day) || day === 6 || day === 13) return;
  const saved = JSON.parse(localStorage.getItem(QUEST_KEY) || '{"completed":[]}');
  const completed = new Set(saved.completed || []);
  completed.add(day);
  localStorage.setItem(QUEST_KEY, JSON.stringify({ completed: [...completed] }));
  renderApp(document.querySelector('#app'));
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-quest-health-form]');
  if (!form) return;
  event.preventDefault();
  const day = Number(form.dataset.day);
  if (![7, 14].includes(day)) return;
  const values = new FormData(form);
  saveChallengeHealthCheckpoint({
    day,
    weightKg: Number(values.get('weightKg')),
    heightCm: values.get('heightCm') ? Number(values.get('heightCm')) : null,
    note: String(values.get('note') || '').trim(),
  });
  const saved = JSON.parse(localStorage.getItem(QUEST_KEY) || '{"completed":[]}');
  const completed = new Set(saved.completed || []);
  completed.add(day - 1);
  localStorage.setItem(QUEST_KEY, JSON.stringify({ completed: [...completed] }));
  renderApp(document.querySelector('#app'));
});
