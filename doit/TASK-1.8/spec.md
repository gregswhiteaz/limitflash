# Spec: TASK-1.8 — Grade an Advanced answer with Major mistakes flagged

Status: READY (approved 2026-12-06, autopilot; no ask items)
Task: TASK-1.8 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-005 (REQ-005.3), REQ-006 (REQ-006.1–006.6) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds `gradeAdvanced(spot, hand, answer, chart?)` to the pure module `src/core/grade/grade.ts`. It grades an
Advanced answer against the spot's chart cell and returns the `Grade` shape that `gradeBasic` already returns.
Correct means the answer equals the cell's action, with call (or fold) read as Check in BB limpers. Acceptable means
the answer equals a borderline cell's alternative. Anything else is Wrong. A Wrong answer is Major when it is Fold
against a raise cell, or Call or Raise with a Trash hand. A Check is never Major. There is no UI: TASK-5.10/TASK-6.x
show the grade and TASK-1.9 records it.

## 2. Scope
- In scope:
  - `src/core/grade/grade.ts`: new export `gradeAdvanced`; a module-private `echo` helper shared by both error
    messages; the TASK-1.4 follow-up rename of the local `p` to `pickIndex` in `gradeBasic` (no behaviour change).
  - `src/core/grade/grade-advanced.test.ts` (new): acceptance tests for AC#1–AC#8 (8 tests).
  - `src/core/grade/grade-advanced-rules.test.ts` (new): unit tests for illegal answers and the rules on synthetic
    charts (2 tests).
  - `src/core/grade/grade-rules.test.ts` (modify): one new test that pins "unknown tier is rejected before any hand
    lookup" (TASK-1.4 follow-up recorded in this task's Implementation Notes).
- Not doing (owner in brackets):
  - Timed-out cards (REQ-008) [card-timer stories]. The answer record [TASK-1.9]. Feedback text, the chart answer
    shown in feedback, accuracy [TASK-6.x, TASK-1.11 already done for accuracy].
  - Answer buttons, prior action, any screen [TASK-5.x]. No UI imports `gradeAdvanced` yet.
  - Any change to `src/core/answer/**`, `src/core/chart/**`, `src/core/tier/**`, `src/core/deal/**`, or to the
    behaviour of `gradeBasic`, `isBoundaryHand`, `boundaryHands`, `Grade` or `GradeLevel`.
  - Any UI, route, CSS, e2e, CI, npm script, lint/vite/playwright config, README or tooling change. No new
    dependency. No slow test (the property test runs in well under a second; §9).
  - No exported test-only seam: synthetic charts go in through the existing optional `chart` parameter.
