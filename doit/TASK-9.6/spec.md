# Spec: TASK-9.6 — Use a deck, a lesson, the chart and Progress with no network

Status: READY (approved 2026-12-07)
Task: TASK-9.6 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-045.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
One new Playwright journey proves REQ-045.3 under the Pages path in Chromium and WebKit. After an online first
visit leaves the service worker in control, the browser context goes offline and one page plays a full 20-card
Basic deck and a full 20-card Advanced deck, finishes lesson 1 with its tick, shows the BTN raise grid and the
Tiers grid, and opens Progress with both decks counted. No request fails and every response comes from the
worker. The prototype (§3) showed every screen already works offline, so no app or service-worker change is
needed.

## 2. Scope
- In scope:
  - New `e2e/offline-journey.spec.ts`: one test, one offline page (SPEC-01–SPEC-06).
  - `README.md`: one sentence in the "Offline" paragraph (`README.md:432-439`).
- Not doing:
  - No change to `src/**`, `tools/**` or the service worker. The prototype found no screen that fails offline (§3).
    If the builder's run finds one, that is a sendback to the spec, not a silent fix.
  - No edit to the locked `e2e/offline.spec.ts` or `e2e/offline-launch.slow.spec.ts` [TASK-2.4] (D-1).
  - No layout-sweep or axe change: no new or changed screen, state or control (DoD#5, #6, #9 hold by no-change).
  - No new e2e beyond this one journey, no slow-group spec, no CI or workflow change. It runs in the existing
    `e2e` job (`.github/workflows/ci.yml:47-64`).
  - No Focus drill or Settings offline check: neither screen is shipped (`src/ui/routes.ts:19-25`). The locked
    `e2e/offline.spec.ts:61-72` already opens every shipped Home entry offline.
  - No offline check of `/limitflash` without the trailing slash (TASK-2.4 A-5).
- Scope budget: files=2, lines=170   (offline-journey.spec.ts ~150, README ~3)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Both decks are answered with the chart answer, so each deck is exactly 20 cards with no retries. Basic reads the two `data-card` codes and answers `TIER_NAMES[tierOf(class)]`; Advanced answers the chart answer of the deck rebuilt with `buildAdvancedDeck` at a fixed clock. | yes | AC#1/#2 say "20-card deck"; a Wrong answer adds a retry card (TASK-7.5). Same pattern as `e2e/deck-retry.spec.ts:40-44` and `e2e/deck-summary.spec.ts:54-73`. Gives exact Progress figures for AC#5. | Answer any button and loop until the summary (up to 40 cards, inexact Progress figures). |
| A-2 | The two decks use different fixed clocks (`Date.UTC(2026,0,1)` Basic, `Date.UTC(2026,0,2)` Advanced) via `page.clock.setFixedTime`. | yes | The deck id is `deck-<now>-<seed>` and the seed comes from the clock (`src/ui/deck-run.ts:89-92`), so one fixed time would give both decks the same id. | Use the real clock and read the deck from the DOM only (Advanced spot is not in a data attribute). |
| A-3 | Order in the journey: Basic deck, Advanced deck, lesson 1, Chart, Progress. | yes | Basic schedule keys never enter the Advanced pool (`src/core/deck/deck.ts:119-131`), and lesson records are not counted (`src/core/record/counted-answers.ts:9-11`), so the Advanced deck stays reproducible and Progress figures stay exact. | Any order; Progress must come after a finished deck (AC#5). |
| A-4 | Lesson 1 cards are answered with the shown hand's tier (Correct). | yes | AC#3 only needs each card graded; Correct keeps the "Correct" status check identical to Basic. Standing rule: answer the shown tier. | Answer Premium every time as `e2e/lesson-tick.spec.ts:58-62`. |

## 3. Current system
- Service worker (TASK-2.4): `src/pwa/service-worker.js:28-70` precaches every built file and answers every
  same-origin GET cache-first; navigations get the cached `index.html`. Chart data is inlined in the JS bundle, so
  there are no data fetches. The app's routes are hash routes (`src/ui/routes.ts:19-25,27-33`) and storage is
  IndexedDB, so no screen makes a network request after launch.
- Offline e2e helpers: `e2e/support/offline.ts` — `APP_URL` (`:3`), `waitForServiceWorkerControl` (`:12-33`),
  `recordNetwork` (`:52-63`, logs every URL, responses not from the worker, failed requests), `relaunchOffline`
  (`:66-69`). Workers are blocked by default (`playwright.config.ts:42-44`); a spec opts in with
  `test.use({ serviceWorkers: 'allow' })` (`e2e/offline.spec.ts:26-27`).
- Playwright: non-sweep specs run only in `chromium-375x667` and `webkit-375x667` (`playwright.config.ts:4,23-35`).
  The webServer builds and serves `vite preview` at `http://localhost:4173/limitflash/` (`:45-56`), the Pages path
  (`vite.config.ts:28-29`). No contradiction with any AC.
- Locked e2e offline files [TASK-2.4, `doit/TASK-2.4/state.json` `locked_tests`]: `e2e/offline.spec.ts` (online
  visit, cache list, offline Home + every entry + one Basic card) and `e2e/offline-launch.slow.spec.ts`.
- DOM hooks: hole cards `ul[aria-label="Hole cards"] [data-card]` (`src/ui/BasicDrill.tsx:201`,
  `src/ui/cards/PlayingCard.tsx:89`); deck count `.deck-progress`; grade `role="status"`; Advanced answers group
  "Your action" (`src/ui/AdvancedDrill.tsx:71`); summary h1 "Deck complete" (`src/ui/deck-view.tsx:36-37`); "Back to
  Home" on every route (`src/ui/App.tsx:33`); Chart `Seat`/`Situation` selects and "Tiers" toggle
  (`src/ui/Chart.tsx:50-96`); spot grid cells `td[data-hand][data-action]`, caption `spotText`
  (`src/ui/ChartGrid.tsx:105-117`); tier grid `table.chart-grid-tiers`, caption "Tiers", cells `td[data-tier]`
  (`src/ui/TierGrid.tsx:21-33`); Progress `tr[data-category]`, `[data-part="cards-answered"]`,
  `[data-part="decks-finished"]`, `svg[data-part="deck-chart"] circle` (`src/ui/Progress.tsx:49,84-87`,
  `src/ui/DeckChart.tsx:33-58`). Lesson flow as `e2e/lesson-tick.spec.ts:49-68`.
- Mastery: categories `basic` and `advanced` over the last 50 counted cards, a percentage from 10 cards
  (`src/core/mastery/mastery.ts:8-10,38-40`). Lesson and retry records are not counted.
- Prototype (scratch copy of HEAD cd527df, deleted afterwards): the full journey below passed in both browsers,
  `--repeat-each=3`, 6/6 green. Per browser the test body took ~2.5–3.3 s (offline launch ~0.4–0.8 s, Basic deck
  ~0.8 s, Advanced deck ~0.5–0.8 s, lesson ~0.3 s, Chart ~0.1 s, Progress ~0.1 s); 3–4 requests offline, all from
  the worker, none failed. Mutant: with `serviceWorkers: 'block'` the test fails (never gets worker control).
  Estimate in CI's container: under 15 s per browser, well inside the 60 s budget, so no split (D-2).
- Existing code to reuse:
  - `e2e/support/offline.ts` → `APP_URL`, `waitForServiceWorkerControl`, `recordNetwork`, `relaunchOffline`.
  - `e2e/deck-retry.spec.ts:40-44` → `classOf` (copy; that file is locked).
  - `src/core/tier/tier.ts` → `tierOf`, `TIER_NAMES`; `src/core/deck/deck.ts:119` → `buildAdvancedDeck`;
    `src/core/random/random.ts` → `clockSeed`; `src/core/answer/answer.ts:45` → `chartAnswer`, `ANSWER_NAMES`;
    `src/core/chart/full-ring.ts` → `readCell`; `src/core/chart/hand-class.ts` → `HAND_CLASSES`;
    `src/core/cards/cards.ts:33` → `formatCard`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | A new file `e2e/offline-journey.spec.ts` with one test, rather than extending `e2e/offline.spec.ts`. | Extend the locked TASK-2.4 test, or append a second `test` to its file. | Both alternatives need an unlock of a TASK-2.4 locked file; the new file leaves it byte-identical. It is still one journey (Lean CI), and a failure points at REQ-045.3 rather than REQ-045.1/.2. The duplicated online visit costs < 1 s. | no | n/a |
| D-2 | Both full decks run in Chromium and WebKit on every push; no slow-group or Chromium-only split. | Full decks only in Chromium; move the journey to `*.slow.spec.ts`. | Measured ~3 s per browser (§3), far below the 60 s threshold. DoD#1 asks for both browsers in CI. | no | n/a |
| D-3 | The journey asserts exact Progress figures for the two offline decks: Basic and Advanced overall each `100.0% (0 Acceptable)` / `20 cards`, cards answered `40`, decks finished `2`, two deck-chart points. | Only assert "not empty". | Exact values prove the offline answers were stored and read back (AC#5). A-1/A-3 make them deterministic. | no | n/a |

## 5. Design

### Files to create / modify
- `e2e/offline-journey.spec.ts` — new; the REQ-045.3 journey (SPEC-01–SPEC-06).
- `playwright.config.ts` — not changed (orchestrator decision, see qa.md: avoids triggering the Tooling workflow).
- `README.md` — "Offline" paragraph: `npm run e2e` plays a Basic deck, an Advanced deck, lesson 1, the Chart and
  Progress with the network off.

### Components, interfaces and data
- One `test('with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work', …)`
  under `test.use({ serviceWorkers: 'allow' })` and `test.setTimeout(60_000)`. Steps, in order, on one page:
  1. Online: `page.goto(APP_URL)`, Home h1 visible, `waitForServiceWorkerControl(page)`, `page.close()`.
  2. `offline = await relaunchOffline(context)`; `network = recordNetwork(offline)`;
     `offline.clock.setFixedTime(BASIC_MS)`; `offline.goto(APP_URL)`; Home h1 visible; `navigator.onLine` false.
  3. SPEC-01, then `setFixedTime(ADVANCED_MS)` and SPEC-02, SPEC-03, SPEC-04, SPEC-05, then the SPEC-06 network
     assertions. Screens are reached through Home links and "Back to Home".
- Every answer and Continue uses `press('Enter')`. Local `classOf` helper as `e2e/deck-retry.spec.ts:40-44`.

### Rules and algorithms
- Basic card: class from the two `data-card` codes (`['Ah','Kh']` → `AKs`, `['7c','7d']` → `77`); answer
  `TIER_NAMES[tierOf(class)]`.
- Advanced card i: `deck = buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked: [1], now: ADVANCED_MS,
  seed: clockSeed(ADVANCED_MS) })`; shown codes equal `deck[i].cards.map(formatCard)`; answer
  `ANSWER_NAMES[chartAnswer(spot, readCell(seat, situation, hand)).answer]`.

### Error handling and configuration
- None in app code. Test timeout 60 s (D-2).

## 6. Behaviour specification

### SPEC-01: Full Basic deck offline
- Verifies: AC#1, DoD#1, DoD#2
- Behaviour: Given the offline page on Home with the clock fixed at `Date.UTC(2026,0,1)`, When the learner opens
  "Basic drill" and, for each of 20 cards, sees `.deck-progress` `i / 20` and two hole cards, presses Enter on the
  shown hand's tier and then Continue, Then each card's status reads `Correct` and h1 "Deck complete" shows after
  the 20th card.
- Verification: acceptance `e2e/offline-journey.spec.ts::with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work`

### SPEC-02: Full Advanced deck offline
- Verifies: AC#2, DoD#1, DoD#2
- Behaviour: Given "Back to Home" from the Basic summary and the clock fixed at `Date.UTC(2026,0,2)`, When the
  learner opens "Advanced drill" and, for each of 20 cards, sees `.deck-progress` `i / 20` and hole cards equal to
  `deck[i].cards.map(formatCard)`, presses Enter on the chart answer in "Your action" and then Continue, Then each
  card's first status reads `Correct` and h1 "Deck complete" shows after the 20th card.
- Verification: acceptance `e2e/offline-journey.spec.ts::with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work`

### SPEC-03: Lesson 1 and its tick offline
- Verifies: AC#3, DoD#1, DoD#2
- Behaviour: Given Home, When the learner opens Learn, "1 Hand tiers", presses Next until it is gone, "Start
  practice", and for cards 1..5 sees `n / 5`, presses Enter on the shown hand's tier and then Continue, Then each
  status reads `Correct`, h1 "Learn" shows, and the lesson 1 list item shows `Completed`.
- Verification: acceptance `e2e/offline-journey.spec.ts::with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work`

### SPEC-04: Chart BTN raise and Tiers offline
- Verifies: AC#4, DoD#1, DoD#2
- Behaviour: Given Home, When the learner opens Chart, selects Seat `BTN` and Situation `raise`, Then the grid caption
  is `BTN (Late) raise` and the `data-hand → data-action` map of its 169 body cells equals
  `chartAnswer({seat:'BTN',situation:'raise'}, readCell('BTN','raise',h)).answer` for every `h` in `HAND_CLASSES`;
  When the learner presses Enter on "Tiers", Then the caption is `Tiers` and the `data-hand → data-tier` map of the
  169 body cells of `table.chart-grid-tiers` equals `tierOf(h)` for every hand.
- Verification: acceptance `e2e/offline-journey.spec.ts::with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work`

### SPEC-05: Progress counts the offline decks
- Verifies: AC#5, DoD#1, DoD#2
- Behaviour: Given the two finished offline decks and lesson 1, When the learner opens Progress, Then
  `tr[data-category="basic"] td` reads `['100.0% (0 Acceptable)', '20 cards']`,
  `tr[data-category="advanced"] td` reads `['100.0% (0 Acceptable)', '20 cards']`, cards answered is `40`, decks
  finished is `2`, and `svg[data-part="deck-chart"] circle` has count 2.
- Verification: acceptance `e2e/offline-journey.spec.ts::with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work`

### SPEC-06: No request fails and none leaves the worker or the origin
- Verifies: AC#1, AC#2, AC#5, DoD#1, DoD#7
- Behaviour: Given the network log of the offline page over SPEC-01–SPEC-05, Then `network.failed` is `[]`,
  `network.notFromWorker` is `[]`, at least one request was made, and every URL starts with
  `http://localhost:4173/limitflash/`.
- Verification: acceptance `e2e/offline-journey.spec.ts::with the network off after a first visit, a Basic deck, an Advanced deck, lesson 1, the Chart and Progress all work`

### SPEC-07: Quality gates, no screen change, docs
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#8, DoD#9
- Behaviour: Given the change, When the suite, lint and typecheck run, Then all pass with zero warnings and the
  coverage thresholds hold (`vite.config.ts:41-44`); `git diff --exit-code cd527df -- src tools e2e/layout-sweep.spec.ts`
  is empty, so no screen, state or control changes and the existing axe and layout sweep still cover every screen;
  README's "Offline" paragraph names the new offline check.
- Verification: command `npm test && npm run lint && npm run typecheck && git diff --exit-code cd527df -- src tools e2e/layout-sweep.spec.ts`

## 7. Edge cases
- A Wrong answer adds a retry and makes the deck 21+ cards: avoided by A-1; retry behaviour is TASK-7.5's.
- Level 2 unlock notice after a 100% Advanced deck may add a second status: SPEC-02 reads the first status.
- Same deck id for two decks under one fixed clock: avoided by A-2.
- Worker not in control after the first visit: the online step waits for control; without it the test fails.
- Empty/boundary, concurrency, permissions, invalid input: N/A — no new input or app code.

## 8. Security considerations
- No app, service-worker or dependency change; the test adds no request. SPEC-06 asserts that no URL leaves
  `http://localhost:4173/limitflash/` (REQ-049.1). No security review trigger.

## 9. Non-functional
- Journey run time: measured ~3 s per browser locally; budget < 60 s per browser in CI (`test.setTimeout(60_000)`).
- No change to the `e2e` job's matrix: +2 tests (one per browser).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run e2e -- e2e/offline-journey.spec.ts` (Chromium and WebKit at 375×667, Pages path)
- New tests: `e2e/offline-journey.spec.ts` → SPEC-01–SPEC-06.
- Re-pins: none. Locked files stay byte-identical: `e2e/offline.spec.ts`, `e2e/offline-launch.slow.spec.ts`
  [TASK-2.4], `e2e/layout-sweep.spec.ts` [TASK-2.1…8.4], `e2e/lesson-tick.spec.ts` [TASK-3.3],
  `e2e/deck-retry.spec.ts` [TASK-7.5], `e2e/deck-summary.spec.ts` [TASK-7.4]. No assertion is dropped.
- Builder mutant check (not committed): with `serviceWorkers: 'block'` in the new spec, the test fails.
- End-to-end scenario for the Judge: `npm run build && npm run preview`, open
  `http://localhost:4173/limitflash/`, wait for the worker (DevTools > Application), switch to Offline, reload;
  play a Basic deck and an Advanced deck to "Deck complete", finish lesson 1 (tick shows), open Chart at BTN raise
  then Tiers, open Progress: both decks counted, no failed request in the Network panel.

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-9.6/qa.md`.
