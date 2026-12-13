// Single, unified configuration for all six Cosmic Games titles.
// Each game is ONE object holding its URL, id, localized title,
// description, genre badge, categories, mobile-support flag,
// screenshot and alt text.
// Cards are rendered from this file alone — there is no second list to
// keep in sync. Order and URLs must stay exactly as shipped.

// Catalogue categories (genre filter). Each game lists the
// categories it really belongs to in its `categories` array, so the
// filter in src/main.js is just `game.categories.includes(id)` —
// adding a game to a category needs no filter code change, and a
// category with no games yet simply shows the empty state.
export const CATEGORIES = [
  'all',
  'arcade',
  'strategy',
  'sports',
  'puzzle',
  'action',
  'adventure',
];

// Languages a game link may carry — validated against the SAME list
// the landing switcher uses (SUPPORTED_LANGS in ./i18n.js). Anything
// else falls back to the default. Kept literal here so this config
// file stays dependency-free.
const GAME_LINK_LANGS = ['en', 'ru'];
const GAME_LINK_DEFAULT_LANG = 'en';

// How the language is passed to a game. Every Cosmic game now uses a
// language path segment (`/en/` or `/ru/`) with no query parameter,
// so every entry builds `.../<game>/<lang>/`.
const GAME_LINK_LANG_MODES = {
  'cosmic-arkanoid': 'path',
  'cosmic-billiards': 'path',
  'cosmic-chess': 'path',
  'cosmic-draughts': 'path',
  'cosmic-tetris': 'path',
  'cosmic-galaxy': 'path',
};

// Single place forming a game URL. For a 'path' game it appends the
// language as a path segment (`/<lang>/`) and drops any `lang` query
// param. The 'query' branch is kept only as a safe fallback and is
// not used by any current game. Both preserve any other query params
// and the hash fragment; searchParams.set()
// guarantees no duplicate `lang` params, and the bare configured URL
// is never mutated, so calling this repeatedly (e.g. on every language
// switch) is idempotent. Only 'en'/'ru' are allowed — anything else
// falls back to 'en'.
export function buildGameUrl(game, lang) {
  const url = new URL(game.url);
  const safeLang = GAME_LINK_LANGS.includes(lang) ? lang : GAME_LINK_DEFAULT_LANG;
  if (GAME_LINK_LANG_MODES[game.id] === 'path') {
    url.searchParams.delete('lang');
    if (!url.pathname.endsWith('/')) url.pathname += '/';
    // Replace a trailing /en/ or /ru/ segment if one is already there
    // (e.g. a manually localized config URL), else append the segment.
    url.pathname = url.pathname.replace(/\/(en|ru)\/$/, `/${safeLang}/`);
    if (!url.pathname.endsWith(`/${safeLang}/`)) {
      url.pathname += `${safeLang}/`;
    }
  } else {
    url.searchParams.set('lang', safeLang);
  }
  return url.href;
}

