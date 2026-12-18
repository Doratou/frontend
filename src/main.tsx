import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from '@/app/app';
import '@fontsource-variable/vazirmatn';
import '@/styles/globals.css';

const CHUNK_RELOAD_KEY = 'dorato:chunk-reload-at';

// Automatically reload once when an open tab requests a chunk hash removed by a newer deploy.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const lastReloadAt = Number(
      sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? '0',
    );
    if (Date.now() - lastReloadAt < 10_000) return;
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  } catch {
    // Storage can throw in privacy-restricted modes; proceed with a single reload.
  }
  window.location.reload();
});

const root = document.getElementById('root');
if (!root) throw new Error('Root element was not found.');

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
