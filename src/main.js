// Cosmic Games portal — renders the six game cards, applies the selected
// language (EN/RU, persisted in localStorage) and animates hero counters.
// Single source of truth for everything game-related (URL, title,
// description, badge, mobile support, screenshot): GAMES in
// ./games.config.js. Each card is built from one game object there.
import { GAMES, buildGameUrl } from './games.config.js';
import {
  SUPPORTED_LANGS,
  TRANSLATIONS,
  t,
  getStoredLang,
  storeLang,
} from './i18n.js';
import { initStarfield } from './starfield.js';
import { SmoothScroll } from './smooth-scroll.js';
import { reduceMotionQuery } from './reduced-motion.js';

// Compat icons are built as real SVG DOM nodes (no innerHTML anywhere
// in this file). Strings below are static, hard-coded markup parsed
// once with DOMParser — never user/config data.
const svgParser = new DOMParser();
function svgIcon(markup) {
  const doc = svgParser.parseFromString(markup, 'image/svg+xml');
  return doc.documentElement;
}
const ICON_PHONE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><line x1="10.5" y1="18.5" x2="13.5" y2="18.5"/></svg>';
const ICON_DESKTOP =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="16" x2="12" y2="20"/></svg>';

function buildCard(game, lang) {
  if (!game) return null;

  // The whole card is a single <a> — one keyboard-focusable, clickable
  // element per game. The PLAY NOW button inside is a visual span
  // (pointer-events: none), not a nested interactive element.
  const card = document.createElement('a');
  card.className = 'game-card';
  card.dataset.slug = game.id;
  // Game link carries the landing's currently chosen language
  // (?lang=ru / ?lang=en) — built from the game's own config URL.
  card.href = buildGameUrl(game, lang);
  card.target = '_blank';
  card.rel = 'noopener';

  const media = document.createElement('div');
  media.className = 'game-card__media';

  const img = document.createElement('img');
  img.src = game.image;
  img.alt = game.alt[lang] ?? game.alt.en;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.width = 800;
  img.height = 500;
  media.appendChild(img);

  const badge = document.createElement('span');
  badge.className = 'game-card__badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.textContent = game.badge[lang] ?? game.badge.en;
  media.appendChild(badge);

  const compat = document.createElement('span');
  compat.className = 'game-card__compat' + (game.mobileSupported ? '' : ' game-card__compat--desktop');
  compat.dataset.compat = game.mobileSupported ? 'mobile' : 'desktop';
  // Fresh SVG node per card (a parsed node can only live in one place).
  compat.appendChild(svgIcon(game.mobileSupported ? ICON_PHONE : ICON_DESKTOP));
  const compatText = document.createElement('span');
  compatText.className = 'game-card__compat-text';
  compatText.textContent = game.mobileSupported ? t(lang, 'badge.mobile') : t(lang, 'badge.desktop');
  compat.appendChild(compatText);
  media.appendChild(compat);

  const body = document.createElement('div');
  body.className = 'game-card__body';

  const title = document.createElement('h3');
  title.className = 'game-card__title';
  title.textContent = game.title[lang] ?? game.title.en;

  const desc = document.createElement('p');
  desc.className = 'game-card__desc';
  desc.textContent = game.description[lang] ?? game.description.en;

  const play = document.createElement('span');
  play.className = 'btn btn-primary game-card__play';
  play.setAttribute('aria-hidden', 'true');
  play.textContent = t(lang, 'games.playNow');

  body.append(title, desc, play);
  card.append(media, body);
  card.setAttribute('aria-label', t(lang, 'games.playLabel').replace('{title}', game.title[lang] ?? game.title.en));
  return card;
}

// Re-paints only the language-dependent parts of an existing card,
// reading everything from the same GAMES entry used to build it.
function localizeCard(card, lang) {
  const game = GAMES.find((g) => g.id === card.dataset.slug);
  if (!game) return;
  const badge = card.querySelector('.game-card__badge');
  if (badge) badge.textContent = game.badge[lang] ?? game.badge.en;
  const compatText = card.querySelector('.game-card__compat-text');
  if (compatText) {
    compatText.textContent = game.mobileSupported ? t(lang, 'badge.mobile') : t(lang, 'badge.desktop');
  }
  const img = card.querySelector('img');
  if (img) img.alt = game.alt[lang] ?? game.alt.en;
  const desc = card.querySelector('.game-card__desc');
  if (desc) desc.textContent = game.description[lang] ?? game.description.en;
  const title = card.querySelector('.game-card__title');
  const gameTitle = game.title[lang] ?? game.title.en;
  if (title) title.textContent = gameTitle;
  const play = card.querySelector('.game-card__play');
  if (play) play.textContent = t(lang, 'games.playNow');
  // The card itself is the single link for the game.
  card.setAttribute('aria-label', t(lang, 'games.playLabel').replace('{title}', gameTitle));
  // Refresh the outgoing language on every switch — from the same
  // config entry, so links always match the visible language.
  card.href = buildGameUrl(game, lang);
}

