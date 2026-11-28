import { renderShell } from './components/appShell.js';
import { renderExplorePage } from './pages/explorePage.js';
import { renderChallengePage } from './pages/challengePage.js';
import { renderProfilePage } from './pages/profilePage.js';
import { renderWelcomePage } from './pages/welcomePage.js';
import { renderCommunityPage, renderPostPage, renderActivityCommunityPage, renderMemberPage, renderMessagesPage, bindCommunityActions } from './pages/communityPage.js';
import { renderHealthPage, mountHealthPage, resetHealthSession } from './health/page.js';
import { toggleChallengeActivity, completeChallengeActivity, claimChallengeReward, getChallengeState } from './data/challengeStore.js';
import { saveCheckIn, saveParticipation, migrateLegacyProfile, latestHealthProfile } from './health/journey.js';
import { currentQuestDay } from './data/questStore.js';
import { DAYS } from './pages/challengePage.js';
import { readCurrentUser as readDemoUser, profileStorage, profileScope, createLocalProfile, endProfileSession, GUEST_KEY as DEMO_GUEST_KEY, PREFERENCES_KEY } from './data/profileSession.js';
import { continueAsAlex } from './data/demoAlex.js';

const freshExploreState = () => ({
  view: 'list',
  category: 'All',
  sort: 'forYou',
  sampleLocation: false,
  location: null,
  locationMessage: '',
  filters: { date: 'any', price: 'any', intensity: 'any', setting: 'any', language: 'any', radius: '10', area: 'all' },
});
let exploreState = freshExploreState();
let activeScope = profileScope();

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
  if (activeScope !== profileScope()) {
    activeScope = profileScope();
    resetHealthSession();
    exploreState = freshExploreState();
  }
  const [requestedRoute, encodedId] = window.location.hash.replace(/^#\/?/, '').split('/');
  migrateLegacyProfile();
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

function readPreferences() {
  try {
    return JSON.parse(profileStorage().getItem(PREFERENCES_KEY) || 'null');
  } catch {
    return null;
  }
}

function readHealthProfile() {
  return latestHealthProfile();
}

function bindPageActions(root, route) {
  if (route === 'welcome' || route === 'profile') bindGuestAction(root);
  if (route === 'explore') bindExploreActions(root);
  if (['challenge', 'explore', 'activity'].includes(route)) bindChallengeActions(root);
  if (route === 'profile') { bindDemoAuthActions(root); bindHealthProfileActions(root); bindPreferenceActions(root); }
}

function bindChallengeActions(root) {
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
    window.location.hash = '/health/collect';
  });
  root.querySelector('[data-claim-reward]')?.addEventListener('click', () => {
    claimChallengeReward();
    renderApp(root);
  });
}

function bindGuestAction(root) {
  root.querySelectorAll('[data-continue-guest]').forEach((button) => button.addEventListener('click', () => {
    endProfileSession();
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
    try { continueAsAlex(); continueAfterAuth(root); }
    catch { showAuthError(root, 'Could not open Alex’s sample profile. Enable browser storage and try again.'); }
  });
  root.querySelector('[data-demo-sign-up]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const displayName = new FormData(event.currentTarget).get('displayName').trim().slice(0, 32) || 'PICCA DUO member';
    try { createLocalProfile(displayName); continueAfterAuth(root); }
    catch { showAuthError(root, 'Could not create a local profile. Enable browser storage and try again.'); }
  });
  root.querySelector('[data-sign-out]')?.addEventListener('click', () => {
    endProfileSession();
    window.location.hash = '/welcome';
  });
}

function showAuthError(root, message) {
  let notice = root.querySelector('[data-auth-error]');
  if (!notice) {
    notice = document.createElement('p'); notice.dataset.authError = ''; notice.setAttribute('role', 'alert');
    root.querySelector('.auth-content')?.append(notice);
  }
  notice.textContent = message;
}

function continueAfterAuth(root) {
  if (readHealthProfile() && readPreferences()) window.location.hash = '/challenge';
  else renderApp(root);
}

function bindHealthProfileActions(root) {
  root.querySelector('[data-health-profile-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const profile = {
      age: Number(values.get('age')),
      gender: String(values.get('gender') || ''),
      heightCm: Number(values.get('heightCm')),
      weightKg: Number(values.get('weightKg')),
      healthHistory: String(values.get('healthHistory') || '').trim(),
      savedLocally: true,
      updatedAt: new Date().toISOString(),
    };
    try {
      saveCheckIn(profile, { kind: readHealthProfile() ? 'profile_update' : 'onboarding' });
    } catch (error) {
      let notice = root.querySelector('[data-health-save-error]');
      if (!notice) { notice = document.createElement('p'); notice.dataset.healthSaveError = ''; notice.setAttribute('role', 'alert'); event.currentTarget.append(notice); }
      notice.textContent = error.message;
      return;
    }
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
    profileStorage().setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    window.location.hash = '/challenge';
  });
  root.querySelector('[data-clear-preferences]')?.addEventListener('click', () => {
    profileStorage().removeItem(PREFERENCES_KEY);
    renderApp(root);
  });
}

document.addEventListener('click', (event) => {
  const week = event.target.closest('[data-quest-week]');
  if (week) {
    if (!['0', '1'].includes(week.dataset.questWeek)) return;
    try { profileStorage().setItem('wellday-14-day-quest-week', week.dataset.questWeek); renderApp(document.querySelector('#app')); }
    catch { week.textContent = 'Could not save this week'; }
    return;
  }
  const trigger = event.target.closest('[data-quest-day]');
  if (!trigger) return;
  const day = Number(trigger.dataset.questDay);
  if (!Number.isInteger(day) || day !== currentQuestDay()) return;
  if ([0, 6, 13].includes(day)) { window.location.hash = `/health/collect/quest-${day}`; return; }
  try {
    saveParticipation({ title: DAYS[day][1], category: ['Nourish'].includes(DAYS[day][0]) ? 'Food' : ['Move', 'Outdoor', 'Social', 'Partner'].includes(DAYS[day][0]) ? 'Movement' : ['Balance', 'Reflect', 'Sleep'].includes(DAYS[day][0]) ? 'Mindfulness' : 'Wellness', occurredOn: new Date().toISOString().slice(0, 10), source: 'quest' }, { id: `quest-${day}` });
    renderApp(document.querySelector('#app'));
  } catch (error) { trigger.textContent = error.message; }
});
