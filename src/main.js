/** App bootstrap: hash routing and re-rendering on every state change. */
import { actions, getState, subscribe, syncDocumentLanguage } from './state.js';
import { renderHome } from './views/home.js';
import { renderStudio } from './views/studio.js';
import { renderSettings } from './views/settings.js';
import { clear } from './components/dom.js';
import { closeActiveDialog } from './components/panels.js';
import { renderSubtitleOverlay } from './components/subtitleOverlay.js';

const VIEWS = {
  home: { containerId: 'view-home', render: renderHome },
  studio: { containerId: 'view-studio', render: renderStudio },
  settings: { containerId: 'view-settings', render: renderSettings }
};

function routeFromHash(hash) {
  const match = /^#\/(home|studio|settings)\b/.exec(hash);
  return match ? match[1] : 'home';
}

function navigate(route) {
  const hash = `#/${route}`;
  if (window.location.hash !== hash) {
    window.location.hash = hash;
    return;
  }
  actions.setRoute(route);
}

const app = { get state() { return getState(); }, actions, navigate };

function updateNavigation(route) {
  document.querySelectorAll('[data-route]').forEach((link) => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.body.dataset.route = route;
}

function captureFocus() {
  const active = document.activeElement;
  if (!active || !active.id) return null;
  return {
    id: active.id,
    start: typeof active.selectionStart === 'number' ? active.selectionStart : null,
    end: typeof active.selectionEnd === 'number' ? active.selectionEnd : null
  };
}

function restoreFocus(snapshot) {
  if (!snapshot) return;
  const target = document.getElementById(snapshot.id);
  if (!target) return;
  target.focus({ preventScroll: true });
  if (snapshot.start !== null && typeof target.setSelectionRange === 'function') {
    try {
      target.setSelectionRange(snapshot.start, snapshot.end);
    } catch (error) {
      /* range inputs do not accept a selection range */
    }
  }
}

let lastRoute = null;

function paint() {
  const state = getState();
  const route = VIEWS[state.route] ? state.route : 'home';
  const focus = captureFocus();

  if (lastRoute !== null && lastRoute !== route) closeActiveDialog();
  lastRoute = route;

  for (const [name, view] of Object.entries(VIEWS)) {
    const container = document.getElementById(view.containerId);
    if (!container) continue;
    if (name === route) {
      clear(container);
      container.hidden = false;
      try {
        container.appendChild(view.render(app));
      } catch (error) {
        clear(container);
        container.appendChild(
          document.createTextNode(`This view could not be rendered: ${error.message}`)
        );
        throw error;
      }
    } else if (!container.hidden || container.firstChild) {
      clear(container);
      container.hidden = true;
    }
  }

  updateNavigation(route);
  // The subtitle display replaces the app screen while it is open.
  document.body.classList.toggle('overlay-display-open', getState().overlay.open);
  renderSubtitleOverlay(state, actions);
  restoreFocus(focus);
}

// Escape leaves the full-screen subtitle display without leaving Live Studio.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && getState().overlay.open) {
    actions.closeOverlayDisplay();
  }
});

window.addEventListener('hashchange', () => {
  actions.setRoute(routeFromHash(window.location.hash));
});

subscribe(paint);
syncDocumentLanguage();

const initialRoute = routeFromHash(window.location.hash);
if (!window.location.hash) window.location.hash = `#/${initialRoute}`;
actions.setRoute(initialRoute);
paint();
