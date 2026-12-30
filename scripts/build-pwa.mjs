import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const [worker, offline, landing, manifest, assets] = await Promise.all([
  readFile(new URL('./pwa/service-worker.js', import.meta.url), 'utf8'),
  readFile(new URL('./pwa/offline.html', import.meta.url), 'utf8'),
  readFile(new URL('index.html', dist)),
  readFile(new URL('site.webmanifest', dist)),
  readdir(new URL('assets/', dist)),
]);

// A change to a lazy chunk must also trigger a service worker update.
const release = createHash('sha256')
  .update(landing)
  .update(manifest)
  .update(JSON.stringify(assets.sort()))
  .update(offline)
  .update(worker)
  .digest('hex');

await writeFile(
  new URL('sw.js', dist),
  `// Dorato release ${release}\nconst OFFLINE_HTML = ${JSON.stringify(offline)};\n${worker}`,
);
