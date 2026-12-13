// Cosmic Games portal — renders the six game cards, applies the selected
// language (EN/RU, persisted in localStorage) and animates hero counters.
// Single source of truth for everything game-related (URL, title,
// description, badge, categories, mobile support, screenshot): GAMES
// in ./games.config.js. Each card is built from one game object there.
import { GAMES, CATEGORIES, buildGameUrl } from './games.config.js';
import {
  SUPPORTED_LANGS,
  TRANSLATIONS,
  t,
  detectLang,
  persistLang,
  getPathLang,
  pathForLang,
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
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>';

// Game screenshots live at the project root (public/images/games/…),
// but the config paths are root-relative, so a bare `img.src =
// game.image` resolves them against the CURRENT page URL. On the
// language copies (/cosmic-games/en/, /cosmic-games/ru/) that meant
// /cosmic-games/en/public/images/… → 404. Resolve each configured
// path against the project root derived from this module's own URL
// (src/main.js sits at the root in every deployment: /cosmic-games/
// on GitHub Pages, / locally), so the base prefix always matches the
// host and never depends on the page's language segment.
const PROJECT_ROOT_URL = new URL('../', import.meta.url);
function gameImageUrl(image) {
  return new URL(image.replace(/^\.\//, ''), PROJECT_ROOT_URL).href;
}

function buildCard(game, lang) {
  if (!game) return null;

  // The whole card is a single <a> — one keyboard-focusable, clickable
  // element per game. The PLAY NOW button inside is a visual span
  // (pointer-events: none), not a nested interactive element.
  const card = document.createElement('a');
  card.className = 'game-card';
  card.dataset.slug = game.id;
  // Game link carries the language active at the moment of the call,
  // built from the game's own config URL (path segment for Cosmic
  // Chess; query parameter still needed by the other games, which
  // read only that — see buildGameUrl in games.config.js).
  card.href = buildGameUrl(game, lang);
  card.target = '_blank';
  card.rel = 'noopener';

  const media = document.createElement('div');
  media.className = 'game-card__media';

  const img = document.createElement('img');
  img.src = gameImageUrl(game.image);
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

  // Mobile-supported games get a green smartphone icon in the top-right
  // corner of the cover (title = tooltip on desktop, visually hidden
  // text for screen readers). Desktop-only games get NO element at
  // all — every game runs on desktop; the absence of the icon simply
  // means "desktop only" (the tap guard below still blocks opening
  // such a game on a narrow/touch device).
  if (game.mobileSupported) {
    const compat = document.createElement('span');
    compat.className = 'game-card__compat';
    compat.dataset.compat = 'mobile';
    compat.title = t(lang, 'badge.mobile');
    compat.appendChild(svgIcon(ICON_PHONE));
    const srText = document.createElement('span');
    srText.className = 'game-card__compat-text sr-only';
    srText.dataset.compatText = true;
    srText.textContent = t(lang, 'badge.mobile');
    compat.appendChild(srText);
    media.appendChild(compat);
  }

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
  card.setAttribute(
    'aria-label',
    game.mobileSupported
      ? `${t(lang, 'games.playLabel').replace('{title}', game.title[lang] ?? game.title.en)} · ${t(lang, 'badge.mobile')}`
      : t(lang, 'games.playLabel').replace('{title}', game.title[lang] ?? game.title.en)
  );
  return card;
}

// Re-paints only the language-dependent parts of an existing card,
// reading everything from the same GAMES entry used to build it.
function localizeCard(card, lang) {
  const game = GAMES.find((g) => g.id === card.dataset.slug);
  if (!game) return;
  const badge = card.querySelector('.game-card__badge');
  if (badge) badge.textContent = game.badge[lang] ?? game.badge.en;
  const compatText = card.querySelector('[data-compat-text]');
  if (compatText) {
    compatText.textContent = t(lang, 'badge.mobile');
  }
  const compatEl = card.querySelector('.game-card__compat');
  if (compatEl) {
    compatEl.title = t(lang, 'badge.mobile');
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
  // The card itself is the single link for the game. Mobile-supported
  // games carry the badge text in the accessible name so screen
  // reader users hear it too (the icon itself is aria-hidden).
  const playLabel = t(lang, 'games.playLabel').replace('{title}', gameTitle);
  card.setAttribute(
    'aria-label',
    game.mobileSupported ? `${playLabel} · ${t(lang, 'badge.mobile')}` : playLabel
  );
  // Refresh the outgoing language on every switch — from the same
  // config entry, so links always match the visible language.
  card.href = buildGameUrl(game, lang);
}

// ---------- Language state (declared early: renderCards reads it) ----------
// Shared Cosmic routing: /en/ or /ru/ segment > stored choice
// (cosmic-universe-lang, migrated from the legacy keys) > supported
// browser language > EN. The query string never selects a language.
let currentLang = detectLang();
const reduceMotion = reduceMotionQuery;

// ---------- Category filter + card rendering ----------
// The grid is re-rendered from the single GAMES array by each game's
// `categories` list (non-'all' ids match via includes()); 'all' shows
// the whole catalogue. New games appear in their categories with no
// code change. Device compatibility is NOT a filter — mobile-supported games
// carry a phone icon on the card (from `mobileSupported`).
// Cards are built with the CURRENT language; localizeCard() repaints
// text in place whenever the language changes, so filtering while in
// RU renders RU cards directly.
let activeFilter = 'all';
let searchQuery = '';
let cardCount = 0;

const grid = document.getElementById('games-grid');
// Hide category buttons that have no games yet (e.g. Action/Adventure
// before their first title ships). 'all' is always shown. A category
// reappears automatically once a game lists it in `categories`.
function syncCategoryButtons() {
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    const cat = btn.dataset.filter;
    if (cat === 'all') {
      btn.hidden = false;
      return;
    }
    btn.hidden = !GAMES.some((g) => (g.categories ?? []).includes(cat));
  });
}

function matchesSearch(game, normalizedQuery) {
  if (!normalizedQuery) return true;
  const titles = Object.values(game.title ?? {});
  return titles.some((title) =>
    String(title).toLowerCase().includes(normalizedQuery)
  );
}

function renderCards(animate) {
  if (!grid) return;
  const lang = currentLang;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const games = GAMES.filter(
    (game) =>
      (activeFilter === 'all' ||
        (game.categories ?? []).includes(activeFilter)) &&
      matchesSearch(game, normalizedQuery)
  );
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
  note.className = 'games-empty';
  note.textContent = searchQuery.trim()
    ? t(lang, 'games.noResults')
    : t(lang, 'games.empty');
  grid.replaceChildren(note);
}

function setActiveFilter(filter) {
  if (!CATEGORIES.includes(filter)) return;
  activeFilter = filter;
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  renderCards(true);
}

syncCategoryButtons();

document.querySelectorAll('[data-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.filter === activeFilter) return;
    setActiveFilter(btn.dataset.filter);
  });
});

