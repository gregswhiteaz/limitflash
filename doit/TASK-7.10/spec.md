# Spec: TASK-7.10 — Keep my deck running when an app update arrives

Status: READY (approved 2026-12-08)
Task: TASK-7.10 · Parent/epic: TASK-7 · Requirements: REQ-053 (053.2) · Dream: limit-flash

## 1. Summary
TASK-2.10 already makes the app never reload by itself. The worker waits until a learner picks Reload, and only
the tab that asked reloads. The app is also one JS bundle with no lazy chunks. So all three ACs hold in the
code today, and the missing piece is proof. This task adds one e2e journey to `e2e/update.spec.ts`. A deck is
mid-way on build N when N+1 is served. A second window reloads into N+1, which deletes N's precache and claims
both windows. The first window finishes its deck on build N and then offers the update on Home. A
single-bundle guard makes AC#3's safety condition fail loudly if code splitting is ever added. The README gets
one sentence.

## 2. Scope
- In scope:
  - One new test in `e2e/update.spec.ts`. It reuses the file's serial mode, ports and `beforeEach` (this answers
    TASK-2.10 judge J-1-01 without a new folder or port).
  - Inside that journey, a guard asserting that build N has exactly one JS asset.
  - A README sentence in the Offline paragraph.
- Not doing:
  - No change to `src/` (service worker, `app-update.ts`, UI), unless Q-1 picks (b).
  - No change to the existing TASK-2.10 test body.
  - No new e2e file, port or `dist-update` folder.
  - No layout-sweep state (no new or changed screen).
  - No handling of a DB schema bump in N+1 while a deck runs on N (Q-2).
  - No update polling (TASK-2.10 A-1 stands).
- Scope budget: files=2, lines=150

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | "Finds N+1" is driven in the test by `registration.update()` from the mid-deck window, as in TASK-2.10 A-6. | yes | This is deterministic in WebKit. In real use the browser's own check (or the second window's launch) finds it. | Wait for the browser's own check (flaky). |
| A-2 | "No reload" is proved by a marker set on `window` before N+1 is served and still present at the end. A reload would clear it. The meta `limitflash-e2e-build` also stays absent. | yes | A full reload resets globals, and hash routing never does. | Count `load` events. |
| A-3 | "Every screen it can still open" means Home plus every `ROUTES` entry (`src/ui/routes.ts:21-29`), opened from Home in the mid-deck window after the deck ends. Each one must show its level-1 heading. | yes | These are all the screens reachable without a navigation. | Only Home. |
| A-4 | The deck is a Basic deck of the default 20 cards (fresh context). "Card 5" means progress `4 / 20` with the 5th card dealt. | yes | This matches `e2e/deck-end.spec.ts:42-66`, whose answer loop is reused. | An Advanced deck. |

## 3. Current system
AC mapping (where each AC already holds):
- AC#1, no self-reload:
  - The worker calls `skipWaiting()` only on `{type:'SKIP_WAITING'}` (`src/pwa/service-worker.js:60-65`).
  - Install never activates on its own (`src/pwa/service-worker.js:33-42`).
  - `controllerchange` reloads only if this window asked (`src/pwa/app-update.ts:69-71`), and only once
    (`src/pwa/app-update.ts:44-48`).
  - Routing is hash-based (`src/ui/App.tsx:11-18`, `src/ui/routes.ts:31`), so moving between screens never
    fetches a document.
  - "Every later card is dealt by N" holds because the one bundle `dist/assets/index-*.js` is already in memory.
- AC#2, notice after the deck:
  - `available` latches true for the life of the page (`src/pwa/app-update.ts:39-43`, TASK-2.10 A-2).
  - The notice renders on Home only (`src/ui/Home.tsx:23-24`, `src/ui/UpdateNotice.tsx:31-41`).
  - After N+1 activates, `registration.waiting` is null. Reload in this window then reloads directly
    (`src/pwa/app-update.ts:76-77`).
- AC#3, another window's Reload:
  - `activate` deletes every `limitflash-precache-*` cache except its own, then calls `clients.claim()`
    (`src/pwa/service-worker.js:44-57`).
  - Fetches then go to N+1's cache with a network fallback (`src/pwa/service-worker.js:72-84`).
  - The mid-deck window needs no more files, for four reasons:
    1. The build has one JS and one CSS asset (`dist/assets/`: `index-*.js`, `index-*.css`).
    2. There is no dynamic `import(`, `lazy(` or runtime `fetch(` in `src/` (grep, non-test files).
    3. There is no `<img>` or CSS `url(` in `src/ui`.
    4. Icons and the manifest are linked from `index.html` only.
  - So deleting N's precache cannot break that window as long as the build stays one bundle. That condition is
    unguarded today, which is the gap.
- Storage in the mid-deck window: if N+1 bumps `DB_VERSION`, N's connection closes on `versionchange`
  (`src/storage/progress-store.ts:185-188`). Reopening at N's lower version then fails, and deck writes are
  logged and dropped (`src/ui/deck-run.ts:42,149,168,231`). The e2e N+1 has the same schema, so it does not
  hit this. See Q-2.

