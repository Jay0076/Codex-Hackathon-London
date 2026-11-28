const navigation = [
  { id: 'explore', label: 'Explore', icon: '⌕' },
  { id: 'guide', label: 'Thailand Guide', icon: '◌' },
  { id: 'challenge', label: 'My Challenge', icon: '↗' },
  { id: 'health', label: 'Health & AI', icon: '♡' },
];

export function renderShell({ route, content }) {
  return `
    <div class="app-frame">
      <header class="topbar">
        <a class="brand" href="#/explore" aria-label="Wellness Thailand home">
          <span class="brand-mark"><span></span><span></span><span></span></span>
          <span>wellness<span class="brand-light">/thailand</span></span>
        </a>
        <nav class="main-nav" aria-label="Main navigation">
          ${navigation.map(({ id, label, icon }) => `
            <a class="nav-link ${route === id ? 'active' : ''}" href="#/${id}" data-route="${id}">
              <span class="nav-icon" aria-hidden="true">${icon}</span>${label}
            </a>`).join('')}
        </nav>
        <a class="profile-link ${route === 'profile' ? 'active' : ''}" href="#/profile" data-route="profile">
          <span class="avatar">G</span><span>Guest</span><span class="chevron">⌄</span>
        </a>
      </header>
      <main>${content}</main>
      <footer class="site-footer">
        <span>WELLNESS, AT YOUR OWN PACE</span>
        <span class="footer-dot"></span>
        <span>DEMO CONTENT · LOCAL DETAILS TO BE VERIFIED</span>
      </footer>
    </div>`;
}
