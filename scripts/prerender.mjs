import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');

const SITE_ORIGIN = 'https://dorato.fpna.ir';
const PUBLIC_LAYOUT_MODULE = 'src/app/layouts/public-layout.tsx';

const PRERENDER_ROUTES = [
  {
    pathname: '/',
    outputFile: path.join(distDir, 'index.html'),
    modules: ['src/app/pages/landing.tsx'],
  },
  {
    pathname: '/app/',
    outputFile: path.join(distDir, 'app', 'index.html'),
    title: 'شروع دوراتو',
    noIndex: true,
  },
  {
    pathname: '/privacy',
    outputFile: path.join(distDir, 'privacy', 'index.html'),
    modules: [PUBLIC_LAYOUT_MODULE, 'src/app/pages/privacy.tsx'],
    title: 'حریم خصوصی | دوراتو',
    description:
      'سیاست حفظ حریم خصوصی دوراتو؛ نحوه جمع‌آوری، استفاده، ذخیره‌سازی، اشتراک‌گذاری و حذف اطلاعات کاربران و داده‌های Google OAuth.',
  },
  {
    pathname: '/terms',
    outputFile: path.join(distDir, 'terms', 'index.html'),
    modules: [PUBLIC_LAYOUT_MODULE, 'src/app/pages/terms.tsx'],
    title: 'شرایط استفاده | دوراتو',
    description:
      'شرایط و قوانین استفاده از وب‌اپ دوراتو برای مدیریت اکیپ، ثبت و تسویه دنگ، نظرسنجی و چک‌لیست گروهی.',
  },
];

function escapeHtmlAttr(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtmlText(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function applyHeadMeta(html, route) {
  let output = html;

  if (route.noIndex) {
    output = output.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
      '<meta name="robots" content="noindex, nofollow" />',
    );
  }

  if (route.title) {
    output = output.replace(
      /<title>[\s\S]*?<\/title>/,
      `<title>${escapeHtmlText(route.title)}</title>`,
    );
    output = output.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${escapeHtmlAttr(route.title)}" />`,
    );
    output = output.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${escapeHtmlAttr(route.title)}" />`,
    );
  }

  if (route.description) {
    output = output.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeHtmlAttr(route.description)}" />`,
    );
    output = output.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`,
    );
    output = output.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${escapeHtmlAttr(route.description)}" />`,
    );
  }

  const canonicalUrl = `${SITE_ORIGIN}${route.pathname}`;
  output = output.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
  );
  output = output.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
  );

  return output;
}

async function main() {
  const templatePath = path.join(distDir, 'index.html');
  const manifestPath = path.join(distDir, '.vite', 'manifest.json');
  const [template, manifest, offlineSettings] = await Promise.all([
    readFile(templatePath, 'utf8'),
    readFile(manifestPath, 'utf8').then(JSON.parse),
    readFile(
      new URL('../src/lib/offline-settings.json', import.meta.url),
      'utf8',
    ).then(JSON.parse),
  ]);
  const serverEntryUrl = pathToFileURL(
    path.join(ssrDir, 'entry-server.js'),
  ).href;
  const { render } = await import(serverEntryUrl);

  for (const route of PRERENDER_ROUTES) {
    const appHtml = await render(route.pathname);
    let html = template.replace(
      '<div id="root"></div>',
      `<div id="root" data-prerender-path="${escapeHtmlAttr(route.pathname.replace(/\/$/, '') || '/')}">${appHtml}</div>`,
    );
    html = html.replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '');
    html = applyHeadMeta(html, route);

    // Fetch the prerendered route's own chunks alongside the shared entrypoint.
    const modules = new Set(route.modules);
    const links = [];
    for (const id of modules) {
      const { file, imports = [] } = manifest[id];
      for (const dependency of imports) modules.add(dependency);
      if (!template.includes(`href="/${file}"`)) {
        links.push(`<link rel="modulepreload" crossorigin href="/${file}">`);
      }
    }
    if (links.length) {
      html = html.replace('</head>', `    ${links.join('\n    ')}\n  </head>`);
    }

    if (route.pathname === '/app/') {
      const artwork =
        manifest['src/assets/onboarding/onboarding-group.webp'].file;
      html = html.replace(
        '<title>',
        `<script>
      try {
        const seen = localStorage.getItem(${JSON.stringify(offlineSettings.onboardingSeenKey)});
        const auth = JSON.parse(localStorage.getItem(${JSON.stringify(offlineSettings.authKey)}) || 'null');
        if (seen !== '1' && auth?.state?.status !== 'authenticated') {
          const image = document.createElement('link');
          image.rel = 'preload';
          image.as = 'image';
          image.href = ${JSON.stringify('/' + artwork)};
          image.fetchPriority = 'high';
          document.head.append(image);
        }
      } catch {
        // When storage is unavailable, the guide loads the image normally.
      }
    </script>
    <title>`,
      );
    }

    await mkdir(path.dirname(route.outputFile), { recursive: true });
    await writeFile(route.outputFile, html, 'utf8');
    console.log(
      `Prerendered ${route.pathname} -> ${path.relative(rootDir, route.outputFile)}`,
    );
  }

  await rm(ssrDir, { recursive: true, force: true });
  await rm(manifestPath);
}

main().catch((error) => {
  console.error('Prerender failed:', error);
  process.exitCode = 1;
});
