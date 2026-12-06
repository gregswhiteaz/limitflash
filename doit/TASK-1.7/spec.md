# Spec: TASK-1.7 — Offer only the legal answers in each Advanced spot

Status: READY (approved 2026-12-06 by orchestrator in autopilot; no ask items)
Task: TASK-1.7 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-005 (REQ-005.1–005.4) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure module `src/core/answer/answer.ts`. It defines the Advanced answer type
(`'fold' | 'check' | 'call' | 'raise'`), the answers legal in each spot, and the mapping from a chart cell's action
and alternative to the displayed answer. In BB limpers the big blind owes nothing, so the answers are Check and
Raise, and the chart's `call` (as action or alternative) becomes Check. Every other spot offers Fold, Call and Raise.
Answers are always in the order Fold, Check or Call, Raise. There is no UI: TASK-5.10 renders the buttons and
TASK-1.8 grades with these answers.

## 2. Scope
- In scope:
  - `src/core/answer/answer.ts`: `Answer`, `ANSWERS`, `ANSWER_NAMES`, `ChartAnswer`, `legalAnswers(spot)`,
    `answerFor(spot, action)`, `chartAnswer(spot, cell)`.
  - `src/core/answer/answer.test.ts`: acceptance tests for AC#1–AC#5 (5 tests).
  - `src/core/answer/answer-rules.test.ts`: unit tests for the mapping rules, the alternative collapse and the
    labels (3 tests).
- Not doing (owner in brackets):
  - Grading an Advanced answer, Major flags [TASK-1.8]; the answer record [TASK-1.9].
  - Answer buttons, their order on screen, keyboard shortcuts, the e2e check of BB limpers and SB unopened buttons
    (REQ-005 fit criterion) [TASK-5.10, TASK-5.12]. Feedback display of the chart answer [TASK-6.2].
  - Prior action and the story before my seat [TASK-5.2–5.5]. Seat groups and names [TASK-1.10].
  - Re-raise caps or any "raise not legal" case: preflop Limit never caps in the 47 drillable spots, and REQ-005 names
    Raise legal in every spot.
  - Any UI, route, screen, CSS, e2e, CI, npm script, lint/vite/playwright config, README or tooling change. No new
    dependency. No change to `src/core/chart/**`, `src/core/deal/**`, `src/core/grade/**`, `src/core/tier/**`,
    `src/core/random/**`, `src/core/cards/**` or any existing test. No slow test.
