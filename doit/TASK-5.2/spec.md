# Spec: TASK-5.2 — Drill raise and raise-and-calls spots with a realistic story before my seat

Status: READY (approved 2026-12-06)
Task: TASK-5.2 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-017.3, REQ-017.4, REQ-017.9, REQ-016.2, REQ-016.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
`priorActionFor` gains its raise and raise-and-calls branches: given a drillable raise spot (UTG+1 to BTN) or
raise-and-calls spot (MP to BTN) and the seeded random source, it returns a random, realistic `{seat, kind}` list
for every seat before the learner (one raiser; limpers or folders before it for raise; 1–2 callers after it for
raise-and-calls) that the TLH-rules classifier reads back as the card's situation. `dealAdvancedCard(random, spots)`
then deals full raise and raise-and-calls cards, which the existing Advanced card view already draws as Raise / Call
/ Limp / Fold markers plus the one line of text. The routed Advanced drill keeps dealing only unopened cards until
the level-aware dealer (TASK-5.7) switches it over (D-1). The story also pins the table diagram's rendered seat
placement (CO learner, BTN).

## 2. Scope
- In scope:
  - `src/core/deal/advanced-card.ts`: `priorActionFor(spot, random?)` builds raise and raise-and-calls prior actions
    (section 5); `dealAdvancedCard` passes its random source to `priorActionFor` after drawing the suits.
  - Tests: acceptance property tests for AC#1–#4 (10,000 per spot / per situation, normal suite); unit tests for
    error paths, draw order, reproducibility and outcome coverage; an acceptance happy-dom test rendering 50 raise and
    50 raise-and-calls dealt cards through `AdvancedCardView` (AC#5) and checking the inline seat placement (AC#6);
    the story's one e2e journey: a dealt CO raise-and-calls card in Chromium and WebKit with its markers, line and
    the measured CO / BTN box centres (AC#5, AC#6).
  - README: the Advanced drill paragraph says raise and raise-and-calls stories exist and when they are dealt.
- Not doing:
  - Changing what the routed Advanced drill (`#/advanced`) deals: it stays unopened-only (D-1). No change to
    `AdvancedDrill`, `AdvancedCardView`, `TableDiagram`, `seatSlot`, `actionLine`, `app.css`.
  - Limpers, re-raise, re-raise-not-mine, blind-defence and blind-defence-early prior actions (TASK-5.4, 5.3, 5.5);
    those situations keep throwing `No prior action yet for <seat> <situation>`.
  - The level-aware dealer and any spot list export for it (TASK-5.7); hand filtering (TASK-5.11).
  - Changes to `classifyPriorAction`, `SeatAction`, `ActionKind`, `toClassifierActions`, `DRILLABLE_SPOTS`,
    `UNOPENED_SPOTS`, `ADVANCED_FIXTURES`, `ACTION_FIXTURES`.
  - Edits to any locked test: `src/core/deal/advanced-card.test.ts`, `src/ui/AdvancedDrill.test.tsx`,
    `src/ui/AdvancedDrill.actions.test.tsx`, `e2e/advanced-card.spec.ts`, `e2e/prior-action.spec.ts`,
    `e2e/layout-sweep.spec.ts`, `e2e/smoke.spec.ts`, `src/core/prior-action/prior-action.test.ts`,
    `src/core/deal/advanced-deal.test.ts` stay byte-identical. `src/ui/TableDiagram.test.ts` is not edited either.
  - Bet sizes, pot, chip graphics; CI, Playwright config, npm scripts, new dependencies, slow tests.
- Scope budget: files=6, lines=520   (advanced-card.ts ~60; advanced-card.raise.test.ts ~150; advanced-card-raise-rules.test.ts ~110; AdvancedDrill.raise.test.tsx ~130; e2e/raise-action.spec.ts ~55; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Signature `priorActionFor(spot: SpotId, random?: Random): SeatAction[]`. `random` is optional because unopened needs no draws and locked tests call `priorActionFor(spot)` with one argument (`src/core/deal/advanced-card.test.ts:39-43,96`; `src/ui/advanced-fixtures.ts:11`). A raise or raise-and-calls spot without `random` throws `RangeError('A random source is needed for <seat> <situation>')` | yes | Keeps one entry point (task notes, TASK-5.7 description) and every locked caller compiling and passing | Required `random` (breaks locked test typecheck); a second function `randomPriorAction` (two entry points for TASK-5.7) |
| A-2 | Generator code lives as private helpers in `src/core/deal/advanced-card.ts`; no new exports beyond the widened `priorActionFor` | yes | Smallest surface; tests filter `DRILLABLE_SPOTS` by situation themselves | New module `src/core/prior-action/raise-story.ts`; exported `RAISE_SPOTS` constants (TASK-5.7 can add what it needs) |
| A-3 | No layout-sweep change. The routed screen is unchanged (D-1), so the existing "Advanced drill card" state (`e2e/layout-sweep.spec.ts:174-185`) still covers every state a user can reach; raise cards become reachable with TASK-5.7, whose DoD#5 registers its changed screen. No new control is added (DoD#8). Same reasoning as TASK-5.9 A-3 | yes | DoD#5 covers new or changed screen states; none reachable changes. Avoids a locked-file edit | Append a fixture-page "Advanced raise-and-calls card" state to the sweep (locked file; would be an `ask`) |
| A-4 | AC#1/AC#3 "10,000 prior actions" are 10,000 per spot (6 raise spots, 5 raise-and-calls spots); AC#4's are 10,000 per situation via `dealAdvancedCard(random, <that situation's drillable spots>)`. All run in the normal suite (array building only; well under 2 s), per the advanced-card precedent | yes | Strictest reading of "each drillable … spot"; user rule keeps seconds-long 10,000-deal correctness checks in the normal suite | 10,000 spread across all spots |
| A-5 | Fixed seeds: AC#1 `createRandom(31)`, AC#2 any seed 0–99, AC#3 `createRandom(32)`, AC#4 `createRandom(33)` (raise) and `createRandom(34)` (raise-and-calls), AC#5 `createRandom(35)`, e2e `createRandom(36)` | yes | Any fixed seed meets the ACs; distinct seeds avoid one stream shared by two tests | Other seeds |
| A-6 | The story's one e2e journey is a new file `e2e/raise-action.spec.ts` that renders a dealt CO raise-and-calls card through `screenFixtureHtml` (`e2e/support/home-fixture.ts:10-18`), as TASK-5.8 A-9 / TASK-5.9 A-6 did | yes | `e2e/prior-action.spec.ts` and `e2e/advanced-card.spec.ts` are locked; the routed screen can't show raise cards (D-1); AC#6 needs a real layout engine (happy-dom has none) | Append to a locked e2e file |

## 3. Current system
- Stack: React 19 + TypeScript 6 + Vite 8; Vitest 5 (+ happy-dom per file) with v8 coverage thresholds lines 70 overall,
  90 for `src/core/**` (`vite.config.ts:36-45`); Playwright at 375 × 667 in Chromium and WebKit for non-sweep specs
  (`playwright.config.ts:3-33`). Scripts: `npm test`, `npm run lint` (ESLint + Prettier check), `npm run typecheck`,
  `npm run format`, `npm run e2e` (`package.json` scripts).
- Prior-action model: `SeatAction {seat, kind}` with `ActionKind` fold | limp | complete | call | raise | re-raise and
  `toClassifierActions` mapping limp/complete/call → call, raise/re-raise → raise
  (`src/core/prior-action/seat-action.ts:5-33`).
- Classifier (`src/core/prior-action/prior-action.ts:18-32`), same rules as TLH `situationOf`
  (`limitholdem/src/advice/preflop.ts:109-139`): zero raises → limpers/unopened; >1 raise → re-raise(-not-mine); one
  raise with learner SB/BB → blind-defence(-early); otherwise raise-and-calls iff some call follows the raise, else
  raise. So limps before the raise never make a raise card read raise-and-calls (TLH: "limps before a raise are not
  callers", `preflop.ts:106`).
- `priorActionFor` (`src/core/deal/advanced-card.ts:22-30`): throws `Not a drillable spot: <seat> <situation>` for
  spots outside `DRILLABLE_SPOTS`, `No prior action yet for <seat> <situation>` for every non-unopened situation,
  else returns one fold per seat before the learner. `dealAdvancedCard(random, spots = UNOPENED_SPOTS)` draws spot,
  hand, suits, then `prior: priorActionFor(spot)` (`advanced-card.ts:33-41`).
- Drillable spots: raise = UTG+1, MP, LJ, HJ, CO, BTN; raise-and-calls = MP, LJ, HJ, CO, BTN (UTG raise, UTG and
  UTG+1 raise-and-calls excluded, `src/core/deal/advanced-deal.ts:11-26`; chart rows `src/core/chart/chart.ts:57-66`).
- Random: `Random.int(n)` exactly uniform on [0, n), `pick(items)` (`src/core/random/random.ts:8-15`); seeded
  xoshiro128**, not for security (REQ-048.3).
- UI: `AdvancedCardView` renders `TableDiagram learner prior` and `actionLine(card.prior, learner)`
  (`src/ui/AdvancedDrill.tsx:8-25`); the route `AdvancedDrill` deals `dealAdvancedCard(createRandom(seed))` with the
  default unopened list (`AdvancedDrill.tsx:32-35`). `TableDiagram` draws one `<span class="seat-action"
  data-action="<kind>">` per prior entry with labels Raise / Call / Limp / Fold (`src/ui/TableDiagram.tsx:19-26,66-73`)
  and places each seat `li` with inline `left`/`top` % from `seatSlot` (`TableDiagram.tsx:10-15,43-51`); `.seat` is
  `position:absolute; transform: translate(-50%,-50%)` inside `.table-diagram {position:relative; height:184px}`
  (`src/ui/app.css:191-195,226-240`), so a seat box's centre sits at exactly (left %, top %) of the diagram box.
  `seatSlot('CO','CO') = {50, 90}`, `seatSlot('BTN','CO') = {25.6, 80.6}` (`src/ui/TableDiagram.test.ts:9,21`).
- `actionLine` already yields e.g. "UTG raises, MP calls. You're on the CO." (`src/core/prior-action/action-line.ts:13-23`;
  fixture test `src/ui/AdvancedDrill.actions.test.tsx:126-136`). No UI change is needed for raise or call markers.
- Locked tests that constrain the design (checked; none contradicts it):
  - `advanced-card.test.ts:19-55` — `dealAdvancedCard(random)` with the default list deals only unopened cards →
    default stays `UNOPENED_SPOTS`.
  - `advanced-card.test.ts:83-110` — default deal draws spot, hand, suits in that order and `prior` equals
    `priorActionFor(spot)` → unopened draws nothing extra; raise draws come after the suits.
  - `advanced-card.test.ts:119-125` — `CO limpers` still throws `No prior action yet for CO limpers`.
  - `AdvancedDrill.test.tsx:186-197` and `AdvancedDrill.actions.test.tsx:210-225` — the route for seeds 0–19 shows
    exactly `dealAdvancedCard(createRandom(seed))` and only folds → the route can't switch spot lists (D-1).
- Existing code to reuse:
  - `src/core/deal/advanced-card.ts` → `priorActionFor` drillable check and error text; `dealAdvancedCard` spots param.
  - `src/core/random/random.ts` → `Random.int` for every choice.
  - `src/core/prior-action/prior-action.ts` + `seat-action.ts` → `classifyPriorAction(toClassifierActions(prior), seat)` in tests.
  - `src/ui/AdvancedDrill.tsx` → `AdvancedCardView` for AC#5/#6 DOM tests and the e2e fixture page.
  - `src/core/prior-action/action-line.ts` → not re-implemented; tests build the expected line independently.
  - `e2e/support/home-fixture.ts` → `screenFixtureHtml` for the e2e page.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The routed Advanced drill keeps dealing unopened cards only; raise and raise-and-calls cards are dealt by `dealAdvancedCard(random, spots)` with an explicit spot list and shown through `AdvancedCardView` (the drill screen's card view) in tests and the e2e fixture page. TASK-5.7 switches the route to the level-aware dealer | Route deals unopened + raise + raise-and-calls now | Locked tests pin the route to `dealAdvancedCard(createRandom(seed))` with only folds (`src/ui/AdvancedDrill.test.tsx:186-197`, `src/ui/AdvancedDrill.actions.test.tsx:210-225`) and the default list to unopened (`src/core/deal/advanced-card.test.ts:19-55`); TASK-5.7's description says it replaces "TASK-5.8's unopened-only dealing" and its AC#1 keeps a fresh install on unopened cards; this task's description: "the level-aware dealer TASK-5.7 decides when they are dealt in normal play" | yes | codebase (locked tests, TASK-5.7) |
| D-2 | Raiser uniform over the seats that can raise (raise: UTG..seat before the learner; raise-and-calls: UTG..two seats before the learner); caller count uniform over 1..min(2, seats between raiser and learner); callers uniform among those seats (section 5 R-1, R-3) | (b) every distinct valid story equally likely; (c) weight raisers toward later seats | Simple, every allowed story can occur, each raiser seat equally often | yes | Q-1 (auto-accepted, autopilot) |
| D-3 | Raise spot: limper count uniform over 0..min(3, seats before the raiser), limping seats uniform among them; the rest fold (section 5 R-2) | (b) each earlier seat limps independently with probability 1/2; (c) never limp | Cap of 3 mirrors REQ-017.2's 1–3 limpers; zero limpers stays common | yes | Q-2 (auto-accepted, autopilot) |

## 5. Design

### Files to create / modify
- `src/core/deal/advanced-card.ts` — `priorActionFor(spot, random?)` raise and raise-and-calls branches; `dealAdvancedCard` passes `random`
- `src/core/deal/advanced-card.raise.test.ts` — acceptance: AC#1–#4 property tests (new)
- `src/core/deal/advanced-card-raise-rules.test.ts` — unit: errors, draw order, reproducibility, outcome coverage (new)
- `src/ui/AdvancedDrill.raise.test.tsx` — acceptance (happy-dom): AC#5 50 + 50 rendered cards, AC#6 inline placement (new)
- `e2e/raise-action.spec.ts` — acceptance e2e journey: CO raise-and-calls card markers, line, measured seat centres (new)
- `README.md` — Advanced drill paragraph

### Components, interfaces and data
- `priorActionFor(spot: SpotId, random?: Random): SeatAction[]` (A-1). Order of checks:
  1. spot not in `DRILLABLE_SPOTS` → `RangeError('Not a drillable spot: <seat> <situation>')` (unchanged; this is
     what UTG raise, UTG raise-and-calls and UTG+1 raise-and-calls hit).
  2. `unopened` → unchanged result, no draws, `random` ignored.
  3. `raise` / `raise-and-calls` with `random === undefined` → `RangeError('A random source is needed for <seat> <situation>')`.
  4. `raise` → R-1/R-2; `raise-and-calls` → R-3.
  5. any other situation → `RangeError('No prior action yet for <seat> <situation>')` (unchanged).
- Output invariant (raise and raise-and-calls): exactly one entry per seat `SEATS[0..L-1]` (L = learner's index), in
  SEATS order, no entry for the learner or any later seat; kinds only fold / limp / raise / call; blind posts are not
  entries. Nothing is mutated; a new array each call.
- `dealAdvancedCard(random, spots = UNOPENED_SPOTS)`: `spot = random.pick(spots)`, `hand = random.pick(HAND_CLASSES)`,
  `cards = dealBasicCard(random, hand).cards`, then `prior = priorActionFor(spot, random)`. Draw order spot → hand →
  suits → prior; unopened spots draw nothing for prior, so existing seeds give identical unopened cards.

### Rules and algorithms
Let L = `SEATS.indexOf(learner)`. "Choose k of a list uniformly" = repeat k times: `i = random.int(remaining.length)`,
take `remaining[i]`, remove it; the chosen set is then applied in SEATS order.

- R-1 raise, raiser (L = 1..6, UTG+1..BTN): `r = random.int(L)`; `SEATS[r]` raises (D-2, Q-1). Every seat
  `SEATS[r+1..L-1]` folds (a seat after a raise can't limp, and no call or re-raise is allowed, REQ-017.3).
- R-2 raise, limpers before the raiser (D-3, Q-2): `k = random.int(min(3, r) + 1)`; choose k of `SEATS[0..r-1]`
  uniformly; they `limp`, the rest of `SEATS[0..r-1]` fold.
- R-3 raise-and-calls (L = 2..6, MP..BTN; D-2, Q-1): `r = random.int(L - 1)` (raiser UTG..SEATS[L-2], so at least
  one seat lies between raiser and learner); `m = L - r - 1`; `c = 1 + random.int(min(2, m))`; choose c of
  `SEATS[r+1..L-1]` uniformly, they `call`, the rest of those seats fold; every seat `SEATS[0..r-1]` folds (AC#3:
  "the other seats fold" — no limpers in raise-and-calls).
- Consequences (independent of Q-1/Q-2): UTG+1 raise is always `[UTG raise]` (AC#2); MP raise-and-calls is always
  `[UTG raise, UTG+1 call]` (exactly one caller, AC#3); no seat acts twice; no `re-raise`, `complete` kinds.
- Worked examples (illustrative draws):
  - BTN raise, r = 4 (HJ), k = 1 choosing MP → `UTG fold, UTG+1 fold, MP limp, LJ fold, HJ raise, CO fold`; line
    "MP limps, HJ raises. You're on the BTN."; classifier → raise (the limp precedes the raise).
  - CO raise-and-calls, r = 0 (UTG), m = 4, c = 2 choosing MP and HJ → `UTG raise, UTG+1 fold, MP call, LJ fold,
    HJ call`; line "UTG raises, MP calls, HJ calls. You're on the CO."; classifier → raise-and-calls.
  - LJ raise-and-calls, r = 1 (UTG+1), m = 1, c = 1 → `UTG fold, UTG+1 raise, MP call`.

### Error handling and configuration
- `RangeError` messages as listed above; they are developer errors, never shown to the user (the app never calls
  these paths: the route deals unopened only, D-1). No configuration.

## 6. Behaviour specification

### SPEC-01: Raise spots have one raiser, folds after it, folds or limps before it
- Verifies: AC#1, DoD#1
- Behaviour: Given each of the 6 drillable raise spots (UTG+1, MP, LJ, HJ, CO, BTN) and `createRandom(31)`, When
  `priorActionFor(spot, random)` is called 10,000 times per spot, Then every result lists each seat before the learner
  exactly once in SEATS order and no other seat; exactly one entry is `raise`; every entry after the raise is `fold`
  (no `call`, `limp`, `re-raise`); every entry before the raise is `fold` or `limp`; no entry is `re-raise`,
  `complete` or `call`.
- Verification: acceptance `src/core/deal/advanced-card.raise.test.ts::10,000 prior actions per raise spot have one raiser, only folds after it and folds or limps before it`

### SPEC-02: UTG+1 raise is UTG raising alone
- Verifies: AC#2
- Behaviour: Given the UTG+1 raise spot, When `priorActionFor({seat:'UTG+1', situation:'raise'}, createRandom(s))` is
  called for seeds s = 0..99, Then each result equals `[{seat:'UTG', kind:'raise'}]`.
- Verification: acceptance `src/core/deal/advanced-card.raise.test.ts::the UTG+1 raise spot is UTG raising and no other seat acting`

### SPEC-03: Raise-and-calls spots have one raiser and 1–2 callers after it
- Verifies: AC#3, DoD#1
- Behaviour: Given each of the 5 drillable raise-and-calls spots (MP, LJ, HJ, CO, BTN) and `createRandom(32)`, When
  `priorActionFor(spot, random)` is called 10,000 times per spot, Then every result lists each seat before the learner
  exactly once in SEATS order and no other seat; exactly one entry is `raise`; the number of `call` entries is 1 or 2
  and every call is after the raise (for MP exactly 1: `[UTG raise, UTG+1 call]`); every other entry is `fold`; no
  `limp`, `re-raise` or `complete`.
- Verification: acceptance `src/core/deal/advanced-card.raise.test.ts::10,000 prior actions per raise-and-calls spot have one raiser, one or two callers after it and folds elsewhere`

### SPEC-04: Every dealt raise and raise-and-calls card classifies back to its situation
- Verifies: AC#4, DoD#1
- Behaviour: Given `createRandom(33)` and the drillable raise spots, and `createRandom(34)` and the drillable
  raise-and-calls spots, When `dealAdvancedCard(random, spots)` deals 10,000 cards for each situation, Then
  `classifyPriorAction(toClassifierActions(card.prior), card.spot.seat)` equals `card.spot.situation` for every card,
  every card's spot is in the given list, and every spot of the list occurs.
- Verification: acceptance `src/core/deal/advanced-card.raise.test.ts::the classifier returns raise or raise-and-calls for 10,000 dealt cards of each`

### SPEC-05: Raise and raise-and-calls cards render their markers and line on the Advanced card
- Verifies: AC#5, DoD#1
- Behaviour: Given `createRandom(35)`, When 50 cards are dealt with `dealAdvancedCard(random, <raise spots>)` and then
  50 with `dealAdvancedCard(random, <raise-and-calls spots>)` and each is mounted as `<AdvancedCardView card>`
  (happy-dom), Then for each card: the raiser's seat `li` contains exactly one `[data-action="raise"]` marker reading
  "Raise"; each caller's `li` exactly one `[data-action="call"]` reading "Call"; each limper's `li` one
  `[data-action="limp"]` reading "Limp"; each folder's `li` one `[data-action="fold"]`; the learner's and later
  seats' `li`s contain no `[data-action]`; and the `[data-part="action-line"]` text equals the limps, then
  "<raiser> raises", then "<caller> calls" for each caller, in acting order, joined by ", ", followed by
  ". You're on the <learner>." (expected text built in the test from the card's prior, not via `actionLine`). Both
  situations occur 50 times and at least one raise-and-calls card has two callers.
- Verification: acceptance `src/ui/AdvancedDrill.raise.test.tsx::50 raise and 50 raise-and-calls cards show the raise, call, limp and fold markers and the matching line`

### SPEC-06: CO learner and BTN seat placement (DOM)
- Verifies: AC#6
- Behaviour: Given a dealt CO raise card mounted as `<AdvancedCardView>` (happy-dom), When the table renders, Then
  `li[data-seat="CO"]` has inline style `left: 50%; top: 90%` and `aria-current="true"`, and `li[data-seat="BTN"]` has
  `left: 25.6%; top: 80.6%`.
- Verification: acceptance `src/ui/AdvancedDrill.raise.test.tsx::with the learner in the CO the seat boxes are placed at 50% / 90% and the BTN at 25.6% / 80.6%`

### SPEC-07: e2e journey — a dealt CO raise-and-calls card in a real browser, markers, line and measured placement
- Verifies: AC#5, AC#6, DoD#1
- Behaviour: Given the card `dealAdvancedCard(createRandom(36), [{seat:'CO', situation:'raise-and-calls'}])`
  rendered on a `screenFixtureHtml(AdvancedCardView)` page at 375 × 667 (Chromium and WebKit), When the page loads,
  Then the raiser's seat shows a visible "Raise" marker, each caller's seat a visible "Call" marker, the action line
  reads the expected "… raises, … calls[, … calls]. You're on the CO." text, and, measured with bounding boxes, the
  centre of `li[data-seat="CO"]` lies at 50% ± 0.5 of the `.table-diagram` box's width and 90% ± 0.5 of its height,
  and the centre of `li[data-seat="BTN"]` at 25.6% ± 0.5 / 80.6% ± 0.5.
- Verification: acceptance `e2e/raise-action.spec.ts::a dealt CO raise-and-calls card shows Raise and Call markers, the matching line, and the CO and BTN boxes at their rendered positions`

### SPEC-08: Missing random source, excluded spots and unbuilt situations are rejected
- Verifies: AC#1, AC#3
- Behaviour: Given no random source, When `priorActionFor({seat:'CO', situation:'raise'})` and
  `priorActionFor({seat:'BTN', situation:'raise-and-calls'})` are called, Then they throw
  `RangeError('A random source is needed for CO raise')` / `('… for BTN raise-and-calls')`. Given a random source,
  `{UTG, raise}`, `{UTG, raise-and-calls}`, `{UTG+1, raise-and-calls}` throw `Not a drillable spot: <seat> <situation>`,
  and `{CO, limpers}`, `{HJ, re-raise}`, `{BB, blind-defence}` still throw `No prior action yet for <seat> <situation>`.
  `priorActionFor({seat:'CO', situation:'unopened'}, random)` returns the five folds and leaves the stream untouched
  (the next `random.nextUint32()` equals a fresh same-seed stream's first value).
- Verification: unit `src/core/deal/advanced-card-raise-rules.test.ts::priorActionFor rejects a missing random source, excluded spots and situations not built yet`

### SPEC-09: Same seed, same stories; prior is drawn after the suits
- Verifies: AC#4, DoD#1
- Behaviour: Given two `createRandom(7)` streams `a`, `b` and the 11 raise + raise-and-calls drillable spots, When
  `dealAdvancedCard(a, spots)` runs 200 times and `b` replays `pick(spots)`, `pick(HAND_CLASSES)`,
  `dealBasicCard(b, hand)`, `priorActionFor(spot, b)` in that order, Then every card equals the replay; and 50 cards
  from seed 11 equal 50 cards from another seed-11 stream.
- Verification: unit `src/core/deal/advanced-card-raise-rules.test.ts::raise cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed`

### SPEC-10: Every allowed story shape occurs
- Verifies: AC#1, AC#3
- Behaviour: Given `createRandom(41)` and 10,000 draws per spot, When the stories are tallied, Then for each raise spot
  every seat before the learner occurs as the raiser, and for BTN raise both a no-limper and a limper story occur;
  for each raise-and-calls spot every seat from UTG to two seats before the learner occurs as the raiser, and for
  LJ–BTN both 1-caller and 2-caller stories occur.
- Verification: unit `src/core/deal/advanced-card-raise-rules.test.ts::every raiser seat and every caller count occurs`

### SPEC-11: Quality gates, coverage, no network, docs
- Verifies: DoD#2, DoD#3, DoD#6, DoD#7
- Behaviour: Given the change, When `npm run lint`, `npm run typecheck` and `npm test` run, Then lint and Prettier
  report zero warnings, tsc reports no errors, and coverage stays ≥ 90% lines for `src/core/**` and ≥ 70% overall
  (the new branches are fully exercised by SPEC-01–10). No `fetch`, URL or import of a remote origin is added (only
  `src/core/deal/advanced-card.ts` changes in production code). The README Advanced drill paragraph states that raise
  and raise-and-calls cards get a generated story (one raiser, limpers or folds before it; 1–2 callers for
  raise-and-calls) and that the drill deals them once level unlocking (TASK-5.7) arrives.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-12: Accessibility, layout sweep and controls
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given no reachable screen, screen state or control changes (D-1, A-3), When `npm run e2e` runs, Then the
  existing "Advanced drill card" layout-sweep state passes unchanged in all six projects (axe zero violations,
  same-origin only, no horizontal scroll 320–1440 px, card fits 375 × 667, 44 × 44 px targets), and
  `git diff --stat` shows `e2e/layout-sweep.spec.ts` untouched.
- Verification: command `npm run e2e`

## 7. Edge cases
- Smallest spots: UTG+1 raise (one possible story) → SPEC-02; MP raise-and-calls (one possible story) → SPEC-03.
- Largest spots: BTN raise (6 seats before, up to 3 limpers) and BTN raise-and-calls (up to 2 callers among 5) →
  SPEC-01, SPEC-03, SPEC-10.
- Raiser directly before the learner (raise: no seats after it; raise-and-calls: impossible by R-3) → SPEC-01, SPEC-03.
- Raiser = UTG in a raise spot (no seats before it, so no limpers) → SPEC-01 (covered by the invariant).
- Excluded spots (UTG raise, UTG/UTG+1 raise-and-calls) → SPEC-08.
- Missing random source → SPEC-08. Unbuilt situations → SPEC-08.
- Reproducibility / stream order → SPEC-09.
- Concurrency, persistence, permissions, network failure: N/A (pure synchronous function, nothing stored or fetched).

## 8. Security considerations
- No untrusted input: spots come from the bundled chart constants; no user text, storage or network.
- Randomness: the seeded xoshiro128** source (REQ-048.3) — fairness here means "every allowed story can occur with the
  chosen distribution" (Q-1, Q-2), not unpredictability; a CSPRNG is not needed (training app, no stakes).
- No new dependencies, secrets, logging or origins.

## 9. Non-functional
- Speed: the 10,000-per-spot property tests (≈ 130,000 generated stories in total) finish in under 2 s on a laptop
  (measured by the Vitest per-test time); they stay in the normal suite (user rule; advanced-card precedent).
- Purity: `advanced-card.ts` keeps no DOM or storage imports (REQ-048.1).

## 10. Test plan
- Test command: `npm test && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open `http://localhost:5173/limitflash/`, pick "Advanced drill" (still unopened cards, D-1); raise cards are seen via `npx playwright test e2e/raise-action.spec.ts --headed`
- New tests (path → SPEC ids):
  - `src/core/deal/advanced-card.raise.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04 (acceptance)
  - `src/core/deal/advanced-card-raise-rules.test.ts` → SPEC-08, SPEC-09, SPEC-10 (unit)
  - `src/ui/AdvancedDrill.raise.test.tsx` → SPEC-05, SPEC-06 (acceptance, happy-dom)
  - `e2e/raise-action.spec.ts` → SPEC-07 (the story's one e2e journey)
- End-to-end scenario for the Judge: run `npx playwright test e2e/raise-action.spec.ts --headed --project=chromium-375x667`
  and watch a CO card where one seat before the CO shows "Raise", one or two seats between it and the CO show
  "Call", the others "Fold", and the line reads like "UTG raises, MP calls. You're on the CO."; the CO box sits at
  bottom centre and the BTN to its lower left. Then `npm run dev`, open Advanced drill and confirm it still deals an
  unopened card ("Folded to you. You're on the <seat>." or "You're first to act.").

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-5.2/qa.md`.
- Q-1 (raiser and callers): answered (a), auto-accepted in autopilot — raiser uniform over the seats that can raise, caller count uniform over 1..min(2, seats between), callers uniform among those seats. Recorded as D-2. Flag for user review: randomness/fairness.
- Q-2 (limpers before the raiser): answered (a), auto-accepted in autopilot — limper count uniform over 0..min(3, seats before the raiser), limping seats uniform. Recorded as D-3. Flag for user review: randomness/realism.
- D-1 accepted by the orchestrator: the routed Advanced drill keeps dealing unopened cards only until TASK-5.7; raise-card layout fit on the routed screen is checked when TASK-5.7 makes those cards reachable.
