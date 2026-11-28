import { demoActivities } from './data/demoActivities.js';
import { mountActivityGuests } from './components/activityGuests.js';
import { renderApp } from './app.js';

const root = document.querySelector('#app');
renderApp(root);

window.addEventListener('hashchange', () => renderApp(root));

mountActivityGuests(demoActivities);

