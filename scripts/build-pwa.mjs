import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const [
  worker,
  offlineTemplate,
  offlineClient,
  offlineSettings,
  onboardingContent,
  landing,
  appEntry,
  manifest,
  assets,
] = await Promise.all([
  readFile(new URL('./pwa/service-worker.js', import.meta.url), 'utf8'),
  readFile(new URL('./pwa/offline.html', import.meta.url), 'utf8'),
  readFile(new URL('./pwa/offline-client.js', import.meta.url), 'utf8'),
  readFile(
    new URL('../src/lib/offline-settings.json', import.meta.url),
    'utf8',
  ),
  readFile(
    new URL('../src/app/pages/onboarding-content.json', import.meta.url),
    'utf8',
  ),
  readFile(new URL('index.html', dist)),
  readFile(new URL('app/index.html', dist)),
  readFile(new URL('site.webmanifest', dist)),
  readdir(new URL('assets/', dist)),
]);

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const guide = Object.values(JSON.parse(onboardingContent))
  .map(
    ({ title, description }) =>
      `<li><strong>${escapeHtml(title)}</strong><span>${escapeHtml(description)}</span></li>`,
  )
  .join('\n');
const offline = offlineTemplate
  .replace('<!-- OFFLINE_GUIDE -->', () => guide)
  .replace(
    '<!-- OFFLINE_SCRIPT -->',
    () =>
      `<script>const OFFLINE_SETTINGS = ${JSON.stringify(JSON.parse(offlineSettings))};\n${offlineClient}</script>`,
  );

// A change to a lazy chunk must also trigger a service worker update.
const release = createHash('sha256')
  .update(landing)
  .update(appEntry)
  .update(manifest)
  .update(JSON.stringify(assets.sort()))
  .update(offline)
  .update(worker)
  .digest('hex');

const onboardingImages = assets
  .filter((name) => /^onboarding-[a-z]+-[\w-]+\.webp$/.test(name))
  .map((name) => `/assets/${name}`);

await writeFile(
  new URL('sw.js', dist),
  [
    `const RELEASE = ${JSON.stringify(release)};`,
    `const OFFLINE_HTML = ${JSON.stringify(offline)};`,
    `const ONBOARDING_IMAGES = new Set(${JSON.stringify(onboardingImages)});`,
    worker,
  ].join('\n'),
);
