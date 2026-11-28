import { icon, escapeHTML as escapeHtml } from './communityUI.js';

const navigation = [
  { id: 'explore', label: 'Explore', icon: icon('compass') },
  { id: 'guide', label: 'Thailand Guide', icon: icon('map') },
  { id: 'community', label: 'Community', icon: icon('people') },
  { id: 'challenge', label: 'My Challenge', icon: icon('route') },
  { id: 'profile', label: 'You', icon: icon('user') },
];

export function renderShell({ route, content, user, healthProfile }) {
  const activeRoute = ['post', 'activity', 'member'].includes(route) ? 'community' : route;
  return `
    <div class="app-frame ${route === 'welcome' || (route === 'profile' && (!user || !healthProfile)) ? 'onboarding-shell' : ''}">
      <a class="skip-link" href="#main-content" data-skip-main>Skip to content</a>
      <header class="topbar">
        <a class="brand" href="#/explore" aria-label="WellDay home">
          <span class="brand-mark"><span></span><span></span><span></span></span>
          <span class="brand-wordmark">WellDay</span>
        </a>
        <nav class="main-nav" aria-label="Main navigation">
          ${navigation.map(({ id, label, icon }) => `
            <a class="nav-link ${activeRoute === id ? 'active' : ''}" href="#/${id}" data-route="${id}">
              <span class="nav-icon" aria-hidden="true">${icon}</span>${label}
            </a>`).join('')}
        </nav>
        <div class="shell-actions">
        <a class="header-health ${route === 'health' ? 'active' : ''}" href="#/health" aria-label="Health data and AI" title="Health data and AI" ${route === 'health' ? 'aria-current="page"' : ''}>
          ${icon('heart')}<span class="header-health-label"><span>Data</span><span>&amp; AI</span></span>
        </a>
        <a class="header-messages ${route === 'messages' ? 'active' : ''}" href="#/messages" aria-label="Messages" title="Messages">${icon('comment')}</a>
        <a class="profile-link ${route === 'profile' ? 'active' : ''}" href="#/profile" data-route="profile" aria-label="Profile and preferences" title="Profile and preferences">
          <span class="avatar">${user ? escapeHtml(user.displayName.slice(0, 1).toUpperCase()) : '✳'}</span><span>${user ? escapeHtml(user.displayName) : 'Sign in'}</span><span class="chevron">↗</span>
        </a>
        </div>
      </header>
      <main id="main-content" tabindex="-1">${content}</main>
      <footer class="site-footer">
        <span>WELLNESS, AT YOUR OWN PACE</span>
        <span class="footer-dot"></span>
        <span>${route === 'guide' ? 'CITY STORIES · EVENTS & EXPERIENCES' : 'DEMO CONTENT · LOCAL DETAILS TO BE VERIFIED'}</span>
      </footer>
    </div>`;
}

