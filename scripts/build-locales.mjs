// Generates the physical language copies en/index.html and ru/index.html
// from the root index.html, so GitHub Pages serves /en/ and /ru/ as real
// static files (there is no build step or SPA fallback on this project).
//
// Run after editing index.html:  node scripts/build-locales.mjs
// The copies only rewrite head metadata (html lang, title, description,
// canonical, hreflang, og tags) and rebase relative asset paths one
// level deeper (../). All body text stays English in markup and is
// localized in place by src/main.js, exactly as on the root page.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://webpolka.github.io/cosmic-games/';

// Must match TRANSLATIONS in src/i18n.js (meta.title / meta.description).
const LOCALES = {
  en: {
    title: 'Cosmic Games — Your Universe of Games',
    description:
      'Cosmic Games is a collection of six free browser games: Arkanoid, Billiards, Chess, Draughts, Tetris and Galaxy. Pick your adventure and play instantly.',
    ogLocale: 'en_US',
  },
  ru: {
    title: 'Cosmic Games — вселенная ваших игр',
    description:
      'Cosmic Games — коллекция из шести бесплатных браузерных игр: арканоид, бильярд, шахматы, шашки, тетрис и галактика. Выберите приключение и играйте сразу.',
    ogLocale: 'ru_RU',
  },
};

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function pageUrl(locale) {
  return `${SITE}${locale}/`;
}

function localize(html, locale) {
  const meta = LOCALES[locale];
  if (!meta) throw new Error(`Unknown locale: ${locale}`);
  const url = pageUrl(locale);
  let out = html;

  out = out.replace(/<html lang="[^"]*">/, `<html lang="${locale}">`);
  out = out.replace(/<title>.*?<\/title>/s, `<title>${meta.title}</title>`);
  out = out.replace(
    /<meta id="meta-description" name="description" content="[^"]*">/,
    `<meta id="meta-description" name="description" content="${escapeAttr(meta.description)}">`,
  );

  // Canonical names this language page; og:url follows it.
  out = out.replace(
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${url}">`,
  );
  out = out.replace(
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${url}">`,
  );
  out = out.replace(
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}">`,
  );
  out = out.replace(
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}">`,
  );
  out = out.replace(
    /<meta property="og:locale" content="[^"]*">/,
    `<meta property="og:locale" content="${meta.ogLocale}">`,
  );

  // The copy sits one directory deeper: rebase every root-relative
  // asset reference (href="x" / src="x" that is not absolute, a fragment
  // or scheme-qualified) to ../x. src/main.js loads the same modules.
  out = out.replace(
    /\b(href|src)="(?!https?:\/\/|\/\/|#|mailto:|data:)([^"]+)"/g,
    (_match, attr, ref) => `${attr}="../${ref.replace(/^\.\//, '')}"`,
  );

  return out;
}

const source = await readFile(resolve(rootDir, 'index.html'), 'utf8');
for (const locale of Object.keys(LOCALES)) {
  const dir = resolve(rootDir, locale);
  await mkdir(dir, { recursive: true });
  const file = resolve(dir, 'index.html');
  await writeFile(file, localize(source, locale), 'utf8');
  console.log(`wrote ${locale}/index.html`);
}
