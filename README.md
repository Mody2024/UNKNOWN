# UNKNOWN — Chapter 01: Somebody Is Still Here

A cooperative mystery for **one to four players**, played on separate devices in
the same room (or over a call), with the only channel between players being
their voices.

> *You left something here. Come and collect it.*

**Room 1 — The Forgotten Room.** An abandoned apartment with four chairs, four
cups, a missing photograph, a grandfather clock that runs backwards on purpose,
a telephone that knows your name, and a door that only opens for one word.

- **Playtime:** 35–55 minutes
- **Players:** 1, 2, 3 or 4 — every count has its own balance
- **Platform:** any modern browser, installable as a PWA, fully offline
- **No accounts. No servers. No analytics. No network calls after install.**

---

## Play it

**Live link:** <https://mody2024.github.io/UNKNOWN/>

(During development the same build is also served from
`https://work-1-nkbczysaqexelfkc.prod-runtime.all-hands.dev/`.)

The game is a static site. Open the link and it runs from the browser; install it
from the browser menu ("Install app" / "Add to Home Screen") and it keeps
working with the network switched off.

If the "Install" button is visible on the title screen, use it — it asks the
browser to install the game with its own icon and offline cache.

### How co-op works

Each player runs their own copy of the game. There is **no** multiplayer, no
sync, no server, no pairing and no messaging inside the game. Players look at
different evidence, talk to each other out loud, and combine what they know.

| Character | Sense | Sees |
| --- | --- | --- |
| Adam | observation | symbols, marks, dust, things that do not line up |
| Mira | documents | handwriting, ledgers, letters, the backs of things |
| Nico | mechanisms | hinges, springs, bases, locks, how objects are made |
| Sam | sound | the telephone, the ticking, frequencies, the tape |

At four players **no single character can finish any puzzle alone**: every stage
needs at least two senses, and every required fact is held by at least two
characters. At two and three players the missing senses are covered by a
partner-relayed ("shared") copy of the same fact. Solo mode is a separate route
with its own codes, times, orders and placements — not multiplayer with the
other chairs removed.

### Controls

- **Touch / mouse:** tap a hotspot to inspect, tap actions, tap captions to advance dialogue.
- **Keyboard:** `Tab` / `Shift+Tab` between hotspots and actions, `Enter` / `Space` to activate, `Esc` closes a close-up or a panel.

---

## Development

```bash
npm install
npm run dev        # http://localhost:12000
npm run build      # writes dist/ and generates the versioned service worker
npm run preview    # serves dist/ (this is what the offline tests use)
```

There is no framework and no runtime dependency: the game is vanilla ES modules
plus Vite for bundling. All artwork is drawn procedurally on `<canvas>` and all
audio is synthesised with WebAudio, so the finished build is a handful of files
and needs no external assets.

### Tests

```bash
npm test           # design validation + unit tests (fast, no browser)
npm run test:e2e   # Playwright: playthroughs, save/restore, offline, mobile
npm run test:all   # both, after a production build
```

`npm test` proves every supported player count can reach every required fact
(`scripts/validate.mjs`) and checks puzzle rules, hint graduation, evidence
integrity and save serialisation (`tests/unit`).

`npm run test:e2e` drives the real UI through all five puzzles at 1, 2, 3 and 4
players, rejects wrong answers, reloads mid-chapter, installs the service worker
and then plays offline, and checks the portrait touch layout.

### Deploying

`npm run build` produces a self-contained `dist/`. Upload it to any static host
over HTTPS (Netlify, Cloudflare Pages, S3, GitHub Pages, a folder on your own
server). The build uses relative paths (`base: './'`), so a subdirectory works,
and the service worker is scoped to the folder it is served from.

This repository ships two deployment paths:

1. **Ready-made static branch.** `gh-pages` contains the built site and a
   `.nojekyll` file. In *Settings → Pages*, choose **Deploy from a branch** and
   select `gh-pages` / `/ (root)`.
2. **GitHub Actions.** In *Settings → Pages*, set **Source: GitHub Actions**,
   then run the *Deploy to GitHub Pages* workflow from the Actions tab.

`ci.yml` runs the unit suite and a production build on every push and keeps the
build as an artifact.

---

## Structure

```
index.html              shell + boot screen
src/main.js             app shell, routing, PWA wiring
src/core/store.js       IndexedDB save (localStorage fallback), settings, meta
src/core/audio.js       procedural WebAudio: room tone, clock, phone, tape, music
src/game/art.js         procedural room illustration (canvas)
src/game/art-closeups.js close-up illustrations for every inspectable object
src/game/content.js     characters, puzzles, writing, endings, credits
src/game/evidence.js    the evidence graph: skill, prop, action, granted facts
src/game/logic.js       fact propagation, answer checking, hint ladders
src/game/room.js        hotspot renderer, lighting, animation loop
src/ui/game.js          the game screen: interactions, puzzle UIs, finale
src/ui/panels.js        journal, evidence board, bag, hints, pause
src/ui/settings.js      settings and accessibility
src/ui/screens/*.js     title, setup, chapters, ending, credits
src/styles.css          design system
scripts/validate.mjs    configuration validator
scripts/gen-icons.mjs   PNG icon generator (no image dependencies)
```

## Accessibility

Captions for every audio cue, three-stage hints per puzzle (the first two never
state an answer), text scaling, reduced motion, high contrast, colour-blind safe
markers, adjustable audio buses, keyboard navigation, visible focus rings,
stream-friendly spoiler blurring and a clean-interface mode.

## Save data

Progress lives in IndexedDB on the device, with a localStorage fallback. Closing
the tab, going offline or reloading keeps the chapter, evidence, journal and
settings. Clearing site data erases the save.

## Credits

Design, writing, art and audio are procedural and original to this project.
Engine: vanilla JavaScript with Canvas 2D and WebAudio. Built with Vite.