// Catalogue search: at least two non-space characters are required
// before filtering starts; below that the full (category) list shows
// with no query applied. For two or more characters the applied
// query (searchQuery, used by renderCards) updates only after a
// 300 ms pause in typing (debounce) — the field text itself and the
// clear-button visibility always update on the same keystroke.
// Case-insensitive against BOTH the EN and RU titles in GAMES,
// regardless of the UI language, and combined with the category
// filter in renderCards(). The clear (x) button is shown only while
// the field has text; clicking it cancels any pending debounce and
// restores the full (category) list immediately.
const SEARCH_MIN_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 300;
const searchInput = document.getElementById('games-search-input');
const searchClear = document.getElementById('games-search-clear');
let searchTimer = null;
function cancelPendingSearch() {
  if (searchTimer !== null) {
    clearTimeout(searchTimer);
    searchTimer = null;
  }
}
function syncSearchClear() {
  if (searchClear && searchInput) searchClear.hidden = !searchInput.value;
}
searchInput?.addEventListener('input', () => {
  syncSearchClear();
  cancelPendingSearch();
  if (searchInput.value.trim().length < SEARCH_MIN_LENGTH) {
    searchQuery = '';
    renderCards(false);
    return;
  }
  searchTimer = setTimeout(() => {
    searchTimer = null;
    searchQuery = searchInput.value;
    renderCards(false);
  }, SEARCH_DEBOUNCE_MS);
});
searchClear?.addEventListener('click', () => {
  if (!searchInput) return;
  cancelPendingSearch();
  searchInput.value = '';
  searchQuery = '';
  syncSearchClear();
  renderCards(false);
  searchInput.focus();
});

// Initial render (default 'all' — no device-based preselection:
// every game, desktop-only ones included, is visible in the
// catalogue; a desktop-only game tapped on a narrow/touch device
// shows the notice instead of navigating — see the click guard
// below). Uses the default language ('en') before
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
  syncCanonical(lang);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(lang, el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', t(lang, el.dataset.i18nLabel));
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(lang, el.dataset.i18nPlaceholder);
  });

  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (grid) {
    grid.querySelectorAll('.game-card').forEach((card) => localizeCard(card, lang));
    if (cardCount === 0) showEmptyState(lang);
    syncCategoryButtons();
  }
}

// Canonical follows the visible language when the address carries a
// segment; on the segment-less root it keeps the x-default (English)
// form. Only the root copy of the page carries these tags today.
let rootCanonicalHref = null;
let rootOgUrl = null;
try {
  rootCanonicalHref =
    document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;
  rootOgUrl =
    document.querySelector('meta[property="og:url"]')?.getAttribute('content') ?? null;
} catch {
  /* head tags may be unavailable */
}

