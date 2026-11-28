import { renderApp } from './app.js';

const root = document.querySelector('#app');
renderApp(root);

window.addEventListener('hashchange', () => {
  renderApp(root);
  window.scrollTo(0, 0);
  root.querySelector('main')?.focus({ preventScroll: true });
});

