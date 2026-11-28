import { icon } from './communityUI.js';

const navigation = [
  { id: 'explore', label: 'Explore', icon: '⌕' },
  { id: 'guide', label: 'Thailand Guide', icon: '◌' },
  { id: 'challenge', label: 'My Challenge', icon: '↗' },
  { id: 'community', label: 'Community', icon: icon('people') },
];

export function renderShell({ route, content }) {
  const activeRoute = ['post', 'activity', 'member'].includes(route) ? 'community' : route;
  return `
    <div class="app-frame">
      <a class="skip-link" href="#main-content" data-skip-main>Skip to content</a>
      <header class="topbar">
        <a class="brand" href="#/explore" aria-label="Wellness Thailand home">
          <span class="brand-mark"><span></span><span></span><span></span></span>
          <span>wellness<span class="brand-light">/thailand</span></span>
        </a>
        <nav class="main-nav" aria-label="Main navigation">
          ${navigation.map(({ id, label, icon }) => `
            <a class="nav-link ${activeRoute === id ? 'active' : ''}" href="#/${id}" data-route="${id}" ${activeRoute === id ? 'aria-current="page"' : ''}>
              <span class="nav-icon" aria-hidden="true">${icon}</span>${label}
            </a>`).join('')}
        </nav>
        <a class="header-messages ${route === 'messages' ? 'active' : ''}" href="#/messages" aria-label="Messages" ${route === 'messages' ? 'aria-current="page"' : ''}>${icon('comment')}</a>
        <a class="profile-link ${route === 'profile' ? 'active' : ''}" href="#/profile" data-route="profile">
          <span class="avatar">Y</span><span>You <small class="profile-demo-label">DEMO</small></span><span class="chevron">⌄</span>
        </a>
      </header>
      <main id="main-content" tabindex="-1">${content}</main>
      <footer class="site-footer">
        <span>WELLNESS, AT YOUR OWN PACE</span>
        <span class="footer-dot"></span>
        <span>DEMO CONTENT · LOCAL DETAILS TO BE VERIFIED</span>
      </footer>
    </div>`;
}

