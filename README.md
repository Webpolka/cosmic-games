# Cosmic Games

A static landing page and game catalogue for **Cosmic Games** — a collection of six free browser games: Cosmic Arkanoid, Cosmic Billiards, Cosmic Chess, Cosmic Draughts, Cosmic Tetris, and Cosmic Galaxy.

> There is no build step, no package manager, and no dependencies. Run a local HTTP server at the repository root and open the page; publish the `main` branch with GitHub Pages.

---

## 1. Project Overview

Cosmic Games is a single-page landing/catalogue site. It introduces the collection with an animated cosmic hero, then renders all six game cards dynamically from one configuration file. Each card is a link to the already-deployed game on GitHub Pages; this repository contains only the landing page itself, not the games.

The page provides:

- A fixed header with navigation and an EN/RU language switcher.
- A full-screen hero (canvas starfield, CSS stars/nebulae, and a decorative ringed planet) with headline and animated counters.
- A game library with category filters (All Games, Arcade, Strategy, Sports, Puzzle, Action, Adventure — categories with no games yet stay hidden until their first game); mobile-supported games show a green phone icon on the card (tooltip and screen-reader text included), desktop-only games show no icon, and tapping a Desktop Only game on a narrow/touch device shows a notice instead of navigating. Below the grid, the Support section pairs the donation block with a Contact & Feedback block (currently a visual placeholder).
- A compact donation band (currently a disabled "Coming Soon" button — see [Maintenance](#10-maintenance)).
- A footer with an automatically updated year.

The design is hand-written HTML, CSS, and vanilla JavaScript ES modules. Game cards are built entirely from the single `GAMES` array in `src/games.config.js`; nothing is duplicated in `index.html`.

---

## 2. Features

- **Fully static, zero dependencies** — no framework, bundler, `package.json`, or installed packages anywhere in the project.
- **Dynamic catalogue** — cards are rendered by JavaScript from `GAMES` in `src/games.config.js`, the single source of truth for URL, title, description, badge, screenshot, alt text, and mobile support.
- **Language-aware game links** — every card link is built by `buildGameUrl()` from the current interface language, so a game opened from the Russian UI starts in Russian. Most games receive the language as `?lang=en`/`?lang=ru`; Cosmic Chess uses a language path segment instead (`/cosmic-chess/en/` or `/cosmic-chess/ru/`) and never receives `?lang=`.
- **EN/RU localization** — all visible strings, `document.title`, the meta description, `lang` attribute, aria labels, and card content switch instantly; the choice persists in `localStorage`.
- **Category filtering** — filters are derived from each game's `categories` list in `src/games.config.js`. **All Games** shows the whole catalogue, including Desktop Only titles; a Desktop Only game tapped on a narrow/touch device (≤768px or coarse pointer) shows a notice instead of navigating. Compatibility appears as a badge on every card. There is no name search in the catalogue.
- **Responsive layout** — 4-column grid from 1360px viewport width, 3 columns at 769–1359px (tablets/small laptops), and 2 columns at ≤768px, including ≤380px phones (cards shrink instead of dropping to one column); header height, navigation, and typography adapt at the same breakpoints.
- **Canvas starfield hero** — animated stars in `src/starfield.js`, paused when the tab is hidden or the hero is off-screen; renders a single static frame under `prefers-reduced-motion`.
- **Custom scrolling** — inertial wheel/trackpad scrolling for fine pointers in `src/smooth-scroll.js`, with a shared tween for anchor navigation; touch and keyboard scrolling stay native.
- **Reduced-motion support** — counters, card entrances, starfield animation, hero dimming, and smooth scrolling all respect `prefers-reduced-motion`.
- **Sticky-cover hero** — the opaque games section slides up over the parked hero while a dimming veil fades the star layers.
- **Accessibility basics** — semantic landmarks, skip-free anchor navigation with header offset, `:focus-visible` outlines, `aria-pressed` on toggle buttons, `aria-label`s, lazy-loaded screenshots with localized alt text, and a `<noscript>` notice (the catalogue requires JavaScript).

---

## 3. Project Structure

```text
.
├── index.html                        # Page markup, hero skeleton, filter buttons, donate/footer
├── styles.css                        # Single stylesheet (tokens, layout, cards, responsive, reduced motion)
├── src/
│   ├── main.js                       # Entry module: renders cards, language, filters,
│   │                                 # counters, hero dimming, scroll wiring
│   ├── games.config.js               # GAMES + CATEGORIES + buildGameUrl() — sole source of game data
│   ├── i18n.js                       # TRANSLATIONS (en/ru), t(), getStoredLang(), storeLang()
│   ├── starfield.js                  # Canvas starfield animation for the hero
│   ├── smooth-scroll.js              # Inertial scrolling + anchor tween (SmoothScroll class)
│   └── reduced-motion.js             # Shared prefers-reduced-motion MediaQueryList
└── public/
    └── images/
        └── games/                    # Six WebP screenshots (one per game)
            ├── cosmic-arkanoid.webp
            ├── cosmic-billiards.webp
            ├── cosmic-chess.webp
            ├── cosmic-draughts.webp
            ├── cosmic-tetris.webp
            └── cosmic-galaxy.webp
```

### Key files

| File | Role |
| --- | --- |
| `index.html` | The only HTML page. Contains the header, hero (canvas + decorative layers), empty `#games-grid` mount point, filter/donate/footer markup, and `<script type="module" src="src/main.js">`. |
| `styles.css` | All styling. CSS custom properties in `:root` (`--bg`, `--cyan`, `--violet`, `--grad`, `--header-h`, …). Breakpoints used: `1359px` (4→3 columns), `1024px` (hero planet), `768px` (→2 columns, native scroll), `640px` (header/typography), `380px` (compact cards), `max-height: 700px`, and `prefers-reduced-motion`. |
| `src/main.js` | Application entry point. Imports the other modules, builds and localizes cards, handles filters, language switching, counters, hero-cover dimming, footer year, and anchor scrolling. |
| `src/games.config.js` | Exports `GAMES` (six entries, fixed order/URLs), `CATEGORIES`, and `buildGameUrl(game, lang)`. Deliberately dependency-free. |
| `src/i18n.js` | Exports `SUPPORTED_LANGS`, `DEFAULT_LANG`, `TRANSLATIONS`, `t()`, `getStoredLang()`, `storeLang()` (localStorage key `cosmic-games-lang`). |
| `src/starfield.js` | `initStarfield(canvas)` — the hero canvas animation. |
| `src/smooth-scroll.js` | `SmoothScroll` class — single owner of vertical scrolling on fine pointers. |
| `src/reduced-motion.js` | Shared `reduceMotionQuery` so listeners are not duplicated across modules. |
| `public/images/games/*.webp` | Card screenshots (800×500 slots, `loading="lazy"`, `decoding="async"`). |

There is intentionally **no** duplicated static copy of the games in `index.html`: it would become a second source of truth and drift from `GAMES`.

---

## 4. Technologies

| Area | Implementation |
| --- | --- |
| Markup | Semantic HTML5 in a single `index.html` |
| Styling | Hand-written CSS (`styles.css`), custom properties, `clamp()` fluid type, CSS grid/flexbox |
| Logic | Vanilla JavaScript **ES Modules** (`<script type="module">`, relative `import` paths) |
| Animation | Canvas 2D starfield, `requestAnimationFrame`, `IntersectionObserver`, CSS keyframes/transitions |
| Icons & imagery | Inline SVG (logo, badges, donate), a data-URI SVG favicon, and six local WebP screenshots |
| Fonts | System font stack only (`"Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif`) — no webfonts |
| External calls | None. No CDN scripts, styles, fonts, analytics, or trackers |

**Dependencies:** none. There is no `package.json`, lockfile, `node_modules`, framework, or build tool (no Vite/Webpack/Parcel). The only outbound URLs in the project are the six game links in `src/games.config.js`, each pointing at its own `https://webpolka.github.io/<game>/` deployment.

### Module graph

```text
index.html ──► src/main.js ──► src/games.config.js
                           ──► src/i18n.js
                           ──► src/starfield.js ──► src/reduced-motion.js
                           ──► src/smooth-scroll.js
                           ──► src/reduced-motion.js
```

All imports are relative (`./games.config.js`, etc.), so the site works from any base path — including a GitHub Pages project site under a repository subpath — with no `<base>` tag or path rewriting.

---

## 5. Requirements

- A modern browser with JavaScript and ES Modules enabled (the catalogue is rendered client-side; without JS only a notice is shown).
- An **HTTP server** to serve the files. Opening `index.html` via `file://` is not supported: ES-module imports are blocked by CORS on `file://` URLs in browsers.
- Nothing else: no Node.js, npm, build tooling, environment variables, or network access is required to run or publish the site.

---

## 6. Local Development

Serve the repository root over HTTP. Pick whichever option you already have.

### Option A — VS Code Live Server (the project's usual workflow)

1. Open the repository folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey) if it is not already installed.
3. Right-click `index.html` → **Open with Live Server** (or click *Go Live* in the status bar).
4. The page opens in your browser (typically `http://127.0.0.1:5500/`) and reloads automatically when you save a file.

### Option B — Any static HTTP server

From the repository root, for example:

```bash
# Python 3 (preinstalled on most systems)
python3 -m http.server 8000
```

```bash
# Node.js (if installed), via npx — downloads on first run
npx serve .
```

Then open `http://localhost:8000/` in the browser. Stop the server with `Ctrl+C`.

### Notes

- There is nothing to install and no build command to run — edits to HTML/CSS/JS are served as-is.
- If you open the page and the game grid is empty, you are most likely on `file://`. Serve the folder over HTTP instead (see above).
- The game cards link to the live deployments, so clicking a card leaves the local page and opens the published game.

---

## 7. Configuration

All game data lives in **`src/games.config.js`**. `src/main.js` renders cards exclusively from this file; the HTML contains no game list.

### The `GAMES` entries

Each entry is one object:

| Field | Type | Purpose |
| --- | --- | --- |
| `id` | string | Unique slug (e.g. `cosmic-chess`). Used as the card's `data-slug`; keep it stable. |
| `url` | string | Absolute URL of the deployed game. Must stay exactly as shipped for the six existing titles. |
| `title` | `{ en, ru }` | Card title per language (fallback: English). |
| `description` | `{ en, ru }` | Card description per language. |
| `badge` | `{ en, ru }` | Genre badge shown on the screenshot (decorative, `aria-hidden`). |
| `categories` | string[] | Catalogue categories this game belongs to (`arcade`, `strategy`, `sports`, `puzzle`, `action`, `adventure`). Drives the category filter; labels are localized via `games.category.*` in `i18n.js`. |
| `mobileSupported` | boolean | `true` = "Mobile Supported", `false` = "Desktop Only". Drives the compatibility badge/icon on the card and the desktop-only notice on narrow/touch devices. |
| `image` | string | Path to the screenshot, relative to the repository root (e.g. `public/images/games/cosmic-chess.webp`). |
| `alt` | `{ en, ru }` | Screenshot alt text per language. |

The fields `title`, `description`, `badge`, and `alt` always carry both `en` and `ru`; `main.js` falls back to English for any missing language.

### Adding a game

1. Deploy the game itself and note its absolute URL.
2. Save an 800×500 WebP screenshot to `public/images/games/<id>.webp`.
3. Append one object to `GAMES` in `src/games.config.js` with all fields above, including both languages for every localized field.
4. Reload the page — the card appears under **All Games** and under each category listed in its `categories` array. No HTML or CSS changes are needed.

### Removing a game

1. Delete its object from `GAMES`.
2. Delete its screenshot from `public/images/games/` (optional but recommended).

No other file references individual games, so nothing else needs updating. (New game *titles* may also raise the hero counter `06` in `index.html` — it is a `data-count` attribute, update it together with the catalogue.)

### Game links and languages

`buildGameUrl(game, lang)` (exported from `src/games.config.js`) parses the configured URL with the standard `URL` API and passes the language in the form the game expects:

- For most games it sets the `lang` query parameter with `searchParams.set()` (`?lang=en` / `?lang=ru`).
- For Cosmic Chess (listed in `GAME_LINK_LANG_MODES` as `'path'`) it appends the language as a path segment and removes any `lang` query parameter: `https://webpolka.github.io/cosmic-chess/en/` or `https://webpolka.github.io/cosmic-chess/ru/`. Cosmic Chess no longer supports `?lang=`.
- Existing (other) query parameters and the hash fragment are preserved; no duplicate `lang` parameters can occur.
- Only `en`/`ru` are accepted; anything else falls back to `en`.
- The configured URL is never mutated, so rebuilding on every language switch (and on every card click) is idempotent.

Cards are single `<a>` elements opening in a new tab (`target="_blank"`, `rel="noopener"`). The visible "PLAY NOW" label is a non-interactive `<span>` inside the link, so there is never a nested-interactive-element problem.

### Changing the hero statistics

The counters in `index.html` are driven by `data-count` / `data-pad` attributes and animated once when the hero becomes visible. Update the values there if the catalogue size changes.

---

## 8. Localization

### How it works

- The switcher in the header has two buttons, `EN` and `RU` (`data-lang-btn="en|ru"`).
- State lives in `src/i18n.js`: `SUPPORTED_LANGS = ['en', 'ru']`, `DEFAULT_LANG = 'en'`, storage key `cosmic-games-lang`.
- On load, `getStoredLang()` reads `localStorage` (falling back to English if the value is missing, invalid, or storage is unavailable, e.g. private mode). `storeLang()` persists every manual switch.
- `applyLanguage(lang)` in `src/main.js` then updates, in place and without a reload:
  - `document.documentElement.lang`, `document.title`, and the meta description (`#meta-description`);
  - every `[data-i18n]` element's text and every `[data-i18n-label]` element's `aria-label`;
  - the switcher buttons' active state / `aria-pressed`;
  - all rendered cards via `localizeCard()` — title, description, badge, phone-icon tooltip/screen-reader text, alt text, aria label, **and the outgoing link**, which is rebuilt with `buildGameUrl()` so the game opens in the currently selected language. A capture-phase click handler rewrites the href one last time before navigation as a safety net.
  - the empty-filter message, if shown.

Translation lookup in `t(lang, key)` falls back to English, then to the key itself, so a missing string never renders as blank.

### Adding or editing a UI string

UI strings live in `TRANSLATIONS` in `src/i18n.js`, keyed by purpose (`nav.home`, `hero.lead`, `games.playNow`, …) with both `en` and `ru` dictionaries. The initial English text is also hard-coded in `index.html` so the page reads correctly before/without JavaScript; keep the two in sync when editing a string:

1. Update the text in `index.html` (English) and the `en` entry in `src/i18n.js`.
2. Update (or add) the `ru` entry in `src/i18n.js`.

### Adding a language

Beyond the scope of the current two-language design, but mechanically:

1. Add the code to `SUPPORTED_LANGS` and a full dictionary to `TRANSLATIONS` in `src/i18n.js`.
2. Add a `data-lang-btn` button in `index.html`.
3. Add the language to every localized field of every `GAMES` entry in `src/games.config.js`, and to `GAME_LINK_LANGS` there (it mirrors `SUPPORTED_LANGS` and is validated the same way).

---

## 9. Deployment

### Recommended: GitHub Pages from a branch (no build)

This project is a plain static site: `index.html` at the root, one stylesheet, ES modules under `src/`, and images under `public/`. All paths are relative (`styles.css`, `src/main.js`, `public/images/games/…`), there are no server-side features, and there is nothing to compile, bundle, or transform. GitHub Pages can therefore serve the repository files exactly as they are.

**Recommended settings**

1. Push the project to GitHub in a public repository (GitHub Pages branch publishing requires a public repo on free plans).
2. Open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/` (root)**, then **Save**.
5. Wait for the site to appear at `https://<username>.github.io/<repository>/`.

Every later update is the same as any static site: commit (or merge) to `main` and GitHub Pages republishes automatically within a minute or two. No workflow file is needed.

### Why not GitHub Actions (for now)

An Actions-based publish (e.g. `actions/deploy-pages`) also works and becomes attractive if the project later gains a real build step, environments, or preview deployments. Today it would add a workflow to maintain in exchange for no functional benefit: there is no build output to prepare, no artifacts to assemble, and branch publishing already deploys on every push to `main`. Keep it simple unless a concrete need appears — see [Maintenance](#10-maintenance).

### Does the site need Vite (or any bundler)?

No. A bundler would only be justified by needs this project does not have:

- no `npm` dependencies to install, bundle, or tree-shake;
- no TypeScript, JSX, SCSS, or other syntax that needs transpiling;
- native ES Modules already provide the module graph the browser needs;
- the payload is 14 small files (about 72 KB of HTML/CSS/JS in total, excluding the screenshots) — there is nothing meaningful for a bundler to optimize.

Adding Vite now would mean a `package.json`, a build/dev-server setup, and re-checking every relative path for a base-path prefix — complexity bought for zero user-visible gain. Revisit only if dependencies, preprocessing, or asset pipelines are actually introduced.

### GitHub Pages specifics for this repository

- **Root folder is correct.** Publish from `/ (root)`: `index.html` is at the repository root. Do **not** select `/docs` — there is no `docs/` folder.
- **Project-site subpath is safe.** Whether the site is served from a user site (`<user>.github.io/`) or a project site (`<user>.github.io/<repo>/`), all internal references are relative, so no `<base>` or path edits are required. Game links are absolute URLs to the games' own deployments and are unaffected.
- **PATH note:** this folder is not itself a git repository yet. Before publishing, initialize Git (or push the folder into an existing repository) and commit all files, including `public/images/games/*.webp`.

---

## 10. Maintenance

- **Single source of truth for games:** edit only `GAMES` in `src/games.config.js` (plus screenshots). Never copy game data into HTML — it will drift.
- **Keep the six shipped URLs unchanged** unless a game's deployment actually moves; update `url` in the config only.
- **Keep `en`/`ru` in sync:** whenever a UI string changes, update `index.html`, the `en` dictionary, and the `ru` dictionary in `src/i18n.js`. Localized game fields need both languages; English is the fallback.
- **Screenshots:** keep them as WebP at 800×500 under `public/images/games/`, named after the game `id`. The card markup fixes the slot at 800×500 with `object-fit: cover`.
- **Donation button:** the donate section currently renders a disabled button with a "COMING SOON" badge. When a real donation URL exists, replace the disabled `<button>` in `index.html` with the commented-out anchor pattern documented there (`target="_blank" rel="noopener noreferrer"`, `data-i18n="donate.button"`). No other changes are needed.
- **Hero counters:** `data-count` values in `index.html` should match reality (currently `06` games, `01` universe, `0` downloads). Update them when the catalogue size changes.
- **Styling conventions:** breakpoints in `styles.css` are inclusive `max-width` values (1359px, 1024px, 768px, 640px, 380px); the desktop-only notice boundary in `main.js` follows the same convention at 768px plus coarse pointers. Reuse the `:root` custom properties instead of new hard-coded colors.
- **Scroll/sticky fragility:** the hero-cover effect relies on `position: sticky`, which breaks if an ancestor (other than `body` itself) gains `overflow: hidden`, a transform, or a filter. The detailed notes are in `styles.css` (`.hero-stage`, `.hero`) and `src/main.js` (hero dimming) — read them before touching layout or `overflow-x`.
- **Before publishing:** run the page from an HTTP server (Live Server or `python3 -m http.server`) and check both languages, all category filters, and each card link. `file://` will look broken (empty grid) because module CORS blocks it — that is expected, not a bug.
- **When to reconsider tooling:** introduce a bundler/Actions only when a concrete need appears — e.g. adding npm dependencies, TypeScript/SCSS preprocessing, asset optimization at scale, or multi-environment previews. Until then, branch-based GitHub Pages publishing is the simplest correct option for this codebase.

---

*Cosmic Games landing — hand-written HTML/CSS/JS, no build step, published with GitHub Pages.*
