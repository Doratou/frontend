import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/app';
import '@fontsource-variable/vazirmatn';
import '@/styles/globals.css';

const CHUNK_RELOAD_KEY = 'dorato:chunk-reload-at';

// Automatically reload once when an open tab requests a chunk hash removed by a newer deploy.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  const lastReloadAt = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? '0');
  if (Date.now() - lastReloadAt < 10_000) return;
  sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  window.location.reload();
});

const root = document.getElementById('root');
if (!root) throw new Error('Root element was not found.');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
