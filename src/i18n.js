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
    'games.subtitle': 'Six unique adventures. One cosmic universe.',
    'games.playNow': 'PLAY NOW',
    'games.playLabel': 'Play {title} (opens in a new tab)',
    'games.empty': 'No games available right now. Please try again later.',
    'games.filter.all': 'All Games',
    'games.filter.desktop': 'Desktop Only',
    'games.filter.mobile': 'Mobile Supported',
    'games.filters.label': 'Filter games by device support',
    'badge.mobile': 'Mobile Supported',
    'badge.desktop': 'Desktop Only',
    'donate.title': 'Support the Universe',
    'donate.text':
      'Enjoying Cosmic Games? You can support the project with a voluntary donation. Every contribution helps keep the games growing.',
    'donate.button': 'MAKE A DONATION',
    'donate.comingSoon': 'COMING SOON',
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
    'games.subtitle': 'Шесть уникальных приключений. Одна космическая вселенная.',
    'games.playNow': 'ИГРАТЬ СЕЙЧАС',
    'games.playLabel': 'Играть в {title} (откроется в новой вкладке)',
    'games.empty': 'Сейчас игр нет. Попробуйте позже.',
    'games.filter.all': 'Все игры',
    'games.filter.desktop': 'Только для компьютера',
    'games.filter.mobile': 'Поддерживает мобильные',
    'games.filters.label': 'Фильтр игр по поддержке устройств',
    'badge.mobile': 'Поддерживает мобильные',
    'badge.desktop': 'Только для компьютера',
    'donate.title': 'Поддержи вселенную игр',
    'donate.text':
      'Нравятся Cosmic Games? Ты можешь поддержать развитие проекта добровольным пожертвованием. Любой вклад помогает вселенной игр расти.',
    'donate.button': 'СДЕЛАТЬ ПОЖЕРТВОВАНИЕ',
    'donate.comingSoon': 'СКОРО',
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
