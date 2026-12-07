import './style.css';
import { resolveRoute } from './router.js';
import { challengeView, medalsView, menuView } from './views.js';

const app = document.querySelector('#app');

function render({ moveFocus = false } = {}) {
  const route = resolveRoute(window.location.hash);

  if (route.page === 'challenge') {
    app.innerHTML = challengeView(route.challenge);
  } else {
    app.innerHTML = route.page === 'medals' ? medalsView() : menuView();
  }

  if (moveFocus) app.querySelector('h1').focus();
}

window.addEventListener('hashchange', () => render({ moveFocus: true }));
render();
