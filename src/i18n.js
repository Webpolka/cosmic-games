// Cosmic Games portal — UI translations.
// To add a language: add its dictionary here and any per-game strings in
// src/main.js. The switcher and applyLanguage() pick it up automatically.

export const SUPPORTED_LANGS = ['en', 'ru'];
export const DEFAULT_LANG = 'en';
export const LANG_STORAGE_KEY = 'cosmic-games-lang';

export const TRANSLATIONS = {
  en: {
    'meta.title': 'Cosmic Games — Your Universe of Games',
    'meta.description':
      'Cosmic Games is a collection of six free browser games: Arkanoid, Billiards, Chess, Draughts, Tetris and Galaxy. Pick your adventure and play instantly.',
    'logo.label': 'Cosmic Games — back to top',
    'nav.home': 'HOME',
    'nav.games': 'GAMES',
    'nav.donate': 'DONATE',
    'lang.label': 'Language',
    'hero.eyebrow': 'COSMIC GAMES · GAME COLLECTION',
    'hero.title1': 'YOUR UNIVERSE',
    'hero.titleOf': 'OF',
    'hero.title2': 'GAMES',
    'hero.lead':
      'Discover, play and explore a collection of exciting games. Choose your adventure and jump right into the action.',
    'hero.explore': 'EXPLORE GAMES',
    'hero.stat1': 'games to explore',
    'hero.stat2': 'cosmic universe',
    'hero.stat3': 'downloads — play in browser',
    'games.eyebrow': 'GAME LIBRARY',
    'games.title': 'CHOOSE YOUR GAME',
    'games.search.placeholder': 'Start typing a game name...',
    'games.search.clear': 'Clear search',
    'games.noResults': 'No games found',
    'games.playNow': 'PLAY NOW',
    'games.playLabel': 'Play {title} (opens in a new tab)',
    'games.empty': 'No games in this category yet. Please check back later.',
    'games.filter.all': 'All Games',
    'games.filter.arcade': 'Arcade',
    'games.filter.strategy': 'Strategy',
    'games.filter.sports': 'Sports',
    'games.filter.puzzle': 'Puzzle',
    'games.filter.action': 'Action',
    'games.filter.adventure': 'Adventure',
    'games.category.arcade': 'Arcade',
    'games.category.strategy': 'Strategy',
    'games.category.sports': 'Sports',
    'games.category.puzzle': 'Puzzle',
    'games.category.action': 'Action',
    'games.category.adventure': 'Adventure',
    'games.filters.label': 'Filter games by category',
    'games.desktopOnly.title': 'Desktop Only',
    'games.desktopOnly.message':
      'This game is currently available on desktop devices only. Please visit us from a desktop browser to play.',
    'games.desktopOnly.close': 'Got it',
    'badge.mobile': 'Mobile Supported',
    'donate.title': 'Support the Universe',
    'donate.project': 'Support the Project',
    'donate.text':
      'Enjoying Cosmic Games? You can support the project with a voluntary donation. Every contribution helps keep the games growing.',
    'donate.button': 'MAKE A DONATION',
    'donate.comingSoon': 'COMING SOON',
    'contact.title': 'Contact & Feedback',
    'contact.text':
      "Have a question, spotted a bug, or have an idea for a new game? Send us an email — we'd love to hear from you.",
    'contact.button': 'Send us an Email',
    'footer.collection': 'Game collection',
    'footer.rights': '. All rights reserved.',
  },
  ru: {
    'meta.title': 'Cosmic Games — вселенная ваших игр',
    'meta.description':
      'Cosmic Games — коллекция из шести бесплатных браузерных игр: арканоид, бильярд, шахматы, шашки, тетрис и галактика. Выберите приключение и играйте сразу.',
    'logo.label': 'Cosmic Games — наверх',
    'nav.home': 'ГЛАВНАЯ',
    'nav.games': 'ИГРЫ',
    'nav.donate': 'ДОНАТ',
    'lang.label': 'Язык',
    'hero.eyebrow': 'COSMIC GAMES · КОЛЛЕКЦИЯ ИГР',
    'hero.title1': 'ВСЕЛЕННАЯ',
    'hero.titleOf': 'ТВОИХ',
    'hero.title2': 'ИГР',
    'hero.lead':
      'Открывайте, играйте и исследуйте коллекцию увлекательных игр. Выберите своё приключение и сразу окунитесь в действие.',
    'hero.explore': 'ВЫБРАТЬ ИГРУ',
    'hero.stat1': 'игр к изучению',
    'hero.stat2': 'космическая вселенная',
    'hero.stat3': 'загрузок — играйте в браузере',
    'games.eyebrow': 'БИБЛИОТЕКА ИГР',
    'games.title': 'ВЫБЕРИТЕ ИГРУ',
    'games.search.placeholder': 'Начните вводить название игры...',
    'games.search.clear': 'Очистить поиск',
    'games.noResults': 'Игры не найдены',
    'games.playNow': 'ИГРАТЬ СЕЙЧАС',
    'games.playLabel': 'Играть в {title} (откроется в новой вкладке)',
    'games.empty': 'В этой категории пока нет игр. Загляните позже.',
    'games.filter.all': 'Все игры',
    'games.filter.arcade': 'Аркады',
    'games.filter.strategy': 'Стратегии',
    'games.filter.sports': 'Спорт',
    'games.filter.puzzle': 'Головоломки',
    'games.filter.action': 'Экшен',
    'games.filter.adventure': 'Приключения',
    'games.category.arcade': 'Аркада',
    'games.category.strategy': 'Стратегия',
    'games.category.sports': 'Спорт',
    'games.category.puzzle': 'Головоломка',
    'games.category.action': 'Экшен',
    'games.category.adventure': 'Приключение',
    'games.filters.label': 'Фильтр игр по категории',
    'games.desktopOnly.title': 'Только для компьютера',
    'games.desktopOnly.message':
      'Эта игра сейчас доступна только на компьютерах. Откройте сайт в браузере на компьютере, чтобы поиграть.',
    'games.desktopOnly.close': 'Понятно',
    'badge.mobile': 'Поддерживает мобильные',
    'donate.title': 'Поддержи вселенную игр',
    'donate.project': 'Поддержка проекта',
    'donate.text':
      'Нравятся Cosmic Games? Ты можешь поддержать развитие проекта добровольным пожертвованием. Любой вклад помогает вселенной игр расти.',
    'donate.button': 'СДЕЛАТЬ ПОЖЕРТВОВАНИЕ',
    'donate.comingSoon': 'СКОРО',
    'contact.title': 'Написать нам',
    'contact.text':
      'Есть вопрос, заметили ошибку или хотите предложить идею для новой игры? Напишите нам на электронную почту!',
    'contact.button': 'Написать письмо',
    'footer.collection': 'Коллекция игр',
    'footer.rights': '. Все права защищены.',
  },
};

