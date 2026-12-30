import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { format } from 'prettier';

const fingerprints = process.argv.slice(2).map((value) => value.toUpperCase());
const fingerprintPattern = /^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/;

if (
  !fingerprints.length ||
  fingerprints.some((value) => !fingerprintPattern.test(value))
) {
  console.error(
    'Supply one or more colon-delimited SHA-256 certificate fingerprints.',
  );
  process.exit(1);
}

const { packageId } = JSON.parse(
  await readFile(
    new URL('../android/twa-manifest.json', import.meta.url),
    'utf8',
  ),
);
const statements = [
  {
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: packageId,
      sha256_cert_fingerprints: [...new Set(fingerprints)],
    },
  },
];

const directory = new URL('../public/.well-known/', import.meta.url);
const content = await format(JSON.stringify(statements), { parser: 'json' });
await mkdir(directory, { recursive: true });
await writeFile(new URL('assetlinks.json', directory), content);
console.log('Wrote public/.well-known/assetlinks.json');
