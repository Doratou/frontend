import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from '@/app/app';
import { watchPwaInstall } from '@/lib/pwa-install';
import { registerServiceWorker } from '@/lib/register-service-worker';
import '@fontsource-variable/vazirmatn';
import '@/styles/globals.css';

if (import.meta.env.PROD) {
  watchPwaInstall();
  window.addEventListener(
    'load',
    () => {
      void registerServiceWorker().catch((error: unknown) => {
        console.warn('Dorato service worker registration failed:', error);
      });
    },
    { once: true },
  );
}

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

const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
if (root.dataset.prerenderPath === pathname) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