export function t(lang, key) {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS[DEFAULT_LANG][key] ?? key;
}

export function getStoredLang() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return SUPPORTED_LANGS.includes(saved) ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

export function storeLang(lang) {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* storage unavailable (e.g. private mode) — language still applies for the visit */
  }
}

// ---------- Shared Cosmic language routing (same rules as Cosmic Chess) ----------
//
// One scheme for both projects: language is the /en/ or /ru/ path segment.
// Priority: URL segment > stored choice > supported browser language > EN.
// The stored choice lives under one shared key on the common
// webpolka.github.io origin, with a migration from the legacy keys.
// The query string never selects a language and is never generated.

export const LANG_STORAGE_KEY_SHARED = 'cosmic-universe-lang';
const LEGACY_LANG_STORAGE_KEYS = ['cosmic-games-lang', 'cosmic-chess.lang'];

function readSharedStoredLang() {
  try {
    const shared = window.localStorage.getItem(LANG_STORAGE_KEY_SHARED);
    if (SUPPORTED_LANGS.includes(shared)) return shared;
    for (const key of LEGACY_LANG_STORAGE_KEYS) {
      const legacy = window.localStorage.getItem(key);
      if (SUPPORTED_LANGS.includes(legacy)) return legacy;
    }
  } catch {
    /* storage may be unavailable (private mode) */
  }
  return null;
}

function readBrowserLang() {
  try {
    const list =
      navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language];
    for (const value of list) {
      const prefix = String(value ?? '').toLowerCase().split('-')[0];
      if (SUPPORTED_LANGS.includes(prefix)) return prefix;
    }
  } catch {
    /* navigator may be unavailable */
  }
  return null;
}

export function getPathLang(pathname) {
  try {
    const segments = String(pathname ?? '').split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    return last === 'en' || last === 'ru' ? last : null;
  } catch {
    return null;
  }
}

/** Persist under the shared key and drop the legacy keys. */
export function persistLang(lang) {
  const safe = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY_SHARED, safe);
    // The old per-project key stays migration-compatible: it is only the
    // fallback source above, never written, and removed once migrated.
    for (const key of LEGACY_LANG_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    /* storage unavailable (e.g. private mode) */
  }
  return safe;
}

/**
 * Detect the language in the shared priority order and persist a
 * URL-segment or migrated value under the shared key, so later
 * segment-less visits keep that choice.
 */
export function detectLang() {
  const fromPath = getPathLang(
    typeof window !== 'undefined' ? window.location.pathname : '',
  );
  if (fromPath) {
    persistLang(fromPath);
    return fromPath;
  }
  const stored = readSharedStoredLang();
  if (stored) {
    persistLang(stored);
    return stored;
  }
  return readBrowserLang() ?? DEFAULT_LANG;
}

/** Current pathname with its language segment set to `lang`. */
export function pathForLang(lang, pathname) {
  const safe = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_LANG;
  const segments = String(pathname ?? '').split('/').filter(Boolean);
  const last = segments[segments.length - 1];
  if (last === 'en' || last === 'ru') segments.pop();
  segments.push(safe);
  return `/${segments.join('/')}/`;
}