Existing code to reuse:
- `e2e/support/update-builds.ts` → `deployNextBuild`, `restoreBuildN`, `pristineDir`, `UPDATE_PORTS`,
  `updateBrowser`, `readDatabase`, `BUILD_MARKER`.
- `e2e/update.spec.ts:18-52` → `test.use` (service workers and port), serial mode, `beforeEach`, `home`,
  `updateText`, `backHome`, `hasWaiting`, `precaches`.
- `e2e/support/offline.ts` → `waitForServiceWorkerControl`.
- `e2e/support/layout.ts` → `recordRequestOrigins`.
- `e2e/deck-end.spec.ts:36-40,55-65` → the `classOf` plus `tierOf`/`TIER_NAMES` answer loop. Copy `classOf`
  (5 lines) rather than export it from a spec file.
- `src/ui/routes.ts` → `ROUTES` (labels and paths for A-3).

Tests run with `npm test` (vitest) and `npm run e2e` (Playwright). The update journeys run only in the
375×667 projects, on ports 4175/4176 (`playwright.config.ts:59-68`). `e2e/update.spec.ts` is locked by
TASK-2.10 (`doit/TASK-2.10/state.json` `locked_tests`, Q-3).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Keep the worker's activate as it is (delete N's precache, claim) and guard the one-bundle condition in the journey. | Keep N's precache for one generation (Q-1 b). | No asset of N is needed after boot. Retention adds storage and a stale-cache surface for no current benefit. | yes | pending Q-1 |
| D-2 | Add the journey as a second test in `e2e/update.spec.ts`. | A new `e2e/update-deck.spec.ts`. | The file's serial mode and `beforeEach` already isolate the shared `dist-update/<browser>` folder (J-1-01). A new file would run in parallel on the same folder, or need a new port. | yes | pending Q-3 |
| D-3 | Leave a schema bump during a deck out of scope (Q-2). | Handle it here. | AC#3 defines "keeps working" as screens loading. Handling a schema bump means new persisted-data behaviour. | yes | pending Q-2 |

## 5. Design

### Files to create / modify
- `e2e/update.spec.ts` — add one test (SPEC-01..04). The existing test stays byte-for-byte the same.
- `README.md` — one sentence in the Offline paragraph (SPEC-06).

### Components, interfaces and data
The new test is `a deck in progress keeps build N through an update and another window's Reload, then Home
offers the update`. Its steps:
1. Window A opens `/limitflash/`, and build N takes control (`waitForServiceWorkerControl`).
2. Collect from A: `pageerror` events, `requestfailed` events, and responses with status ≥ 400. Then run
   `window.__deckWindow = true`.
3. In A, open the Basic drill and answer 4 cards (`4 / 20`). The 5th card is shown. Record its two
   `data-card` values.
4. Call `deployNextBuild(browser)` and keep `v1`. Run `registration.update()` in A, then poll `hasWaiting(A)`
   until it is true.
5. AC#1:
   - A still shows `4 / 20` and the same two cards.
   - `window.__deckWindow === true`.
   - The meta `limitflash-e2e-build` count is 0.
   - No `Update available` text is shown in A.
6. Window B (`context.newPage()`) opens `/limitflash/`. Home shows `Update available`. Pick Reload.
   - B's meta has `content="n1"`.
   - `precaches(B)` equals `[limitflash-precache-${v1}]`, so N's precache is gone.
   - A's `navigator.serviceWorker.controller` is non-null and `activated`.
7. AC#3, first check:
   - A still has `__deckWindow`, still has no meta, and still shows `4 / 20` with the same cards.
8. A answers cards 5–20.
   - `Deck complete` is shown with `20 / 20`.
   - `readDatabase(A)` has 20 answers.
   - `__deckWindow` is still true and the meta is still absent, so every card was dealt by N.
9. AC#2: A goes Back to Home.
   - The status `Update available` and the button `Reload` are visible.
10. AC#3, every screen: for each `ROUTES` entry, open it from A's Home, expect its level-1 heading, and go
    back.
    - After all of them, the collected `pageerror`, `requestfailed` and ≥ 400 lists are empty.
11. Guard: `readdirSync(join(pristineDir(browser), 'assets'))` has exactly one file ending in `.js`. The
    message names AC#3 and the activate cleanup.
