import { renderShell } from './components/appShell.js';
import { renderExplorePage } from './pages/explorePage.js';
import { renderGuidePage } from './pages/guidePage.js';
import { renderChallengePage } from './pages/challengePage.js';
import { renderProfilePage } from './pages/profilePage.js';
import { renderHealthPage, mountHealthPage } from './health/page.js';

const pages = {
  explore: renderExplorePage,
  guide: renderGuidePage,
  challenge: renderChallengePage,
  profile: renderProfilePage,
  health: renderHealthPage,
};

let disposePage;

/** Render the selected page inside the shared site shell. */
export function renderApp(root) {
  disposePage?.();
  disposePage = null;
  const route = window.location.hash.replace(/^#\/?/, '') || 'explore';
  const activePage = pages[route] ?? renderExplorePage;
  root.innerHTML = renderShell({ route, content: activePage() });
  bindShellActions(root);
  bindPageActions(root, route);
  if (route === 'health') disposePage = mountHealthPage(root);
}

function bindShellActions(root) {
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
  if (route === 'profile') {
    root.querySelector('[data-demo-signin]')?.addEventListener('click', () => {
      const note = root.querySelector('[data-signin-note]');
      note.textContent = 'Demo mode: preferences and personalized recommendations will be available in the next build.';
      note.classList.add('notice');
    });
  }
}
