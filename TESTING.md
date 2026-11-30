# Testing report — UNKNOWN, Chapter 01

Date: 2026-11-30
Build under test: production bundle (`npm run build`), served by `vite preview`
Environment: Chromium (Playwright 1.65), Linux container, desktop 1280×800 and
emulated Pixel-class phone 412×839 with touch and DPR 2.

Everything below was executed. `npm test` is the fast suite; `npm run test:e2e`
drives the real UI in a real browser.

```
npm test        →  10 unit tests, 0 failures, plus the configuration validator
npm run test:e2e →  10 Playwright tests passed, 1 skipped (needs PUBLIC_URL), 0 failures (≈5 min)
```

---

## 1. Configuration coverage

`scripts/validate.mjs` walks every supported configuration and proves, per
puzzle, that all required facts are reachable and that the answer is derivable.

| Configuration | Facts reachable | Puzzles solvable | Single role alone |
| --- | --- | --- | --- |
| Solo | 11 | 5/5 | solo route (its own codes, times, order, number) |
| Adam + Mira | 11 | 5/5 | 2 stages solo-capable, 3 need both |
| Adam + Nico | 11 | 5/5 | 2 stages solo-capable, 3 need both |
| Adam + Sam | 11 | 5/5 | 2 stages solo-capable, 3 need both |
| Mira + Nico | 11 | 5/5 | 2 stages solo-capable, 3 need both |
| Mira + Sam | 11 | 5/5 | 2 stages solo-capable, 3 need both |
| Nico + Sam | 11 | 5/5 | 2 stages solo-capable, 3 need both |
| 3 of 4 characters (4 triples) | 11 | 5/5 | every triple still needs sharing |
| Adam + Mira + Nico + Sam | 11 | 5/5 | **no** — 0 shared facts, no puzzle soloable (asserted by unit test) |

The validator also checks that every evidence id is unique, every granted fact is
required by some puzzle, and no evidence node is unreachable.

## 2. End-to-end playthroughs

One test per configuration drives the actual interface: desk drawer keypad,
photo-strip assembly, painting and photograph reverse, clock hands and case,
telephone dial and tape tuner, and the name on the door. Each test then chooses
the fifth chair and asserts the ending screen.

| Player count | Result | Facts | Puzzles solved | Ending | Console errors |
| --- | --- | --- | --- | --- | --- |
| 1 (solo) | pass | 11 | drawer, photo, clock, phone, door | The Fifth Chair | none |
| 2 | pass | 11 | drawer, photo, clock, phone, door | The Guest | none |
| 3 | pass | 11 | drawer, photo, clock, phone, door | The Wrong Number | none |
| 4 | pass | 11 | drawer, photo, clock, phone, door | The Fifth Chair | none |

Wrong-answer handling is covered separately: a bad drawer code leaves the puzzle
unsolved and the panel usable, and a wrong name on the door is refused without
leaving the room. Both paths are recoverable — no softlocks.

## 3. Save and restore

Test: solve a puzzle, wait for the debounced write, reload the tab, choose
"Continue from the drawer", then compare state.

- Save survives reload: puzzle state, fact set and journal length match exactly.
- The journal still lists the previously discovered evidence after restore.
- Storage is IndexedDB with a localStorage fallback; nothing is sent anywhere.

## 4. Offline and PWA

Test: load once online, wait for the service worker to take control, then set the
browser context offline and reload.

- Registration, activation and control all succeed; one versioned cache is created.
- The cache contains `index.html`, the JS bundle, the CSS bundle and all icons.
- After going offline the title screen renders, a chapter starts, props open and
  evidence is collected (`navigator.onLine === false`, evidence count > 0).
- No network requests are made during gameplay.

## 4b. Public HTTPS deployment

`PUBLIC_URL=https://mody2024.github.io/UNKNOWN/ npx playwright test tests/e2e/public-url.spec.mjs`

Result: **pass**. The GitHub Pages link (project site, served from a
subdirectory) installs its service worker, precaches eight files, and replays a
chapter with the browser offline.