12. All origins seen by A and B equal `[origin]` (DoD#6).

### Rules and algorithms
- A's Reload is never clicked. The journey only proves that A offers it. TASK-2.10 SPEC-04/07 already cover
  that Reload with no waiting worker reloads directly.
- Answer each card with its correct tier, as `e2e/deck-end.spec.ts:55-65` does, so feedback and Continue run
  on every card.

### Error handling and configuration
- Timeouts: `test.setTimeout(90_000)`. Waiting for the notice in B uses 15 s, as in TASK-2.10.
- No production configuration changes.

## 6. Behaviour specification

### SPEC-01: An update found mid-deck never reloads the deck
- Verifies: AC#1
- Behaviour: Given window A on build N at card 5 of a Basic deck (`4 / 20`), When N+1 is served and A's registration finds it (a worker waits), Then A has not reloaded (`window.__deckWindow` is still true, no `limitflash-e2e-build` meta), A still shows `4 / 20` with the same two cards, and every later card up to `Deck complete` / `20 / 20` is dealt without the meta appearing.
- Verification: acceptance `e2e/update.spec.ts::a deck in progress keeps build N through an update and another window's Reload, then Home offers the update` (also unit `src/pwa/app-update.test.ts::a controllerchange the learner did not ask for never reloads the page`)

### SPEC-02: Home offers the update after the deck
- Verifies: AC#2
- Behaviour: Given N+1 was found while A was mid-deck, When A finishes the deck and picks Back to Home, Then Home shows the status `Update available` and a `Reload` button.
- Verification: acceptance `e2e/update.spec.ts::a deck in progress keeps build N through an update and another window's Reload, then Home offers the update`

### SPEC-03: Another window's Reload into N+1 does not break the mid-deck window
- Verifies: AC#3
- Behaviour: Given A mid-deck on N and window B on N with N+1 waiting, When B picks Reload (B shows meta `n1`, the only precache is `limitflash-precache-<v1>`, and A's controller is the activated N+1 worker), Then A is not reloaded, A finishes the deck with 20 stored answers, Home and every `ROUTES` screen open in A with their level-1 heading, and A logs no `pageerror`, no `requestfailed` and no response ≥ 400.
- Verification: acceptance `e2e/update.spec.ts::a deck in progress keeps build N through an update and another window's Reload, then Home offers the update`

### SPEC-04: Build output stays one script bundle
- Verifies: AC#3
- Behaviour: Given build N in `dist-update/<browser>-n`, When the journey lists `assets/`, Then exactly one `.js` file is there. If code splitting is added, this fails, because a deleted N precache could then strand a lazy chunk.
- Verification: acceptance `e2e/update.spec.ts::a deck in progress keeps build N through an update and another window's Reload, then Home offers the update`

### SPEC-05: Gates and no UI change
- Verifies: DoD#1, DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the change, When the gates run, Then the following all pass with zero warnings:
  - lint, typecheck, unit tests with coverage (pure ≥ 90%, overall ≥ 70%), and the full e2e (including the axe and layout sweeps, unchanged);
  - `src/` is unchanged from the base commit, so no screen or control is new or changed and the DoD#4/5/8 sweeps need no new state;
  - SPEC-03 asserts the single origin (DoD#6).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && git diff --exit-code 57f0cb6 -- src e2e/layout-sweep.spec.ts playwright.config.ts`

### SPEC-06: README states the mid-deck guarantee
- Verifies: DoD#7
- Behaviour: Given the README Offline paragraph, When read, Then it says a deck in progress keeps running on its version, even when another window reloads into the new one, and that Home offers the update after the deck. It also says `e2e/update.spec.ts` checks this.
- Verification: command `grep -n "another window" README.md && grep -n "after the deck" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- N+1 found by B's launch rather than by A: A's registration still gets `updatefound`, so the notice is shown.
  This is not separately tested (A-1).
- B's Reload while A shows feedback rather than a card: same code path. The journey reloads B while A shows a
  card. N/A for a separate test.
- Schema bump in N+1 during A's deck: this can occur in real use and is not covered here (Q-2).
- N+2 replacing a waiting N+1: covered by TASK-2.10 SPEC-04b.
- A reloads by itself on `controllerchange`: covered by SPEC-01/03 (marker) and the locked unit test.

## 8. Security considerations
- No service worker or `src/` change (D-1). The SKIP_WAITING message check (`src/pwa/service-worker.js:60-65`)
  and the same-origin fetch filter (`:82`) are unchanged.
- Cache retention (Q-1): the current policy keeps one precache only. Option (b) would keep a stale build's
  files and serve them under the new worker. That is why it is an `ask`.
- No new dependency, origin, secret, logging or randomness. Test-only code reads the local `dist-update`.

## 9. Non-functional
- The new journey takes ≤ 60 s per browser on CI (Basic deck of 20 plus 7 screens). Measured by the
  Playwright duration in the gate log. It runs in the 375×667 projects only, as the existing journey does.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npx playwright test e2e/update.spec.ts --project=chromium-375x667 --project=webkit-375x667`
- New tests (path → SPEC ids):
  - `e2e/update.spec.ts` (new second test) → SPEC-01, SPEC-02, SPEC-03, SPEC-04
- End-to-end scenario for the Judge (manual, as a user):
  1. Serve build N as in TASK-2.10 spec §10 steps 1–2 (port 4180). In window A, start a Basic deck and answer
     4 cards.
  2. Make N+1 (`deployNextBuild` steps). Open window B at the same URL. Home shows "Update available". Click
     Reload, and B reloads into N+1.
  3. In A, the deck is still at 4 / 20, with no reload. Finish all 20 cards, then open Home. "Update
     available" and Reload are shown. Open every Home activity. DevTools shows no console error and no failed
     request.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md. Q-2 follow-up: TASK-7.17.

## 12. Clarifications log
See `doit/TASK-7.10/qa.md`.
