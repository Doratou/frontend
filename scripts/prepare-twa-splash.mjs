import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const nativeMain = new URL(
  '../android/build.local/app/src/main/',
  import.meta.url,
);
const manifest = new URL('AndroidManifest.xml', nativeMain);
const gradleProject = new URL(
  '../android/build.local/build.gradle',
  import.meta.url,
);
const source = await readFile(manifest, 'utf8');
const splashResource =
  /(android:name="android\.support\.customtabs\.trusted\.SPLASH_IMAGE_DRAWABLE"\s+android:resource=")@drawable\/(?:splash|dorato_splash)"/;

if (!splashResource.test(source)) {
  throw new Error(
    'Generated Android manifest does not contain a TWA splash drawable.',
  );
}

const drawable = new URL('res/drawable/', nativeMain);
const drawableNodpi = new URL('res/drawable-nodpi/', nativeMain);
await Promise.all(
  [drawable, drawableNodpi].map((directory) =>
    mkdir(directory, { recursive: true }),
  ),
);
await Promise.all([
  copyFile(
    new URL('../android/splash/dorato-splash.xml', import.meta.url),
    new URL('dorato_splash.xml', drawable),
  ),
  copyFile(
    new URL('../android/splash/dorato-splash-logo.png', import.meta.url),
    new URL('dorato_splash_logo.png', drawableNodpi),
  ),
]);

let nextManifest = source.replace(splashResource, '$1@drawable/dorato_splash"');

// Enable Android 14+ Predictive Back gesture support on the TWA application.
if (/android:enableOnBackInvokedCallback="[^"]*"/.test(nextManifest)) {
  nextManifest = nextManifest.replace(
    /android:enableOnBackInvokedCallback="[^"]*"/,
    'android:enableOnBackInvokedCallback="true"',
  );
} else {
  nextManifest = nextManifest.replace(
    /<application\b/,
    '<application android:enableOnBackInvokedCallback="true"',
  );
}
if (!nextManifest.includes('android:enableOnBackInvokedCallback="true"')) {
  throw new Error(
    'Failed to enable Predictive Back in generated AndroidManifest.xml.',
  );
}

await writeFile(manifest, nextManifest);

// Bubblewrap 1.28.1 still generates JCenter repositories.
const gradleSource = await readFile(gradleProject, 'utf8');
const gradleRepositories = gradleSource.replaceAll(
  'jcenter()',
  'mavenCentral()',
);
if (gradleSource !== gradleRepositories) {
  await writeFile(gradleProject, gradleRepositories);
}
