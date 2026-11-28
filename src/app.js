import { renderShell } from './components/appShell.js';
import { renderExplorePage } from './pages/explorePage.js';
import { renderGuidePage } from './pages/guidePage.js';
import { renderChallengePage } from './pages/challengePage.js';
import { renderProfilePage } from './pages/profilePage.js';
import { renderCommunityPage, renderPostPage, renderActivityCommunityPage, renderMemberPage, renderMessagesPage, bindCommunityActions } from './pages/communityPage.js';

const pages = {
  explore: renderExplorePage,
  guide: renderGuidePage,
  challenge: renderChallengePage,
  profile: renderProfilePage,
  community: renderCommunityPage,
  post: renderPostPage,
  activity: renderActivityCommunityPage,
  member: renderMemberPage,
  messages: renderMessagesPage,
};


/** Render the selected page inside the shared site shell. */
export function renderApp(root) {
  const [requestedRoute, encodedId] = window.location.hash.replace(/^#\/?/, '').split('/');
  const route = Object.hasOwn(pages, requestedRoute) ? requestedRoute : 'explore';
  let id;
  try { id = encodedId ? decodeURIComponent(encodedId) : undefined; } catch { id = undefined; }
  const activePage = pages[route];
  root.innerHTML = renderShell({ route, content: activePage(id) });
  bindShellActions(root);
  bindPageActions(root, route);
  bindCommunityActions(root, () => renderApp(root));
}

function bindShellActions(root) {
  root.querySelector('[data-skip-main]')?.addEventListener('click', (event) => {
    event.preventDefault();
    root.querySelector('main')?.focus();
  });
  root.querySelectorAll('[data-route]').forEach((link) => {
    link.addEventListener('click', () => {
      window.location.hash = `/${link.dataset.route}`;
    });
  });
}

function bindPageActions(root, route) {
  if (route === 'explore') {
    root.querySelectorAll('[data-view]').forEach((button) => {
      button.addEventListener('click', () => {
        root.querySelectorAll('[data-view]').forEach((item) => item.classList.remove('is-selected'));
        button.classList.add('is-selected');
        root.querySelector('[data-results]').hidden = button.dataset.view !== 'list';
        root.querySelector('[data-map]').hidden = button.dataset.view !== 'map';
        root.querySelector('.content-layout').classList.toggle('map-only', button.dataset.view === 'map');
      });
    });
    root.querySelectorAll('[data-category]').forEach((button) => {
      button.addEventListener('click', () => {
        root.querySelectorAll('[data-category]').forEach((item) => item.classList.remove('is-active'));
        button.classList.add('is-active');
      });
    });
  }
}