export const GAMES = [
  {
    id: 'cosmic-arkanoid',
    url: 'https://webpolka.github.io/cosmic-arkanoid/',
    title: { en: 'Cosmic Arkanoid', ru: 'Cosmic Arkanoid' },
    description: {
      en: 'Smash the alien brick wall with your paddle and ball across orbital levels.',
      ru: 'Разбивайте стену инопланетных кирпичей платформой и шаром на орбитальных уровнях.',
    },
    badge: { en: 'ARCADE', ru: 'АРКАНОИД' },
    categories: ['arcade'],
    mobileSupported: false,
    image: 'public/images/games/cosmic-arkanoid.webp',
    alt: {
      en: 'Screenshot of Cosmic Arkanoid gameplay: paddle, ball and a wall of blue bricks',
      ru: 'Скриншот игрового процесса Cosmic Arkanoid: платформа, шар и стена синих кирпичей',
    },
  },
  {
    id: 'cosmic-billiards',
    url: 'https://webpolka.github.io/cosmic-billiards/',
    title: { en: 'Cosmic Billiards', ru: 'Cosmic Billiards' },
    description: {
      en: 'Aim, shoot and sink the numbered balls on a zero-gravity table.',
      ru: 'Целитесь, наносите удары и загоняйте пронумерованные шары в невесомости.',
    },
    badge: { en: 'SPORTS', ru: 'БИЛЬЯРД' },
    categories: ['sports'],
    mobileSupported: false,
    image: 'public/images/games/cosmic-billiards.webp',
    alt: {
      en: 'Screenshot of Cosmic Billiards gameplay: pool table with racked balls and aiming line',
      ru: 'Скриншот игрового процесса Cosmic Billiards: бильярдный стол с выстроенными шарами и линией прицела',
    },
  },
  {
    id: 'cosmic-chess',
    url: 'https://webpolka.github.io/cosmic-chess/',
    title: { en: 'Cosmic Chess', ru: 'Cosmic Chess' },
    description: {
      en: 'Classic chess against the computer under a neon starfield.',
      ru: 'Классические шахматы против компьютера под неоновым звёздным небом.',
    },
    badge: { en: 'STRATEGY', ru: 'СТРАТЕГИЯ' },
    categories: ['strategy'],
    mobileSupported: true,
    image: 'public/images/games/cosmic-chess.webp',
    alt: {
      en: 'Screenshot of Cosmic Chess gameplay: chessboard with glowing pieces at the start of a game',
      ru: 'Скриншот игрового процесса Cosmic Chess: шахматная доска со светящимися фигурами в начале партии',
    },
  },
  {
    id: 'cosmic-draughts',
    url: 'https://webpolka.github.io/cosmic-draughts/',
    title: { en: 'Cosmic Draughts', ru: 'Cosmic Draughts' },
    description: {
      en: 'Russian draughts with captures, kings and a full move history.',
      ru: 'Русские шашки с взятиями, дамками и полной историей ходов.',
    },
    badge: { en: 'STRATEGY', ru: 'СТРАТЕГИЯ' },
    categories: ['strategy'],
    mobileSupported: true,
    image: 'public/images/games/cosmic-draughts.webp',
    alt: {
      en: 'Screenshot of Cosmic Draughts gameplay: checkers board in the starting position',
      ru: 'Скриншот игрового процесса Cosmic Draughts: шашечная доска в начальной позиции',
    },
  },
  {
    id: 'cosmic-tetris',
    url: 'https://webpolka.github.io/cosmic-tetris/',
    title: { en: 'Cosmic Tetris', ru: 'Cosmic Tetris' },
    description: {
      en: 'Stack falling tetrominoes, clear lines and chase the high score.',
      ru: 'Складывайте падающие фигуры, убирайте линии и гонитесь за рекордом.',
    },
    badge: { en: 'PUZZLE', ru: 'ГОЛОВОЛОМКА' },
    categories: ['puzzle'],
    mobileSupported: true,
    image: 'public/images/games/cosmic-tetris.webp',
    alt: {
      en: 'Screenshot of Cosmic Tetris gameplay: falling block above a growing stack',
      ru: 'Скриншот игрового процесса Cosmic Tetris: падающая фигура над растущей стопкой',
    },
  },
  {
    id: 'cosmic-galaxy',
    url: 'https://webpolka.github.io/cosmic-galaxy/',
    title: { en: 'Cosmic Galaxy', ru: 'Cosmic Galaxy' },
    description: {
      en: 'Blast waves of alien ships and defend the galaxy, one level at a time.',
      ru: 'Уничтожайте волны инопланетных кораблей и защищайте галактику уровень за уровнем.',
    },
    badge: { en: 'ARCADE', ru: 'АРКАНОИД' },
    categories: ['arcade'],
    mobileSupported: false,
    image: 'public/images/games/cosmic-galaxy.webp',
    alt: {
      en: 'Screenshot of Cosmic Galaxy gameplay: player ship facing a formation of alien invaders',
      ru: 'Скриншот игрового процесса Cosmic Galaxy: корабль игрока против строя инопланетных захватчиков',
    },
  },
];