function syncCanonical(lang) {
  const canonical = document.querySelector('link[rel="canonical"]');
  const ogUrl = document.querySelector('meta[property="og:url"]');
  const segmentLang = getPathLang(window.location.pathname);
  if (!segmentLang) {
    if (canonical && rootCanonicalHref) canonical.href = rootCanonicalHref;
    if (ogUrl && rootOgUrl) ogUrl.content = rootOgUrl;
    return;
  }
  try {
    const base = canonical?.href || rootCanonicalHref || window.location.href;
    const url = new URL(base);
    url.pathname = pathForLang(lang, url.pathname);
    url.search = '';
    url.hash = '';
    if (canonical) canonical.href = url.href;
    if (ogUrl) ogUrl.content = url.href;
  } catch {
    /* non-fatal: title/description still switch */
  }
}

// Move the address to the language segment without a reload. The entry
// being left is tagged (replaceState) with the previous language, so
// Back to a segment-less root entry restores what was showing there.
function syncLangUrl(next, previous) {
  try {
    const desired = pathForLang(next, window.location.pathname);
    if (window.location.pathname === desired) {
      if (window.history.state?.lang !== next) {
        window.history.replaceState({ lang: next }, '', window.location.href);
      }
      return;
    }
    if (window.history.state?.lang !== previous) {
      window.history.replaceState({ lang: previous }, '', window.location.href);
    }
    window.history.pushState({ lang: next }, '', desired);
  } catch {
    /* history may be unavailable; the in-place switch still applies */
  }
}

document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.langBtn;
    if (!SUPPORTED_LANGS.includes(lang) || lang === currentLang) return;
    const previous = currentLang;
    persistLang(lang);
    syncLangUrl(lang, previous);
    applyLanguage(lang);
  });
});

// Back/Forward: the address segment (or the language tagged on the
// entry) names the language to show; no new entry is created here.
window.addEventListener('popstate', (event) => {
  const fromState = event.state?.lang;
  const target =
    typeof fromState === 'string' && SUPPORTED_LANGS.includes(fromState)
      ? fromState
      : (getPathLang(window.location.pathname) ??
        detectLang());
  if (target !== currentLang) {
    persistLang(target);
    applyLanguage(target);
  } else {
    persistLang(target);
  }
});

applyLanguage(currentLang);

// ---------- Desktop-only notice ----------
// On a narrow or coarse-pointer (touch) device, tapping a Desktop
// Only game shows this notice instead of navigating to a game that
// cannot run there. Mobile-supported games are untouched. The matchMedia
// query matches the project's existing mobile boundary (768px) plus
// coarse pointers (phones/tablets), and is read at click time, so
// nothing is locked in at page load.
const desktopNotice = document.getElementById('desktop-notice');
const desktopNoticeClose = document.getElementById('desktop-notice-close');
const desktopNoticeBackdrop = document.getElementById('desktop-notice-backdrop');
let noticeReturnFocus = null;
let noticeEscapeHandler = null;

function openDesktopNotice(card) {
  if (!desktopNotice) return;
  noticeReturnFocus = card ?? null;
  desktopNotice.hidden = false;
  document.body.style.overflow = 'hidden';
  noticeEscapeHandler = (e) => {
    if (e.key === 'Escape') closeDesktopNotice();
  };
  document.addEventListener('keydown', noticeEscapeHandler);
  desktopNoticeClose?.focus({ preventScroll: true });
}

function closeDesktopNotice() {
  if (!desktopNotice || desktopNotice.hidden) return;
  desktopNotice.hidden = true;
  document.body.style.overflow = '';
  if (noticeEscapeHandler) {
    document.removeEventListener('keydown', noticeEscapeHandler);
    noticeEscapeHandler = null;
  }
  noticeReturnFocus?.focus?.({ preventScroll: true });
  noticeReturnFocus = null;
}

desktopNoticeClose?.addEventListener('click', closeDesktopNotice);
desktopNoticeBackdrop?.addEventListener('click', closeDesktopNotice);

// Last-moment guarantee: whenever a game card is clicked (whole-card
// link; the PLAY NOW label is a visual span inside it, pointer-events:
// none), rewrite its href from the config with the CURRENT language
// before the browser follows it. Capture phase: runs before the
// default navigation. Keyboard activation (Enter on the focused card)
// dispatches the same click event, so it is covered too. Anchor
// (#home/#games/#donate) handling below ignores non-# hrefs.
// Desktop-only guard rides along: on a narrow/touch device the first
// activation of a Desktop Only card shows the notice and never
// navigates; the href rewrite still happens for supported games.
if (grid) {
  const narrowOrTouch = window.matchMedia('(max-width: 768px), (pointer: coarse)');
  grid.addEventListener(
    'click',
    (e) => {
      const card = e.target.closest?.('.game-card');
      if (!card) return;
      const game = GAMES.find((g) => g.id === card.dataset.slug);
      if (!game) return;
      if (!game.mobileSupported && narrowOrTouch.matches) {
        e.preventDefault();
        e.stopPropagation();
        openDesktopNotice(card);
        return;
      }
      // Rebuild from the language active at the moment of the click
      // (URL segment wins, as in detectLang), never the load-time value.
      card.href = buildGameUrl(
        game,
        getPathLang(window.location.pathname) ?? currentLang,
      );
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
