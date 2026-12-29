import './styles.css';

const app = document.querySelector('#app');
const panels = {};

function makePanel(name, className = '') {
    const panel = document.createElement('section');
    panel.className = `state-panel ${className}`.trim();
    panel.setAttribute('aria-live', 'polite');
    panels[name] = panel;
    return panel;
}

function showState(state) {
    for (const [name, panel] of Object.entries(panels)) {
        panel.classList.toggle('is-visible', name === state);
    }
}

const loading = makePanel('loading', 'loading-panel');
loading.setAttribute('aria-label', 'Loading');
const skeleton = document.createElement('span');
skeleton.className = 'skeleton';
skeleton.setAttribute('aria-hidden', 'true');
loading.append(skeleton);

const empty = makePanel('empty', 'message-panel');
const emptyMessage = document.createElement('p');
emptyMessage.textContent = 'The heading is not available right now.';
const restoreButton = document.createElement('button');
restoreButton.type = 'button';
restoreButton.textContent = 'Show heading';
restoreButton.addEventListener('click', () => showState('data'));
empty.append(emptyMessage, restoreButton);

const error = makePanel('error', 'message-panel');
const errorMessage = document.createElement('p');
errorMessage.textContent = 'Something went wrong.';
const retryButton = document.createElement('button');
retryButton.type = 'button';
retryButton.textContent = 'Try again';
retryButton.addEventListener('click', () => showState('data'));
error.append(errorMessage, retryButton);

const stale = makePanel('stale', 'message-panel');
const staleMessage = document.createElement('p');
staleMessage.textContent = 'Showing the last available heading.';
stale.append(staleMessage);

const content = makePanel('data', 'content-panel');
const heading = document.createElement('h1');
heading.textContent = 'Studio One';
content.append(heading);

const body = document.createElement('main');
body.className = 'widget-body';
body.append(loading, empty, error, stale, content);
app.replaceChildren(body);

// Establish the initial state synchronously, then show this static content.
showState('loading');
showState('data');

function applyThemeColor() {
    const color = getComputedStyle(document.documentElement)
        .getPropertyValue('--brand-blue')
        .trim();
    if (color) heading.style.color = color;
}

applyThemeColor();
const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener('change', applyThemeColor);
const themeObserver = new MutationObserver(applyThemeColor);
themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
});

// This heading has no instrument-specific display or user action to broadcast.
// Register a safe context listener so the widget remains FDC3-aware in the platform.
let currentTicker = null;
if (typeof window.fdc3 !== 'undefined') {
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                const ticker = context?.id?.ticker;
                if (typeof ticker !== 'string' || ticker === currentTicker) return;
                currentTicker = ticker;
            } catch {
                // Ignore malformed context; the static heading remains usable.
            }
        });
    } catch {
        // FDC3 may be unavailable in preview or standalone mode.
    }
}