Loads the published link over HTTPS, waits for the service worker to control the
page, asserts at least eight precached entries, then switches the browser context
offline, reloads, starts a solo chapter, inspects the bookshelf and confirms
evidence is collected with zero console or page errors. Passed.

## 5. Layout, input and accessibility

- Desktop: hotspots, close-ups, keypad, dials, drag-free photo assembly and
  keyboard navigation (`Tab`, `Enter`, `Esc`).
- Subdirectory hosting: an in-process static server serves `dist/` under
  `/UNKNOWN/`; the worker installs with the correct scope, and the chapter still
  plays offline (`tests/e2e/subpath.spec.mjs`).
- Phone portrait: layout has no horizontal overflow (`scrollWidth === innerWidth`),
  touch targets open close-ups, the dock stays reachable.
- Settings verified interactively: all eight toggles persist (captions, reduced
  motion, high contrast, colour-blind marks, interaction markers, stream mode,
  clean interface, unsettling effects), four audio buses, four text sizes, three
  hint modes.
- Hints: three graduated steps per puzzle; a step is only revealed on request and
  the first two never contain a literal answer (asserted by unit test).

## 6. Bugs found and fixed during this build

| Problem | Cause | Fix |
| --- | --- | --- |
| Service worker never registered in production builds | registration was attached to `window.load`, which had already fired by the time boot finished | register immediately when `readyState === 'complete'`, otherwise on `load` |
| Offline reload showed the boot screen forever | cached responses carried `Vary: Origin`, so `cache.match(req)` missed CORS-mode module requests and the handler fell through to `fetch` | match with `ignoreVary: true` (and `ignoreSearch`) |
| First visit reloaded the page on its own | `controllerchange` fired on first install and triggered a refresh | only reload when a controller already existed (i.e. on updates) |
| Service worker logic changes did not bump the cache version | version hashed only cached files | hash the worker template as well |
| Clock accepted the wrong time | cooperative/solo answers and hints disagreed | answers fixed to 04:15 (co-op) and 09:10 (solo), hints re-worded |
| Minute hand stepped by the wrong amount | dial stepping used hour arithmetic | minute stepping fixed and verified (10:10 → 10:15) |
| Ending screen rendered blank | content was built but never appended to the DOM | append before binding the replay handler |
| Door stayed "unsolved" after the finale | the door puzzle was never marked solved | set at finale start |
| Room canvas did not resize with the window | fixed pixel size | ResizeObserver plus a resize listener |
| Close-ups, captions and windows stacked incorrectly | conflicting z-index values | layering reset (stage < close-up < captions) |
| Keypad CSS was malformed and buttons collapsed | broken block in the stylesheet | rebuilt the keypad grid |
| Empty black band around the room on portrait phones | 16:9 scene inside a tall viewport | stage backdrop that continues the room palette |
| Offline install failed on project pages (`/UNKNOWN/`) | precache list used root-absolute paths (`/assets/...`) that 404 under a subdirectory | precache entries are stored relative and resolved against `self.location` at install time |

## 7. Known limitations

- **Visuals are procedural**, drawn on `<canvas>`. They are deliberate and
  consistent but they are not hand-painted illustrations; the limitation is
  aesthetic, not functional.
- **No automated mobile device farm.** Touch is verified in an emulated Chromium
  phone profile and by responsive design review, not on physical iOS hardware.
- **Audio depends on a user gesture** (browser policy). The first tap on the
  title unlocks WebAudio; before that the game is silent, by design.
- **Only Chapter 01 ships.** Chapters 02–04 appear in the chapter list marked
  "not in this release" and are not clickable.
- **The solo route shares the final name with co-op** (`ELIAS`): it is the fixed
  point of the story. Everything else about the solo route differs — codes,
  clock time, photograph order, telephone number and clue placement.
- Save data is per-browser. Clearing site data erases progress; there is no
  cloud sync by design.