// ---------- Language state (declared early: renderCards reads it) ----------
let currentLang = getStoredLang();
const reduceMotion = reduceMotionQuery;

// ---------- Device filter + card rendering ----------
// The grid is re-rendered from the single GAMES array by its
// mobileSupported flag only (true = mobile supported, false =
// desktop only) — no parallel id lists, no duplicated metadata.
// Cards are built with the CURRENT language; localizeCard() repaints
// text in place whenever the language changes, so filtering while in
// RU renders RU cards directly.
const FILTERS = {
  all: () => true,
  desktop: (g) => !g.mobileSupported,
  mobile: (g) => g.mobileSupported,
};
let activeFilter = 'all';
let cardCount = 0;

const grid = document.getElementById('games-grid');

function renderCards(animate) {
  if (!grid) return;
  const lang = currentLang;
  const games = GAMES.filter(FILTERS[activeFilter]);
  grid.replaceChildren();
  const fragment = document.createDocumentFragment();
  games.forEach((game, index) => {
    const card = buildCard(game, lang);
    if (!card) return;
    if (animate && !reduceMotion.matches) {
      card.classList.add('game-card--enter');
      card.style.animationDelay = `${index * 60}ms`;
    }
    fragment.appendChild(card);
  });
  grid.appendChild(fragment);
  cardCount = games.length;
  if (cardCount === 0) showEmptyState(lang);
}

// Empty-filter state built as a DOM node with textContent — the
// translation string is inserted as text, never as markup.
function showEmptyState(lang) {
  const note = document.createElement('p');
  note.className = 'noscript-note';
  note.textContent = t(lang, 'games.empty');
  grid.replaceChildren(note);
}

function setActiveFilter(filter) {
  if (!FILTERS[filter]) return;
  activeFilter = filter;
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  renderCards(true);
}

document.querySelectorAll('[data-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.filter === activeFilter) return;
    setActiveFilter(btn.dataset.filter);
  });
});

// Initial filter: on narrow viewports (mobile range) start from
// Mobile Supported so only mobile-playable games show first. The
// boundary follows the project's CSS convention — every breakpoint in
// styles.css is inclusive (`@media (max-width: 1024px/640px/380px)`),
// so 768px itself belongs to the mobile range: (max-width: 768px).
// This is a one-off evaluation at page load only: it deliberately
// registers NO resize/matchMedia listener, so later window resizes
// never switch the filter by themselves; manual tabs stay in charge.
const MOBILE_DEFAULT_QUERY = '(max-width: 768px)';
const initialFilter =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(MOBILE_DEFAULT_QUERY).matches
      ? 'mobile'
      : 'all'
    : 'all';
if (initialFilter !== 'all') {
  // Sync buttons + aria-pressed without rendering yet (initial render
  // below draws the grid once, with no enter animation).
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    const active = btn.dataset.filter === initialFilter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  activeFilter = initialFilter;
}

// Initial render uses the default language ('en') before
// applyLanguage(currentLang) below localizes everything in place.
renderCards(false);

// currentLang / reduceMotion are declared above (before the grid).

function applyLanguage(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) lang = 'en';
  currentLang = lang;
  document.documentElement.lang = lang;
  document.title = t(lang, 'meta.title');
  const metaDesc = document.getElementById('meta-description');
  if (metaDesc) metaDesc.content = t(lang, 'meta.description');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(lang, el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', t(lang, el.dataset.i18nLabel));
  });

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (grid) {
    grid.querySelectorAll('.game-card').forEach((card) => localizeCard(card, lang));
    if (cardCount === 0) showEmptyState(lang);
  }
}

document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.langBtn;
    if (lang === currentLang) return;
    storeLang(lang);
    applyLanguage(lang);
  });
});

applyLanguage(currentLang);

// Last-moment guarantee: whenever a game card is clicked (whole-card
// link; the PLAY NOW label is a visual span inside it, pointer-events:
// none), rewrite its href from the config with the CURRENT language
// before the browser follows it. Capture phase: runs before the
// default navigation. Keyboard activation (Enter on the focused card)
// dispatches the same click event, so it is covered too. Anchor
// (#home/#games/#donate) handling below ignores non-# hrefs.
if (grid) {
  grid.addEventListener(
    'click',
    (e) => {
      const card = e.target.closest?.('.game-card');
      if (!card) return;
      const game = GAMES.find((g) => g.id === card.dataset.slug);
      if (game) card.href = buildGameUrl(game, currentLang);
    },
    true
  );
}

// ---------- Footer year ----------
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// ---------- Hero counter animation ----------
// Animates only real numbers present in the markup (data-count), once,
// when the hero first becomes visible. Respects prefers-reduced-motion.
// reduceMotion declared above (before the grid).

function formatCount(el, value) {
  const pad = Number(el.dataset.pad || 0);
  return String(Math.round(value)).padStart(pad, '0');
}

