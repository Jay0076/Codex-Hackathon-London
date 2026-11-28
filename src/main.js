import { renderApp } from './app.js';

const root = document.querySelector('#app');
renderApp(root);

window.addEventListener('hashchange', () => renderApp(root));