- Scope budget: files=3, lines=230   (answer.ts ~60; answer.test.ts ~110; answer-rules.test.ts ~60)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Module is `src/core/answer/answer.ts` with `answer.test.ts` (acceptance) and `answer-rules.test.ts` (unit), a new folder beside `deal`, `grade`, `tier` | yes | One concept per folder, as in `src/core/tier/tier.ts` + `tier.test.ts` + `tier-rules.test.ts`. TASK-1.8 imports it from `grade` | `src/core/grade/answers.ts`; `src/core/deal/legal-answers.ts` |
| A-2 | The rule is decided by the spot alone: "nothing owed" ⇔ `seat === 'BB' && situation === 'limpers'`. `legalAnswers` and `answerFor` accept any `SpotId` (including the five non-drillable chart spots) and do not throw; they do not check drillability | yes | Matches REQ-005.1/.2. The `Seat`/`Situation` types already reject unknown values. A non-drillable spot is never dealt (TASK-1.6), and Fold/Call/Raise is still the true legal set there | Throw `RangeError` for spots not in `DRILLABLE_SPOTS` |
| A-3 | In BB limpers a chart `fold` (action or alternative) also maps to Check, as TLH's "nothing owed → check" rule does for any non-raise action (`limitholdem/src/advice/preflop.ts:166-169`). Chart v1 has no fold in BB limpers (151 call, 18 raise), so this only matters for a refreshed or synthetic chart | yes | Keeps AC#5 (every derived answer is legal) true for any chart `parseChart` accepts, and matches the TLH rule the task's Notes cite. A free check is always at least as good as folding | Throw for a fold in BB limpers; leave it as Fold (illegal answer) |
| A-4 | When the alternative maps to the same answer as the action, `chartAnswer` returns `alternative: null` (TLH `preflop.ts:184` `alternative === action ? null : alternative`). Only possible for `C*/F` or `F*/C` in BB limpers, which chart v1 does not contain | yes | Invariant for TASK-1.8: `alternative` is `null` or differs from `answer`, so one answer can never be both Correct and Acceptable | Keep the duplicate |
| A-5 | Display labels live in core: `ANSWER_NAMES = { fold: 'Fold', check: 'Check', call: 'Call', raise: 'Raise' }`, the same pattern as `TIER_NAMES` (`src/core/tier/tier.ts:10-16`), which `src/ui/BasicDrill.tsx:82` renders. The words are the ones REQ-005 uses | yes | One source for the words shared by buttons (TASK-5.10), feedback (TASK-6.2) and answer records (TASK-1.9) | Labels in `src/ui` owned by TASK-5.10 |
| A-6 | No README change (DoD#7): nothing a user or developer runs or sees changes yet | yes | README "Pure modules" (`README.md:72-76`) covers `src/core/` in general | A line under "Pure modules" |

## 3. Current system
- Chart types (TASK-1.2): `ChartAction = 'fold' | 'call' | 'raise'`, `ChartCell { action, borderline, alternative }`
  (alternative `null` exactly when not borderline), `SpotId { seat, situation }`, `CHART_SPOTS`
  (`src/core/chart/chart.ts:13-25,57-66`). `readCell(seat, situation, hand)` reads the bundled chart
  (`src/core/chart/full-ring.ts:16-18`); `chartCell(chart, …)` reads any parsed chart (`chart.ts:187-198`).
- `DRILLABLE_SPOTS` (47, chart order; BB limpers is one of them) in `src/core/deal/advanced-deal.ts:24-26`.
  `HAND_CLASSES` (169) in `src/core/chart/hand-class.ts`.
- Bundled chart facts, checked in `src/core/chart/full-ring.expected.tsv` (2026-12-06):
  - AC#3: row `BB limpers 72o call false none` — chart agrees (72o is `C`).
  - AC#4: row `BB limpers QJs raise true call` — chart agrees (QJs is `R*/C`). The only other borderline BB limpers
    cell is `88` (`R*/C`).
  - BB limpers: 151 `call`, 16 `raise`, 2 `raise*/call`; no `fold`.
  - Over the 47 drillable spots × 169 = 7,943 cells: actions fold 6,445, call 849, raise 649; 91 borderline with
    alternatives fold 43, call 31, raise 17. After this task's mapping: answers fold 6,445, check 151, call 698,
    raise 649; alternatives fold 43, check 2, call 29, raise 17, null 7,852.
- Label convention: `TIER_NAMES` in core (`src/core/tier/tier.ts:10-16`), rendered by `src/ui/BasicDrill.tsx:82`.
  Lower-case string unions for values (`Tier`, `ChartAction`).
- TLH reference: `recommendPreflop` (`limitholdem/src/advice/preflop.ts:143-189`): `PreflopAdvice = 'fold' | 'check'
  | 'call' | 'raise'` (`:33`); `legal(a)` = `a !== 'raise' && owed === 0 ? 'check' : a` (`:166-169`); alternative
  collapsed to `null` when equal to the action (`:184`).
- Who consumes this: TASK-1.8 (grading; its AC#8 uses a synthetic chart, so the mapping must take a cell, not read
  the bundled chart), TASK-5.10 (buttons), TASK-1.9 (answer record).
- Tests: Vitest `node` environment; `src/**/*.test.ts` in `npm test`; coverage thresholds 90% lines for
  `src/core/**`, 70% overall (`vite.config.ts`). `src/core/**` is lint-pure (`eslint.config.js`). Baseline
  2026-12-06 from the runner summary of `npx vitest run`: `Test Files 19 passed (19)`, `Tests 86 passed (86)`.
  Tooling: 19 tests (runner summary of `npm run test:tooling`; never count with `vitest list`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts:13-25` → `ChartAction`, `ChartCell`, `SpotId` types (do not redefine).
  - `src/core/chart/full-ring.ts:16` → `readCell` in the acceptance tests.
  - `src/core/deal/advanced-deal.ts:24` → `DRILLABLE_SPOTS` for AC#2 and AC#5 (do not list 47 spots by hand).
  - `src/core/chart/hand-class.ts` → `HAND_CLASSES` for AC#5.
  - `src/core/tier/tier.ts:10-16` → pattern for `ANSWER_NAMES`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Answer type is the string union `'fold' \| 'check' \| 'call' \| 'raise'` with `ANSWERS` in display order `['fold', 'check', 'call', 'raise']`; `legalAnswers` filters `ANSWERS`, so the order rule (REQ-005.4) holds by construction | An enum; capitalised values `'Fold'`…; a separate order constant per spot | Same shape as `ChartAction` and TLH `PreflopAdvice`. Lower-case values keep `answer === cell.action` comparisons direct for non-BB spots | no | n/a |
| D-2 | Mapping takes a `ChartCell` (`chartAnswer(spot, cell)`), not a chart or hand | `chartAnswer(seat, situation, hand)` over the bundled chart | TASK-1.8 AC#8 grades against a synthetic chart; callers read the cell with `readCell`/`chartCell` | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/answer/answer.ts` — create: answer type, legal answers, chart-to-answer mapping, labels.
- `src/core/answer/answer.test.ts` — create: SPEC-01 … SPEC-05 (acceptance).
- `src/core/answer/answer-rules.test.ts` — create: SPEC-06 … SPEC-08 (unit).

### Components, interfaces and data
`src/core/answer/answer.ts` (pure; imports only types `ChartAction`, `ChartCell`, `SpotId` from `../chart/chart`):
```ts
/** An Advanced answer. Check is legal only when nothing is owed (BB limpers). */
export type Answer = 'fold' | 'check' | 'call' | 'raise';

/** Every answer in display order: Fold, Check, Call, Raise (REQ-005.4). */
export const ANSWERS: readonly Answer[];

/** Button and feedback text for each answer. */
export const ANSWER_NAMES: Readonly<Record<Answer, string>>; // Fold, Check, Call, Raise

/** A chart cell made legal for its spot. alternative is null when the cell is not borderline, or when the
 *  alternative maps to the same answer as the action. */
export interface ChartAnswer {
  readonly answer: Answer;
  readonly alternative: Answer | null;
}

/** BB limpers → ['check', 'raise']; every other spot → ['fold', 'call', 'raise'] (REQ-005.1, .2, .4). */
export function legalAnswers(spot: SpotId): readonly Answer[];

/** The displayed answer for a chart action in `spot`: in BB limpers fold and call → 'check'; otherwise unchanged. */
export function answerFor(spot: SpotId, action: ChartAction): Answer;

/** answerFor applied to the cell's action and alternative, with the alternative collapsed to null if equal. */
export function chartAnswer(spot: SpotId, cell: ChartCell): ChartAnswer;
```
Invariants: for every spot and every `ChartCell`, `chartAnswer(spot, cell).answer` and a non-null `alternative` are
in `legalAnswers(spot)`; `alternative !== answer`. `legalAnswers` returns one of two module-level readonly arrays
(callers must not mutate; type is `readonly`).

### Rules and algorithms
- `nothingOwed(spot) = spot.seat === 'BB' && spot.situation === 'limpers'` (module-private).
- `legalAnswers(spot) = ANSWERS.filter(a => nothingOwed(spot) ? a !== 'fold' && a !== 'call' : a !== 'check')`
  (computed once into two constants).
- `answerFor(spot, action) = nothingOwed(spot) && action !== 'raise' ? 'check' : action` (A-3).
- `chartAnswer(spot, cell)`: `answer = answerFor(spot, cell.action)`; `alt = cell.alternative === null ? null :
  answerFor(spot, cell.alternative)`; return `{ answer, alternative: alt === answer ? null : alt }` (A-4).
- Worked examples (bundled chart):
  - BB limpers 72o `C` → `{ answer: 'check', alternative: null }`.
  - BB limpers QJs `R*/C` → `{ answer: 'raise', alternative: 'check' }`; 88 likewise.
  - BB limpers AA `R` → `{ answer: 'raise', alternative: null }`.
  - SB unopened 72o `F` → `{ answer: 'fold', alternative: null }`; UTG unopened AJo `R*/F` → `{ 'raise', 'fold' }`.
  - SB limpers (SB owes half a bet): `call` stays `'call'`. BB blind-defence / BB re-raise: `call` stays `'call'`.
- Synthetic cells (unit only): BB limpers `{ fold }` → `'check'`; BB limpers `C*/F` → `{ 'check', null }`.

### Error handling and configuration
- None. Inputs are typed; every `SpotId` × `ChartAction` combination has a defined answer (A-2, A-3). No config.

## 6. Behaviour specification

### SPEC-01: BB limpers offers Check, Raise
- Verifies: AC#1
- Behaviour: Given the spot `{ seat: 'BB', situation: 'limpers' }`, When `legalAnswers` lists its answers, Then they equal exactly `['check', 'raise']`, and mapped through `ANSWER_NAMES` they read `['Check', 'Raise']`.
- Verification: acceptance `src/core/answer/answer.test.ts::BB limpers offers exactly Check then Raise`

### SPEC-02: Every other drillable spot offers Fold, Call, Raise
- Verifies: AC#2
- Behaviour: Given each of the 46 entries of `DRILLABLE_SPOTS` other than BB limpers (the test asserts there are 46, and that `SB unopened` is among them), When `legalAnswers` lists its answers, Then they equal exactly `['fold', 'call', 'raise']` (names `['Fold', 'Call', 'Raise']`).
- Verification: acceptance `src/core/answer/answer.test.ts::every other drillable spot offers exactly Fold, Call, Raise`

### SPEC-03: BB limpers 72o (call) reads as Check
- Verifies: AC#3
- Behaviour: Given `readCell('BB', 'limpers', '72o')`, which the test first asserts is `{ action: 'call', borderline: false, alternative: null }`, When `chartAnswer({ seat: 'BB', situation: 'limpers' }, cell)` runs, Then it returns `{ answer: 'check', alternative: null }`.
- Verification: acceptance `src/core/answer/answer.test.ts::BB limpers 72o, chart call, has chart answer Check`

### SPEC-04: BB limpers QJs (R*/C) reads as Raise with alternative Check
- Verifies: AC#4
- Behaviour: Given `readCell('BB', 'limpers', 'QJs')`, which the test first asserts is `{ action: 'raise', borderline: true, alternative: 'call' }`, When `chartAnswer` runs for BB limpers, Then it returns `{ answer: 'raise', alternative: 'check' }`.
- Verification: acceptance `src/core/answer/answer.test.ts::BB limpers QJs, chart R*/C, has chart answer Raise and alternative Check`

### SPEC-05: Every drillable cell's chart answer and alternative are legal
- Verifies: AC#5
- Behaviour: Given all 47 `DRILLABLE_SPOTS` × 169 `HAND_CLASSES` cells of the bundled chart (7,943, asserted), When `chartAnswer(spot, readCell(…))` runs for each, Then `answer` is in `legalAnswers(spot)`; `alternative` is `null` or in `legalAnswers(spot)` and differs from `answer`; `alternative` is non-null exactly when the cell is borderline. For every spot other than BB limpers, `answer === cell.action` and `alternative === cell.alternative`. Tallies over all 7,943: answers `{ fold: 6445, check: 151, call: 698, raise: 649 }`; non-null alternatives `{ fold: 43, check: 2, call: 29, raise: 17 }`.
- Verification: acceptance `src/core/answer/answer.test.ts::every drillable cell's chart answer and alternative are among its spot's legal answers`

### SPEC-06: Only BB limpers turns fold and call into Check
- Verifies: AC#3, AC#5
- Behaviour: Given `answerFor`, When called for each of `fold`, `call`, `raise`, Then: BB limpers → `check`, `check`, `raise`; SB limpers, BB blind-defence, BB re-raise, BB re-raise-not-mine, BB blind-defence-early and SB unopened → `fold`, `call`, `raise` unchanged. And `legalAnswers({ seat: 'UTG', situation: 'raise' })` (a non-drillable chart spot) is `['fold', 'call', 'raise']` (A-2).
- Verification: unit `src/core/answer/answer-rules.test.ts::answerFor turns fold and call into check only in BB limpers`

### SPEC-07: An alternative that maps onto the action is dropped
- Verifies: AC#5
- Behaviour: Given synthetic cells for BB limpers, When `chartAnswer` runs, Then `{ action: 'call', borderline: true, alternative: 'fold' }` → `{ answer: 'check', alternative: null }`; `{ action: 'fold', borderline: false, alternative: null }` → `{ answer: 'check', alternative: null }`; and for SB unopened `{ action: 'call', borderline: true, alternative: 'fold' }` → `{ answer: 'call', alternative: 'fold' }`.
- Verification: unit `src/core/answer/answer-rules.test.ts::chartAnswer drops an alternative that maps onto the answer`

### SPEC-08: Answer order and names
- Verifies: AC#1, AC#2
- Behaviour: Given the module, When `ANSWERS` and `ANSWER_NAMES` are read, Then `ANSWERS` equals `['fold', 'check', 'call', 'raise']` and `ANSWERS.map(a => ANSWER_NAMES[a])` equals `['Fold', 'Check', 'Call', 'Raise']`.
- Verification: unit `src/core/answer/answer-rules.test.ts::answers are ordered Fold, Check, Call, Raise with their names`

### SPEC-09: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:tooling` run, Then each exits 0 with zero warnings. The `npm test` runner summary reads `Test Files 21 passed (21)` and `Tests 94 passed (94)` (86 existing + 5 acceptance + 3 unit). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/answer/answer.ts` at 100% lines. `npm run test:tooling` passes with its pre-change count, 19 tests. Read every count from the runner summary, never from `vitest list`. **Orchestrator step**: push the branch and record the green CI run (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-10: No screen, control, request, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When the command below runs, Then the diff against base `b34fef7f7b212e79dc8d221d1926c921935527f8` lists no file under `src`, `tests`, `e2e`, `.github`, the root configs, `README.md` or `.prettierignore` other than `src/core/answer/**`, and `src/core/answer` contains no network API. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks and DoD#7 needs no README change (A-6). **Orchestrator step**: run after the build commit and record the result in the task's implementation notes.
- Verification: command `test -z "$(git diff --name-only b34fef7f7b212e79dc8d221d1926c921935527f8 -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/answer')" && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/answer`

## 7. Edge cases
- BB in other situations (blind-defence, re-raise) and SB limpers owe chips, so `call` stays Call — SPEC-02, SPEC-06.
- Borderline BB limpers cells (QJs, 88, both `R*/C`) — SPEC-04, SPEC-05 (check-alternative tally 2).
- Fold in BB limpers and an alternative that collapses onto the action: impossible in chart v1, possible in a
  refreshed (TASK-1.12) or synthetic (TASK-1.8 AC#8) chart — SPEC-06, SPEC-07.
- Non-drillable chart spots passed in — SPEC-06 (A-2).
- Invalid input, empty lists, concurrency, persistence, interruption, permissions, dependency failure: N/A — typed
  inputs, constant lists, synchronous pure code with no I/O.

## 8. Security considerations
- Trust boundary: none new. Chart cells come from `parseChart`, which already validates them (TASK-1.2).
- No randomness, network (SPEC-10), storage, secrets, logging or new dependency.

## 9. Non-functional
- SPEC-05 walks 7,943 cells; expect well under 50 ms. No slow test.
- Coverage: `answer.ts` 100% lines (SPEC-09).
- Bundle: nothing in `src/ui` imports the module yet.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/answer` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/answer/answer.test.ts` → SPEC-01 … SPEC-05 (acceptance). 5 tests.
  - `src/core/answer/answer-rules.test.ts` → SPEC-06 … SPEC-08 (unit). 3 tests.
  - Use plain `it(...)` with loops inside, not `it.each`, so the counts hold. Expected totals (confirm from runner
    summaries): `npm test` 19 + 2 = 21 files, 86 + 8 = 94 tests; `npm run test:tooling` 19 tests (unchanged). Run
    `npm run test:tooling` once before handing back: the sandbox copies `src/core`.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` are green with the counts above.
  2. Temporarily make `answerFor` return `action` unchanged. SPEC-03, SPEC-05 and SPEC-06 fail. Revert.
  3. Temporarily make "nothing owed" `seat === 'BB'` (any situation). SPEC-02, SPEC-05 and SPEC-06 fail. Revert.
  4. Temporarily make BB limpers `legalAnswers` return `['raise', 'check']`. SPEC-01 fails. Revert.
  5. Temporarily remove the alternative collapse. SPEC-07 fails. Revert.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-1.7/qa.md`.
