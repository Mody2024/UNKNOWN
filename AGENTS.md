# AGENTS.md

Repository notes for future sessions.

## What this is

`UNKNOWN` — a cooperative mystery PWA. Chapter 01 ("Somebody Is Still Here") is
the whole release. Vanilla ES modules + Vite, no runtime dependencies. All art is
canvas-drawn (`src/game/art*.js`), all audio is WebAudio-synthesised
(`src/core/audio.js`). Nothing is fetched at runtime.

## Commands

- `npm run dev` — dev server on port 12000
- `npm run build` — `dist/` + generated versioned service worker (`vite.config.js` plugin)
- `npm run preview` — serves `dist/` on 12000; e2e tests use this
- `npm test` — validator (`scripts/validate.mjs`) + unit tests (`tests/unit/*.test.mjs`, node:test)
- `npm run test:e2e` — Playwright (`tests/e2e`), needs `npx playwright install chromium`
- `npm run test:all` — both

## Architecture rules worth keeping

- **Facts, not screens, gate puzzles.** A fact is granted by an evidence node
  (`src/game/evidence.js`) and required by a puzzle (`src/game/content.js`).
  `scripts/validate.mjs` must keep passing for every player count.
- **Two answer sets.** `puzzleAnswer(id, mode)` returns different answers for
  `solo` and `coop` (the door name `ELIAS` is the one shared constant).
- **Four players must share.** No puzzle may be soloable by one character in
  4-player mode; a unit test enforces this.
- **Hints never leak early.** Hints 1 and 2 must not contain the answer; hint 3
  may state it as an accessibility fallback. A unit test enforces the first two.
- **Offline is a hard requirement.** The service worker is generated at build
  time and precaches every asset. `ignoreVary: true` is required in
  `cache.match` because the preview/static hosts send `Vary: Origin`, which
  otherwise makes CORS-mode module requests miss the cache and 503 offline.
- **Never reload on first install.** `controllerchange` only refreshes when a
  controller already existed (update path).

## Testing notes

- Playwright specs run against the production build via `webServer` in
  `playwright.config.mjs` (`reuseExistingServer: true`).
- The playthrough helpers in `tests/e2e/helpers.mjs` encode the real UI sequence
  for each puzzle; update them if the interaction flow changes.
- Screenshots during development went to `/tmp/shots/`.

## Known constraints

- Canvas art is procedural; there are no bitmap assets to edit.
- Portrait phones letterbox a 16:9 room; `.stage` has a matching gradient.