function animateCounter(el) {
  const target = Number(el.dataset.count || 0);
  const duration = 1200;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
    el.textContent = formatCount(el, target * eased);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = formatCount(el, target);
  }
  requestAnimationFrame(tick);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    counters.forEach((el) => {
      el.textContent = formatCount(el, Number(el.dataset.count || 0));
    });
    return;
  }
  const heroStats = document.querySelector('.hero-stats');
  if (!heroStats) return;
  let ran = false;
  const observer = new IntersectionObserver(
    (entries) => {
      if (ran) return;
      if (entries.some((e) => e.isIntersecting)) {
        ran = true;
        counters.forEach(animateCounter);
        observer.disconnect();
      }
    },
    { threshold: 0.25 }
  );
  observer.observe(heroStats);
}

initCounters();

// Live starfield behind the hero splash (canvas, hero section only).
initStarfield(document.getElementById('hero-canvas'));

// ---------- Hero cover dimming ----------
// While the catalogue slides up over the parked hero, the star layers
// veiling (#hero-dim) fades to ~55% peak — deliberately far stronger
// than the old 18% ceiling, which read as "no dimming at all" over the
// bright starfield. Progress = scrollY across the
// stage's runway (one viewport): 0 at rest, 1 when the catalogue top
// reaches the viewport top. Updated in the same shared RAF rhythm via
// the page scroll event (throttled to one write per frame); a passive
// listener, so it never interferes with SmoothScroll ownership.
// prefers-reduced-motion: the veil stays at 0 (no animated dimming).
const heroDim = document.getElementById('hero-dim');
const heroStage = document.getElementById('hero-stage');
// Mobile/touch: no sticky cover, so no scroll-driven dimming either —
// the veil stays at 0 and hero is plain flow content (see styles.css).
const mobileNativeScrollQuery =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 768px), (pointer: coarse)')
    : { matches: false };
if (heroDim && heroStage) {
  const MAX_DIM = 0.55;
  // Ease-out curve approx. the requested profile relative to MAX_DIM:
  // 25% progress -> ~30% of max, 50% -> ~55%, 75% -> ~70%+, 100% -> 80%+.
  const dimCurve = (p) => MAX_DIM * (1 - Math.pow(1 - p, 1.6));
  let dimRaf = null;
  let lastOpacity = -1;
  // Runway (stage travel) is CACHED and invalidated only on resize:
  // reading offsetTop/offsetHeight on every scroll frame forces a
  // layout and drags down SmoothScroll's per-frame scrollTo cadence.
  let runway = 0;
  const measureRunway = () => {
    runway = heroStage.offsetTop + heroStage.offsetHeight - window.innerHeight;
  };
  const updateDim = () => {
    dimRaf = null;
    if (mobileNativeScrollQuery.matches) {
      if (lastOpacity !== 0) { heroDim.style.opacity = '0'; lastOpacity = 0; }
      return;
    }
    if (runway === 0) measureRunway();
    if (reduceMotion.matches) {
      if (lastOpacity !== 0) { heroDim.style.opacity = '0'; lastOpacity = 0; }
      return;
    }
    const p = runway > 0 ? Math.min(1, Math.max(0, window.scrollY / runway)) : 0;
    const opacity = dimCurve(p);
    if (Math.abs(opacity - lastOpacity) > 0.001) {
      heroDim.style.opacity = opacity.toFixed(3);
      lastOpacity = opacity;
    }
  };
  const scheduleDim = () => {
    if (dimRaf == null) dimRaf = requestAnimationFrame(updateDim);
  };
  window.addEventListener('scroll', scheduleDim, { passive: true });
  window.addEventListener('resize', () => { measureRunway(); scheduleDim(); }, { passive: true });
  measureRunway();
  updateDim();
}

// Inertial wheel/trackpad scrolling for fine pointers (desktop only:
// isEnabled() also excludes mobile/touch viewports, see smooth-scroll.js).
// Touch and keyboard scrolling stay native; disabled entirely when the
// user prefers reduced motion. On mobile the anchor handler below is
// never registered, so #links use the browser's native jump.
const smoothScroll = new SmoothScroll();
smoothScroll.init();

// Anchor links (#home/#games/#donate): premium tween to the section.
// The offset is the REAL header height measured at click time (it
// changes across breakpoints: 68px desktop / 60px mobile) so the
// section top lands flush under the fixed header — no hero strip left
// visible, no arbitrary constants. On touch / reduced motion the class
// falls back to native smooth scrolling and we add a scroll-margin via
// CSS scroll-padding-top (set to exactly the header height).
if (smoothScroll.isEnabled()) {
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    const headerH =
      document.getElementById('site-header')?.getBoundingClientRect().height || 0;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH;
    smoothScroll.scrollTo(top, 900);
    history.pushState(null, '', id);
  });
}

reduceMotion.addEventListener?.('change', (e) => {
  if (e.matches) {
    document
      .querySelectorAll('[data-count]')
      .forEach((el) => {
        el.textContent = formatCount(el, Number(el.dataset.count || 0));
      });
  }
});