- Scope budget: files=4, lines=320   (grade.ts +~35; grade-advanced.test.ts ~150; grade-advanced-rules.test.ts ~110;
  grade-rules.test.ts +~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `gradeAdvanced` lives in `src/core/grade/grade.ts` beside `gradeBasic`, with new test files `grade-advanced.test.ts` / `grade-advanced-rules.test.ts` | yes | TASK-1.4 A-1 planned that "TASK-1.8 will extend" grade.ts; keeps one `Grade` source. New test files keep TASK-1.4's acceptance file untouched | New `src/core/grade/advanced.ts` |
| A-2 | Signature `gradeAdvanced(spot: SpotId, hand: HandClass, answer: Answer, chart: Chart = FULL_RING_CHART): Grade` | yes | Same optional-last-chart convention as `gradeBasic`, `tierOf`, `isBoundaryHand` (`grade.ts:20,32`, `tier.ts:58`). AC#8's synthetic chart goes in through `chart`, so no test-only export is needed. The tier for the Trash rule is read from the same chart | Take a `ChartCell` + `Tier` (caller does the lookups); take `AdvancedCard` |
| A-3 | An answer not in `legalAnswers(spot)` (Check outside BB limpers; Fold or Call in BB limpers; any non-`Answer` string) throws `RangeError('Answer <answer> is not legal in <seat> <situation>')`, the answer echoed to 20 chars + `...`. The check runs before any chart lookup | yes | The UI only offers legal answers (TASK-5.10), so an illegal answer is a programming error; failing closed matches `gradeBasic`'s unknown-tier `RangeError` (`grade.ts:33-38`). Grading it Wrong would silently hide a bug and leave Major undefined for Check-vs-raise | Grade an illegal answer as Wrong (not Major) |
| A-4 | Any `SpotId` present in the chart is graded, including the five non-drillable chart spots; a spot missing from the chart propagates `chartCell`'s `RangeError('Chart has no spot …')`; an unknown hand propagates `RangeError('Unknown hand class …')` | yes | Same as TASK-1.7 A-2 for `legalAnswers`. Non-drillable spots are never dealt (TASK-1.6) | Throw outside `DRILLABLE_SPOTS` |
| A-5 | "The cell's action is raise" (REQ-006.4) reads the raw chart action. This is the same as the mapped answer being Raise, because Raise never maps to Check (`answer.ts:43-45`) | yes | No difference in any chart; stated so the rule has one reading | — |
| A-6 | AC#8's synthetic chart is built in the test by copying `FULL_RING_CHART` and replacing one cell (BB limpers 72o → `{ action: 'raise', borderline: false, alternative: null }`), not with a third copy of `chartWith`. Unit tests that need several cells use the same "replace cells" helper, defined in each test file | yes | Six lines; `chartCell` indexes any `Chart` object (`chart.ts:171-198`); BB limpers is not a tier-setting spot (`tier.ts:34-55`), so 72o stays Trash | Copy `chartWith` from `grade-rules.test.ts`; shared helper file |
| A-7 | The TASK-1.4 follow-ups are done here: rename `p` → `pickIndex` and add a test that `gradeBasic('XYz', 'gold' as Tier)` throws `RangeError('Unknown tier gold')` | yes | Recorded in TASK-1.8's Implementation Notes; one line each | Leave for later |
| A-8 | No README change (DoD#7) | yes | Nothing a user runs or sees changes; `README.md:74` already lists grading as pure logic in `src/core/` | A line under "Pure modules" |

## 3. Current system
- Grade shape (TASK-1.4): `GradeLevel = 'correct' | 'acceptable' | 'wrong'`; `Grade` is a discriminated union in which
  only `wrong` may have `major: true` (`src/core/grade/grade.ts:6-11`). Major is the boolean `major`. Consumers:
  `src/ui/Feedback.tsx:2`, `src/core/accuracy/accuracy.ts:1`, `src/ui/BasicDrill.tsx:5,88`.
- `gradeBasic` (`grade.ts:32-48`) validates the pick first, then looks up the hand; the 20-char echo of an
  untrusted value is inlined at `grade.ts:35-36` (same rule as `echo` in `chart.ts:91-94`).
- Answers (TASK-1.7): `Answer`, `legalAnswers(spot)` (BB limpers → `['check','raise']`, else
  `['fold','call','raise']`), `chartAnswer(spot, cell)` → `{ answer, alternative }` with call/fold → Check in BB
  limpers and an alternative equal to the answer collapsed to `null` (`src/core/answer/answer.ts:4,34-49`).
- Chart: `chartCell(chart, seat, situation, hand)` throws `RangeError` for a missing spot or unknown hand
  (`src/core/chart/chart.ts:187-198`); `readCell` / `FULL_RING_CHART` (`src/core/chart/full-ring.ts:13-18`);
  `Chart.spots[].cells` is a `ReadonlyMap<HandClass, ChartCell>` (`chart.ts:28-35`).
- Tier: `tierOf(hand, chart)` reads only the 11 `TIER_SETTING_SPOTS` (`src/core/tier/tier.ts:34-69`); BB limpers is
  not one of them.
- `DRILLABLE_SPOTS` (47) in `src/core/deal/advanced-deal.ts:24-26`; `HAND_CLASSES` (169) in
  `src/core/chart/hand-class.ts`.
- Bundled chart facts, checked in `src/core/chart/full-ring.expected.tsv` and `src/core/tier/full-ring.tiers.tsv`
  (2026-12-06):
  - `UTG unopened AA raise false none`; `UTG unopened AJo raise true fold`; `UTG+1 raise JJ raise true call`;
    `LJ unopened KQo raise false none` with KQo `playable`; `BTN unopened 72o fold false none` with 72o `trash`;
    `BB limpers 72o call false none`; `BB limpers AA raise false none`; AA `premium`.
  - Property totals over 47 drillable spots × 169 hands × legal answers, computed independently with Python from the
    two TSVs (rules of §5): 23,660 gradings = 7,943 Correct, 91 Acceptable, 6,097 Wrong not Major, 9,529 Wrong
    Major. Of the Major ones, 613 are Fold against a raise cell and 8,916 are Call/Raise with a Trash hand; no
    grading meets both.
- Tests: Vitest, `node` environment; `npm test` = `vitest run --coverage` over `src/**/*.test.{ts,tsx}` minus
  `*.slow.test.*` (`vite.config.ts:17-23`); coverage 90% lines for `src/core/**`, 70% overall
  (`vite.config.ts:39-42`). `src/core/**` is lint-pure (`eslint.config.js:9,68-80`). Baseline at HEAD `505ddde`
  from the runner summary of `npx vitest run`: `Test Files 25 passed (25)`, `Tests 106 passed (106)`. Tooling: 20
  tests (`npm run test:tooling`). Existing exhaustive test of 7,943 cells (`answer.test.ts:43`) runs in 76 ms.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/grade/grade.ts:6-11` → `Grade`, `GradeLevel` (do not define a new grade type).
  - `src/core/answer/answer.ts:34-49` → `legalAnswers` for the legality check and `chartAnswer` for the Correct and
    Acceptable answers (do not re-derive the BB limpers mapping or the alternative collapse).
  - `src/core/chart/chart.ts:187` → `chartCell` for the cell; `src/core/chart/full-ring.ts:13` → `FULL_RING_CHART`
    default.
  - `src/core/tier/tier.ts:58` → `tierOf(hand, chart)` for the Trash rule.
  - Tests: `src/core/chart/full-ring.ts:16` `readCell`, `src/core/deal/advanced-deal.ts:24` `DRILLABLE_SPOTS`,
    `src/core/chart/hand-class.ts` `HAND_CLASSES`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Return the existing `Grade` union; Major stays the boolean `major` | A new `AdvancedGrade` type | Task Notes: "Share the grade shape with E01-S04"; feedback, accuracy and records already consume `Grade` | no | n/a |
| D-2 | The property test (AC#7) stays in the normal suite as `grade-advanced.test.ts` | `*.slow.test.ts` | ~23.7k gradings; the comparable 7,943-cell test takes 76 ms, so expect < 1 s (§9) | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/grade/grade.ts` — modify: add `gradeAdvanced`, module-private `echo`; rename `p` → `pickIndex`.
- `src/core/grade/grade-advanced.test.ts` — create: SPEC-01 … SPEC-08 (acceptance).
- `src/core/grade/grade-advanced-rules.test.ts` — create: SPEC-09, SPEC-10 (unit).
- `src/core/grade/grade-rules.test.ts` — modify: add SPEC-11 (unit), no change to existing tests.

### Components, interfaces and data
New imports in `grade.ts`: `legalAnswers`, `chartAnswer`, type `Answer` from `../answer/answer`; type `SpotId` from
`../chart/chart`. (`answer.ts` imports only chart types, so there is no cycle.)
```ts
/**
 * Grades an Advanced answer against the spot's chart cell (REQ-006, REQ-005.3).
 * Throws RangeError('Answer <answer> is not legal in <seat> <situation>') if answer is not in legalAnswers(spot)
 * (checked first); RangeError('Chart has no spot …') / RangeError('Unknown hand class <hand>') via chartCell.
 */
export function gradeAdvanced(
  spot: SpotId,
  hand: HandClass,
  answer: Answer,
  chart: Chart = FULL_RING_CHART,
): Grade;
```
`echo(text: string): string` (module-private): `text` if ≤ 20 chars, else first 20 chars + `...`. `gradeBasic` uses it
too; its messages do not change.

### Rules and algorithms
1. If `!legalAnswers(spot).includes(answer)` → throw `RangeError(\`Answer ${echo(String(answer))} is not legal in
   ${spot.seat} ${spot.situation}\`)`.
2. `cell = chartCell(chart, spot.seat, spot.situation, hand)`; `{ answer: correct, alternative } = chartAnswer(spot,
   cell)`.
3. `answer === correct` → `{ grade: 'correct', major: false }` (REQ-006.1, REQ-005.3).
4. `answer === alternative` (non-null) → `{ grade: 'acceptable', major: false }` (REQ-006.2).
5. Otherwise Wrong (REQ-006.3) with `major = (cell.action === 'raise' && answer === 'fold') || ((answer === 'call' ||
   answer === 'raise') && tierOf(hand, chart) === 'trash')` (REQ-006.4, .5). Check can never satisfy either clause
   (REQ-006.6). Call `tierOf` only on this path.

Worked examples (bundled chart unless noted):
| Spot | Hand | Cell | Tier | Answer | Grade |
|---|---|---|---|---|---|
| UTG unopened | AA | R | premium | raise | correct |
| UTG unopened | AA | R | premium | fold | wrong, Major |
| UTG unopened | AA | R | premium | call | wrong |
| UTG+1 raise | JJ | R*/C | premium | call | acceptable |
| UTG unopened | AJo | R*/F | — | fold | acceptable |
| LJ unopened | KQo | R | playable | call | wrong |
| BTN unopened | 72o | F | trash | raise / call | wrong, Major |
| BTN unopened | 72o | F | trash | fold | correct |
| BB limpers | 72o | C | trash | check | correct |
| BB limpers | 72o | C | trash | raise | wrong, Major |
| BB limpers | AA | R | premium | check | wrong |
| BB limpers (synthetic) | 72o | R | trash | check | wrong |
| BB limpers (synthetic) | 72o | F | trash | check | correct |
| BB limpers (synthetic) | 72o | C*/F | trash | raise | wrong, Major (alternative collapsed) |
| MP unopened (synthetic) | 72o | R | trash | fold | wrong, Major (fold rule) |
| MP unopened (synthetic) | 72o | F*/C | trash | call | acceptable |
| MP unopened (synthetic) | 72o | F*/C | trash | raise | wrong, Major |

### Error handling and configuration
- `RangeError('Answer <answer> is not legal in <seat> <situation>')` for an illegal or unknown answer (A-3),
  thrown before any chart lookup; e.g. `gradeAdvanced({ seat: 'UTG', situation: 'unopened' }, 'AA', 'check')` →
  `Answer check is not legal in UTG unopened`; a 25-char answer is echoed as its first 20 chars + `...`.
- `chartCell`'s `RangeError`s propagate unchanged (A-4). No configuration.

## 6. Behaviour specification

Acceptance tests use the bundled chart and first assert the chart facts they rely on (cell via `readCell`, tier via
`tierOf`), then assert the exact `Grade` object with `toEqual`.

### SPEC-01: The chart's action is Correct
- Verifies: AC#1
- Behaviour: Given UTG unopened AA (asserted cell `{ action: 'raise', borderline: false, alternative: null }`), When the learner answers `raise`, Then `gradeAdvanced` returns `{ grade: 'correct', major: false }`.
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::AA in UTG unopened answered Raise is Correct`

### SPEC-02: A borderline cell's alternative is Acceptable, never Major
- Verifies: AC#2
- Behaviour: Given UTG+1 raise JJ (asserted cell `R*/C`, i.e. `{ action: 'raise', borderline: true, alternative: 'call' }`), When answered `call`, Then `{ grade: 'acceptable', major: false }`; and given UTG unopened AJo (asserted cell `{ action: 'raise', borderline: true, alternative: 'fold' }`), When answered `fold`, Then `{ grade: 'acceptable', major: false }`.
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::JJ in UTG+1 raise answered Call and AJo in UTG unopened answered Fold are Acceptable and not Major`

### SPEC-03: Any other answer is Wrong, not Major when no Major rule applies
- Verifies: AC#3
- Behaviour: Given LJ unopened KQo (asserted cell raise, not borderline; asserted tier `playable`), When answered `call`, Then `{ grade: 'wrong', major: false }`.
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::KQo in LJ unopened answered Call is Wrong and not Major`

### SPEC-04: Fold against a raise cell is Major
- Verifies: AC#4
- Behaviour: Given UTG unopened AA (cell raise), When answered `fold`, Then `{ grade: 'wrong', major: true }`.
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::AA in UTG unopened answered Fold is Wrong and Major`

### SPEC-05: Call or Raise with a Trash hand is Major
- Verifies: AC#5
- Behaviour: Given BTN unopened 72o (asserted cell `{ action: 'fold', borderline: false, alternative: null }`; asserted tier `trash`), When answered `raise` and when answered `call`, Then each returns `{ grade: 'wrong', major: true }`.
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::72o in BTN unopened answered Raise or Call is Wrong and Major`

### SPEC-06: BB limpers grades Check against the call cell
- Verifies: AC#6
- Behaviour: Given the BB limpers spot: 72o (asserted cell call, tier `trash`) answered `check` → `{ grade: 'correct', major: false }`; AA (asserted cell raise) answered `check` → `{ grade: 'wrong', major: false }`; 72o answered `raise` → `{ grade: 'wrong', major: true }`.
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::BB limpers grades Check as the call answer, never Major, and Raise with 72o as Major`

### SPEC-07: Property test over every drillable spot, hand and legal answer
- Verifies: AC#7
- Behaviour: Given every `spot` in `DRILLABLE_SPOTS` (asserted length 47) × every `hand` in `HAND_CLASSES` × every `answer` in `legalAnswers(spot)`, When each is graded with `gradeAdvanced(spot, hand, answer)`, Then, with `cell = readCell(...)` and `tier = tierOf(hand)`:
  - every result's keys are exactly `['grade', 'major']`;
  - exactly one answer per (spot, hand) is `correct`;
  - a result is `acceptable` only if `cell.borderline` is true and the answer is not the correct one; and for every borderline cell whose alternative is legal and differs from the correct answer, that alternative is `acceptable`;
  - `major` is true exactly when the grade is `wrong` and (`cell.action === 'raise' && answer === 'fold'`) or (`tier === 'trash'` and answer is `call` or `raise`);
  - no `check` answer is ever `major`; no `correct`/`acceptable` result is `major`;
  - totals: 23,660 gradings = `{ correct: 7943, acceptable: 91, wrongMinor: 6097, wrongMajor: 9529 }` (independently computed, §3).
  The test may collect failure strings and assert the list is empty once (to keep it fast) or use `expect(..., where)` per check; either way the failing spot/hand/answer must appear in the message.
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::grading every legal answer in all 47 drillable spots for all 169 hands gives one Correct per cell, Acceptable only for a borderline alternative, and Major exactly by the two rules`

### SPEC-08: The Trash rule does not apply to Check (synthetic chart)
- Verifies: AC#8
- Behaviour: Given a chart equal to `FULL_RING_CHART` except BB limpers 72o = `{ action: 'raise', borderline: false, alternative: null }` (A-6), and asserting `tierOf('72o', chart) === 'trash'` and the replaced cell via `chartCell`, When the learner answers `check` with 72o in BB limpers, Then `gradeAdvanced(BB_LIMPERS, '72o', 'check', chart)` is `{ grade: 'wrong', major: false }`; and `gradeAdvanced(BB_LIMPERS, '72o', 'raise', chart)` is `{ grade: 'correct', major: false }` (proves the chart parameter is honoured).
- Verification: acceptance `src/core/grade/grade-advanced.test.ts::with a synthetic chart where Trash 72o raises in BB limpers, Check is Wrong and not Major`

### SPEC-09: Illegal and unknown answers, spots and hands are rejected
- Verifies: AC#6, AC#7
- Behaviour: Given `gradeAdvanced`, When called with: `({UTG, unopened}, 'AA', 'check')` → throws `new RangeError('Answer check is not legal in UTG unopened')`; `({BB, limpers}, 'AA', 'fold')` → `Answer fold is not legal in BB limpers`; `({BB, limpers}, '72o', 'call')` → `Answer call is not legal in BB limpers`; `({SB, unopened}, 'AA', 'Raise' as Answer)` → `Answer Raise is not legal in SB unopened`; `({SB, unopened}, 'AA', 'x'.repeat(25) as Answer)` → `Answer xxxxxxxxxxxxxxxxxxxx... is not legal in SB unopened`; `({UTG, unopened}, 'XYz', 'check')` → the illegal-answer error, not the hand error (legality checked first); `({UTG, unopened}, 'XYz', 'raise')` → `RangeError` matching `/^Unknown hand class/`; and `({UTG, raise}, 'AA', 'raise')` (a non-drillable chart spot) returns a `Grade` without throwing (A-4).
- Verification: unit `src/core/grade/grade-advanced-rules.test.ts::illegal and unknown answers throw RangeError before any chart lookup`

### SPEC-10: Rules on synthetic cells chart v1 does not contain
- Verifies: AC#5, AC#6, AC#7
- Behaviour: Given charts built from `FULL_RING_CHART` with single cells replaced (MP unopened and BB limpers are not tier-setting spots, so 72o stays `trash` in each; asserted), When graded, Then: BB limpers 72o `{fold}` answered `check` → correct; BB limpers 72o `C*/F` (`{ action: 'call', borderline: true, alternative: 'fold' }`) answered `raise` → `{ wrong, major: true }` and `check` → correct (the collapsed alternative gives no Acceptable); MP unopened 72o `{raise}` answered `fold` → `{ wrong, major: true }`; MP unopened 72o `F*/C` answered `call` → `{ acceptable, major: false }` and `raise` → `{ wrong, major: true }`; and with the bundled chart, BTN unopened 72o answered `fold` → correct, UTG unopened AA answered `call` → `{ wrong, major: false }`.
- Verification: unit `src/core/grade/grade-advanced-rules.test.ts::synthetic cells: fold reads as Check in BB limpers, collapsed alternatives give no credit, and Major follows the fold and Trash rules`

### SPEC-11: gradeBasic rejects an unknown tier before any hand lookup
- Verifies: DoD#1
- Behaviour: Given `gradeBasic`, When called with `('XYz', 'gold' as Tier)`, Then it throws `new RangeError('Unknown tier gold')` (not the unknown-hand error). The existing four `grade-rules.test.ts` tests are unchanged and still pass after the `p` → `pickIndex` rename.
- Verification: unit `src/core/grade/grade-rules.test.ts::an unknown tier is rejected before the hand is looked up`

### SPEC-12: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:tooling` run, Then each exits 0 with zero warnings. The `npm test` runner summary reads `Test Files 27 passed (27)` and `Tests 117 passed (117)` (106 existing + 8 acceptance + 2 unit + 1 unit). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/grade/grade.ts` at 100% lines. `npm run test:tooling` passes with its pre-change count, 20 tests. Read every count from the runner summary, never from `vitest list`. **Orchestrator step**: push the branch and record the green CI run (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-13: No screen, control, request, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When the command below runs, Then the diff against base `505dddeb59334173f4743074a5c74a8f8299bd2c` lists no file under `src`, `tests`, `e2e`, `.github`, the root configs, `README.md` or `.prettierignore` other than `src/core/grade/**`, and `src/core/grade` contains no network API. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks and DoD#7 needs no README change (A-8). **Orchestrator step**: run after the build commit and record the result in the task's implementation notes. (Dry-run at base: exit 0.)
- Verification: command `test -z "$(git diff --name-only 505dddeb59334173f4743074a5c74a8f8299bd2c -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/grade')" && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/grade`

## 7. Edge cases
- Borderline cell whose alternative is Fold against a raise action (AJo UTG unopened): Acceptable, not Major — SPEC-02, SPEC-07.
- Trash hand whose cell is raise (Correct raise) or borderline with a call/raise alternative (Acceptable): never Major — SPEC-07, SPEC-10.
- Trash hand answering Fold against a raise cell: Major by the fold rule — SPEC-10.
- BB limpers: Check vs call cell Correct; Check vs raise cell Wrong not Major (bundled and synthetic Trash) — SPEC-06, SPEC-08; fold cell and collapsed `C*/F` alternative — SPEC-10.
- Illegal answer for the spot, unknown answer string, unknown hand, non-drillable spot — SPEC-09.
- Empty input, concurrency, persistence, interruption, permissions, dependency failure: N/A — typed inputs, synchronous pure code with no I/O.

## 8. Security considerations
- Trust boundary: none new. Chart cells come from `parseChart` (validated, TASK-1.2); `answer` comes from code. An
  unexpected answer string is rejected and echoed at most 20 chars (SPEC-09), as `gradeBasic` does.
- No randomness, network (SPEC-13), storage, secrets, logging or new dependency.

## 9. Non-functional
- SPEC-07 performs 23,660 gradings; target < 1 s for that test in the verbose runner output (comparable 7,943-cell
  test: 76 ms). If it exceeds 2 s, move only that test to `grade-advanced.slow.test.ts` and report it — do not
  weaken it.
- `gradeAdvanced` does constant work per call (one cell lookup, at most 11 more for `tierOf` on the Wrong path).
- Coverage: `grade.ts` 100% lines (SPEC-12).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/grade` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/grade/grade-advanced.test.ts` → SPEC-01 … SPEC-08 (acceptance). 8 tests.
  - `src/core/grade/grade-advanced-rules.test.ts` → SPEC-09, SPEC-10 (unit). 2 tests.
  - `src/core/grade/grade-rules.test.ts` → SPEC-11 (unit). +1 test.
  - Use plain `it(...)` with loops inside, not `it.each`, so the counts hold. Expected totals (confirm from runner
    summaries): `npm test` 25 + 2 = 27 files, 106 + 11 = 117 tests; `npm run test:tooling` 20 tests (unchanged).
    Run `npm run test:tooling` once before handing back: the sandbox copies `src/core`.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` are green with the counts above.
  2. Temporarily drop the Trash clause from `major`. SPEC-05, SPEC-06, SPEC-07, SPEC-10 fail. Revert.
  3. Temporarily let the Trash clause include `check`. SPEC-07 and SPEC-08 fail. Revert.
  4. Temporarily compare `answer === cell.action` instead of using `chartAnswer`. SPEC-06 and SPEC-07 fail. Revert.
  5. Temporarily mark every Wrong `fold` Major regardless of the cell. SPEC-07 fails. Revert.
  6. Temporarily remove the legality check. SPEC-09 fails. Revert.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-1.8/qa.md`.
