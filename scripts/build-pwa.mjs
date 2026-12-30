import { createHash } from 'node:crypto';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import ts from 'typescript';

async function inlineModule(path, exportName, variableName) {
  const source = await readFile(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  });
  return `const ${variableName} = (() => { const exports = {};\n${outputText}\nreturn exports.${exportName}; })();`;
}

const dist = new URL('../dist/', import.meta.url);
const [
  worker,
  offlineTemplate,
  offlineClient,
  offlineSettings,
  offlineArt,
  offlineLabel,
  brandIcon,
  landing,
  appEntry,
  manifest,
  assets,
  shareInboxScript,
  checklistSectionsScript,
] = await Promise.all([
  readFile(new URL('./pwa/service-worker.js', import.meta.url), 'utf8'),
  readFile(new URL('./pwa/offline.html', import.meta.url), 'utf8'),
  readFile(new URL('./pwa/offline-client.js', import.meta.url), 'utf8'),
  readFile(
    new URL('../src/lib/offline-settings.json', import.meta.url),
    'utf8',
  ),
  readFile(new URL('../src/assets/errors/network.webp', import.meta.url)),
  readFile(new URL('../src/assets/errors/label-network.webp', import.meta.url)),
  readFile(new URL('../public/favicon.svg', import.meta.url)),
  readFile(new URL('index.html', dist)),
  readFile(new URL('app/index.html', dist)),
  readFile(new URL('site.webmanifest', dist)),
  readdir(new URL('assets/', dist)),
  inlineModule('../src/lib/share-inbox.ts', 'shareInbox', 'SHARE_INBOX'),
  inlineModule(
    '../src/lib/offline-checklist-sections.ts',
    'partitionOfflineChecklist',
    'partitionOfflineChecklist',
  ),
]);

function imageDataUrl(type, bytes) {
  return `data:image/${type};base64,${bytes.toString('base64')}`;
}

const offline = offlineTemplate
  .replace('OFFLINE_ART_DATA_URL', imageDataUrl('webp', offlineArt))
  .replace('OFFLINE_LABEL_DATA_URL', imageDataUrl('webp', offlineLabel))
  .replace('OFFLINE_BRAND_DATA_URL', imageDataUrl('svg+xml', brandIcon))
  .replace(
    '<!-- OFFLINE_SCRIPT -->',
    () =>
      `<script>const OFFLINE_SETTINGS = ${JSON.stringify(JSON.parse(offlineSettings))};\n${shareInboxScript}\n${checklistSectionsScript}\n${offlineClient}</script>`,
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

// Only hashed entry dependencies and local fonts, bounded by decoded build size.
const shellAssets = [];
let remaining = 3 * 1024 * 1024;
for (const name of assets) {
  if (!/-[\w-]{8}\.(js|css|woff2)$/.test(name)) continue;
  const path = '/assets/' + name;
  if (!name.endsWith('.woff2') && !appEntry.includes('"' + path + '"'))
    continue;
  const { size } = await stat(new URL('assets/' + name, dist));
  if (size > remaining) continue;
  remaining -= size;
  shellAssets.push(path);
}

const onboardingImages = assets
  .filter((name) => /^onboarding-[a-z]+-[\w-]+\.webp$/.test(name))
  .map((name) => `/assets/${name}`);

await writeFile(
  new URL('sw.js', dist),
  [
    `const RELEASE = ${JSON.stringify(release)};`,
    `const OFFLINE_HTML = ${JSON.stringify(offline)};`,
    `const ONBOARDING_IMAGES = new Set(${JSON.stringify(onboardingImages)});`,
    `const SHELL_ASSETS = new Set(${JSON.stringify(shellAssets)});`,
    shareInboxScript,
    worker,
  ].join('\n'),
);
