# Spec: TASK-1.4 — Grade a Basic tier answer

Status: READY (approved 2026-12-06 by orchestrator in autopilot; no ask items)
Task: TASK-1.4 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-004.7, REQ-007.1–REQ-007.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds a pure module, `src/core/grade/grade.ts`, that finds the boundary hands (REQ-004.7: hand classes
whose cell is borderline in at least one of the 11 tier-setting spots) and grades a Basic tier pick against the
hand's chart-derived tier (REQ-007). It returns the grade object `{ grade: 'correct' | 'acceptable' | 'wrong',
major: boolean }` that Advanced grading (TASK-1.8), feedback (E06) and answer records (TASK-1.9) will share.
Partial credit (Acceptable) is given only for a one-step miss on a boundary hand; two or more steps off is Wrong
and Major. Chart v1 has exactly 20 boundary hands, checked against a golden list in an acceptance test.

## 2. Scope
- In scope:
  - `src/core/grade/grade.ts`: `GradeLevel`, `Grade`, `isBoundaryHand`, `boundaryHands`, `gradeBasic`.
  - Tests: one acceptance file (`grade.test.ts`, AC#1–AC#7 including the 169 × 5 property test) and one unit file
    (`grade-rules.test.ts`: tier-setting spots only, synthetic charts, chart parameter, errors).
- Not doing:
  - Advanced grading (REQ-005, REQ-006): TASK-1.8. It will reuse `Grade`/`GradeLevel` from this module; this task
    adds no Advanced-specific code or placeholder.
  - Timed-out cards (REQ-008, "Wrong, not Major, answer Time-out"): belongs to the card timer stories (REQ-034,
    E04/E05). No `timedOut` helper or "Time-out" constant here.
  - The answer record (TASK-1.9), feedback text/colours (E06, REQ-021.7), accuracy (REQ-023), persistence of
    grades or choice of a storage format.
  - Any change to `src/core/tier/**` or `src/core/chart/**` (including the locked TASK-1.3 tests); `TIER_SETTING_SPOTS`
    and `TIERS` are imported, not restated or moved (task note).
  - Any UI, screen, control, e2e spec, CI job, npm script, README change or new dependency (no property-testing
    library: AC#7 is an exhaustive 845-case loop). `src/ui`, `src/main.tsx`, `index.html`, `e2e/`, `.github/`,
    `package.json`, `package-lock.json` and `README.md` stay unchanged.
  - Caching boundary hands; a slow/speed test (standing rule 1 — nothing here is speed-sensitive).
- Scope budget: files=3, lines=360   (code ~65, acceptance tests ~130, unit tests ~150)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Boundary hands and Basic grading live in a new folder `src/core/grade/` in one file `grade.ts`, which TASK-1.8 will extend with Advanced grading | yes | `src/core/**` is the pure-module folder with the lint boundary and 90% coverage threshold (`eslint.config.js:9`, `vite.config.ts:39`); one folder per concept follows `src/core/chart/` and `src/core/tier/`. Putting boundary logic in `tier.ts` would touch a finished module | `src/core/tier/boundary.ts` plus `src/core/grade/basic.ts` |
| A-2 | Grade ids are lowercase literals `'correct' \| 'acceptable' \| 'wrong'` with a boolean `major`, exactly as the task note prescribes; `Grade` is a discriminated union so `major: true` only type-checks with `grade: 'wrong'` | yes | Task note fixes the runtime shape; lowercase matches `Tier` and `ChartAction` (`src/core/tier/tier.ts:5`, `src/core/chart/chart.ts:13`). The union encodes "Correct and Acceptable are never Major" (REQ-007, TASK-1.8 description) at compile time with no runtime cost. Nothing is persisted yet | a plain `{ grade: GradeLevel; major: boolean }` interface |
| A-3 | `isBoundaryHand(hand, chart = FULL_RING_CHART)`, `boundaryHands(chart = FULL_RING_CHART)` and `gradeBasic(hand, pick, chart = FULL_RING_CHART)` take the chart as an optional last parameter | yes | Same convention as `tierOf`/`computeTiers` (TASK-1.3 A-4, `src/core/tier/tier.ts:58`, `:72`); lets unit tests use synthetic charts | separate pure + bundled wrapper functions |
| A-4 | The 20-hand golden list is a literal array in the acceptance test (in `HAND_CLASSES` order), not a separate data file | yes | 20 entries fit on a few lines and are easy to review; the list was derived independently from `src/core/chart/full-ring.expected.tsv` with `awk` (§5), not from the implementation | a `full-ring.boundary.tsv` file like the tier golden table |
| A-5 | `gradeBasic` throws `RangeError('Unknown tier <pick>')` for a pick that is not one of `TIERS` (possible only through a cast or untyped data), and propagates `RangeError('Unknown hand class <hand>')` from the chart reader | yes | `TIERS.indexOf` would otherwise return −1 and silently give a wrong distance. Same error style as `chartCell` (`src/core/chart/chart.ts:196`) | return `wrong` for an unknown pick |
| A-6 | The unit test copies the ~25-line synthetic `chartWith` helper from `src/core/tier/tier-rules.test.ts:26-48` rather than extracting a shared test helper | yes | Extracting would modify the finished TASK-1.3 test files (out of scope); duplication is test-only and small | a shared `src/core/chart/test-chart.ts` helper |
| A-7 | No README change | yes | No command, setting or user-visible behaviour changes (DoD#7); `README.md:48` already lists grading as pure logic in `src/core/` | a "Grading" README section |

## 3. Current system
- Toolchain (TASK-1.1): strict TS with `noUncheckedIndexedAccess`; Vitest runs `src/**/*.test.{ts,tsx}` in `node`
  (`vite.config.ts:20-23`); coverage thresholds 70% overall and 90% lines for `src/core/**` (`vite.config.ts:37-40`).
  Pure-module lint boundary covers `src/core/**` (`eslint.config.js:9`). `npm test` currently reports **32 passed**
  tests in 7 files (run 2026-12-06).
- Chart reader (TASK-1.2): `src/core/chart/chart.ts:15-20` → `ChartCell {action, borderline, alternative}`;
  `:22-25` → `SpotId`; `:57-66` → `CHART_SPOTS` (52); `chartCell(chart, seat, situation, hand)` (`chart.ts:187-198`)
  throws `RangeError('Unknown hand class <hand>')` (echo capped at 20 chars). `src/core/chart/full-ring.ts:13` →
  `FULL_RING_CHART`, `:16` → `readCell`. `src/core/chart/hand-class.ts:15` → `HAND_CLASSES` (169, grid order).
- Tiers (TASK-1.3): `src/core/tier/tier.ts:5` → `Tier`; `:8` → `TIERS` strongest first (Premium, Strong, Playable,
  Speculative, Trash — the step order of REQ-007); `:55` → `TIER_SETTING_SPOTS` (11 spots: UTG+1 raise, UTG/HJ/CO/BTN
  unopened, limpers UTG+1, MP, LJ, HJ, CO, BTN — exactly the spots of REQ-004.1–REQ-004.4); `:58` → `tierOf`.
- Facts from chart v1 (computed 2026-12-06 twice: with `readCell` + `TIER_SETTING_SPOTS`, and independently with
  `awk` over `src/core/chart/full-ring.expected.tsv`; both give the same 20 hands):
  - Boundary hands (20, `HAND_CLASSES` order) with tier and the tier-setting spots where borderline:
    KTs playable (UTG unopened), K9s playable (CO limpers), AQo strong (UTG+1 raise), KQo playable (LJ limpers),
    AJo strong (UTG unopened, UTG+1 limpers, MP limpers), KJo playable (HJ limpers, BTN limpers), JJ premium
    (UTG+1 raise), ATo playable (CO limpers), KTo speculative (HJ unopened), JTo speculative (CO unopened),
    K9o speculative (CO unopened), T9o speculative (BTN unopened), 98s playable (HJ unopened), K8o trash
    (BTN unopened), 88 strong (UTG+1/MP/LJ limpers), 77 strong (HJ limpers), 76s speculative (CO unopened),
    66 strong (UTG unopened), 54s speculative (BTN unopened), 22 speculative (HJ unopened).
  - By tier: premium 1 (JJ), strong 5, playable 6, speculative 7, trash 1 (K8o).
  - 22 other hands are borderline only in non-tier-setting spots and must NOT be boundary hands, e.g. QTs
    (playable; borderline only in UTG+1 **unopened**), 99 (strong; SB limpers, CO re-raise-not-mine, SB
    blind-defence-early), QJs (strong; BB limpers), 86s (trash; SB unopened). AA and 72o have no borderline cell
    in any tier-setting spot.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/tier/tier.ts` → `TIER_SETTING_SPOTS` (task note: do not restate the 11 spots), `TIERS` for step
    distance, `tierOf` for the hand's tier, `Tier` type.
  - `src/core/chart/chart.ts` → `chartCell` for every lookup; `Chart`, `SpotId` types; `parseChart`, `CHART_SPOTS`
    for synthetic test charts.
  - `src/core/chart/full-ring.ts` → `FULL_RING_CHART` default, `readCell` in tests to assert preconditions.
  - `src/core/chart/hand-class.ts` → `HAND_CLASSES` for iteration order.
  - `src/core/tier/tier-rules.test.ts:26-48` → the `chartWith(overrides)` synthetic-chart helper pattern (copy, A-6).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Step distance = `Math.abs(TIERS.indexOf(pick) - TIERS.indexOf(tierOf(hand, chart)))`. 0 → correct; 1 → acceptable if boundary else wrong (not major); ≥ 2 → wrong, major | a lookup table per tier pair | Direct transcription of REQ-007.1–REQ-007.4 using the existing tier order | no | n/a |
| D-2 | Boundary test reads only `cell.borderline` in `TIER_SETTING_SPOTS`; the cell's action and alternative are irrelevant | also require the alternative to cross a tier rule | REQ-004.7 says "borderline in at least one tier-setting spot", nothing more; the task's 20-hand count matches this reading | no | n/a |
| D-3 | AC#7 is an exhaustive loop over 169 × 5 = 845 picks in a single `it`, asserting the per-rule properties and the exact totals (169 correct, 38 acceptable, 198 wrong-not-major, 440 wrong-major); boundary membership in the test comes from the golden list, not from `isBoundaryHand` | a property-testing library (new dependency); sampling | Exhaustive is cheap (< 5 ms), deterministic, and needs no dependency (Lean CI rule) | no | n/a |
| D-4 | No caching of boundary hands: `isBoundaryHand` does at most 11 `Map` lookups | memoise per chart | Trivial cost; addable later without an interface change | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/grade/grade.ts` — grade types, boundary hands, Basic grading (create)
- `src/core/grade/grade.test.ts` — acceptance: AC#1–AC#7 (create)
- `src/core/grade/grade-rules.test.ts` — unit: tier-setting spots only, synthetic charts, chart parameter, errors (create)

### Components, interfaces and data
`src/core/grade/grade.ts` (imports only from `../chart/chart`, `../chart/full-ring`, `../chart/hand-class`,
`../tier/tier`):
```ts
export type GradeLevel = 'correct' | 'acceptable' | 'wrong';

/** One answer's grade; shared by Basic and Advanced grading, feedback and answer records. Only Wrong can be Major. */
export type Grade =
  | { readonly grade: 'correct' | 'acceptable'; readonly major: false }
  | { readonly grade: 'wrong'; readonly major: boolean };

/** True when the hand's cell is borderline in at least one of TIER_SETTING_SPOTS (REQ-004.7).
 *  Throws RangeError('Unknown hand class <hand>') via chartCell. */
export function isBoundaryHand(hand: HandClass, chart: Chart = FULL_RING_CHART): boolean;

/** Every boundary hand in HAND_CLASSES order (chart v1: 20). */
export function boundaryHands(chart: Chart = FULL_RING_CHART): readonly HandClass[];

/** Grades a Basic tier pick against tierOf(hand, chart) (REQ-007).
 *  Throws RangeError('Unknown tier <pick>') if pick is not in TIERS; RangeError('Unknown hand class <hand>') via chartCell. */
export function gradeBasic(hand: HandClass, pick: Tier, chart: Chart = FULL_RING_CHART): Grade;
```
Returned objects are plain `{ grade, major }` with exactly those two keys (so `toEqual` comparisons and later
serialisation are stable). Invariant: `major === true` ⇒ `grade === 'wrong'`.

### Rules and algorithms
```ts
isBoundaryHand = TIER_SETTING_SPOTS.some((s) => chartCell(chart, s.seat, s.situation, hand).borderline);
boundaryHands  = HAND_CLASSES.filter((h) => isBoundaryHand(h, chart));

gradeBasic:
  const p = TIERS.indexOf(pick); if (p < 0) throw new RangeError(`Unknown tier ${String(pick)}`);  // checked first
  const steps = Math.abs(p - TIERS.indexOf(tierOf(hand, chart)));
  steps === 0 → { grade: 'correct', major: false }
  steps === 1 → isBoundaryHand(hand, chart) ? { grade: 'acceptable', major: false } : { grade: 'wrong', major: false }
  otherwise   → { grade: 'wrong', major: true }
```
The unknown-tier message echoes at most 20 characters of `pick` followed by `...` if cut (same echo rule as
`chart.ts:91-94`; implement inline with `slice(0, 20)`).

Worked examples (chart v1): AA (premium) pick premium → correct; AA pick strong → steps 1, not boundary → wrong,
not major; AA pick playable → steps 2 → wrong, major. JJ (premium, boundary) pick strong → acceptable; JJ pick
playable → wrong, major. K8o (trash, boundary) pick speculative → acceptable; K8o pick playable → wrong, major.
QTs (playable, borderline only in UTG+1 unopened → not boundary) pick strong → wrong, not major.

Totals over 169 × 5 (from tier counts 6/14/21/32/96 and the 20 boundary hands): correct 169; one-step picks 236
(premium and trash hands have 1 neighbour, others 2: 6 + 28 + 42 + 64 + 96); acceptable 38 (JJ 1 + K8o 1 +
18 middle-tier boundary hands × 2); wrong-not-major 236 − 38 = 198; wrong-major 440 (6·3 + 14·2 + 21·2 + 32·2 + 96·3).

Independent derivation of the golden list (Judge can re-run from the project root):
```sh
awk -F'\t' 'NR>1 && $5=="true" && (($1=="UTG+1"&&$2=="raise")||($1=="UTG"&&$2=="unopened")||($1=="HJ"&&$2=="unopened")||($1=="CO"&&$2=="unopened")||($1=="BTN"&&$2=="unopened")||($2=="limpers"&&$1!="SB"&&$1!="BB")) {print $3}' src/core/chart/full-ring.expected.tsv | sort -u | wc -l   # → 20
```
Golden list (acceptance test literal, `HAND_CLASSES` order):
`['KTs', 'K9s', 'AQo', 'KQo', 'AJo', 'KJo', 'JJ', 'ATo', 'KTo', 'JTo', 'K9o', 'T9o', '98s', 'K8o', '88', '77', '76s', '66', '54s', '22']`

### Error handling and configuration
- Unknown hand class: `RangeError('Unknown hand class <hand>')` propagated unchanged from `chartCell`
  (`isBoundaryHand`, `gradeBasic`).
- Unknown pick (not in `TIERS`): `RangeError('Unknown tier <pick>')`, checked before any chart lookup.
- No configuration. The only data input is the chart, defaulting to `FULL_RING_CHART`.

## 6. Behaviour specification

Synthetic charts in the unit file come from a local `chartWith(overrides: [Seat, Situation, HandClass, token][])`
helper copied from `src/core/tier/tier-rules.test.ts:26-48` (all-fold chart over the 52 `CHART_SPOTS`, overrides
placed at the hand's grid index, parsed with `parseChart`).

### SPEC-01: Chart v1 has exactly the 20 golden boundary hands
- Verifies: AC#1
- Behaviour: Given chart v1 (`raw.version === 1`) and the golden list in §5, When `boundaryHands()` runs, Then it equals the golden list exactly (20 entries, `HAND_CLASSES` order); `isBoundaryHand` is `true` for JJ, 88, KQo and K8o and `false` for AA and 72o; and for every hand in `HAND_CLASSES`, `isBoundaryHand(h)` equals golden-list membership.
- Verification: acceptance `src/core/grade/grade.test.ts::chart v1 has exactly the 20 golden boundary hands, including JJ, 88 and K8o but not AA or 72o`

### SPEC-02: The hand's own tier is Correct
- Verifies: AC#2
- Behaviour: Given AA (`tierOf('AA')` is `'premium'`), When `gradeBasic('AA', 'premium')` runs, Then it returns `{ grade: 'correct', major: false }`.
- Verification: acceptance `src/core/grade/grade.test.ts::AA picked Premium is Correct and not Major`

### SPEC-03: One step away on a boundary hand is Acceptable (JJ)
- Verifies: AC#3
- Behaviour: Given JJ (premium, `isBoundaryHand('JJ')` true), When `gradeBasic('JJ', 'strong')` runs, Then it returns `{ grade: 'acceptable', major: false }`.
- Verification: acceptance `src/core/grade/grade.test.ts::JJ, a Premium boundary hand, picked Strong is Acceptable`

### SPEC-04: One step away on a boundary hand is Acceptable (K8o)
- Verifies: AC#4
- Behaviour: Given K8o (trash, `isBoundaryHand('K8o')` true), When `gradeBasic('K8o', 'speculative')` runs, Then it returns `{ grade: 'acceptable', major: false }`.
- Verification: acceptance `src/core/grade/grade.test.ts::K8o, a Trash boundary hand, picked Speculative is Acceptable`

### SPEC-05: One step away on a non-boundary hand is Wrong, not Major
- Verifies: AC#5
- Behaviour: Given AA (premium, `isBoundaryHand('AA')` false), When `gradeBasic('AA', 'strong')` runs, Then it returns `{ grade: 'wrong', major: false }`.
- Verification: acceptance `src/core/grade/grade.test.ts::AA, not a boundary hand, picked Strong is Wrong and not Major`

### SPEC-06: Two or more steps away is Wrong and Major, boundary or not
- Verifies: AC#6
- Behaviour: Given AA and JJ (both premium; JJ a boundary hand), When `gradeBasic('AA', 'playable')` and `gradeBasic('JJ', 'playable')` run, Then both return `{ grade: 'wrong', major: true }`.
- Verification: acceptance `src/core/grade/grade.test.ts::AA and boundary hand JJ picked Playable are both Wrong and Major`

### SPEC-07: Property over all 169 hands × 5 tiers
- Verifies: AC#7
- Behaviour: Given every hand in `HAND_CLASSES` and every pick in `TIERS` (845 cases), with boundary membership taken from the golden list and distance `|index(pick) − index(tierOf(hand))|`, When each is graded with `gradeBasic`, Then: each result has exactly the keys `grade` and `major`; exactly one pick per hand is `correct` and it is `tierOf(hand)`; `acceptable` occurs if and only if distance is 1 and the hand is in the golden list; `major` is `true` if and only if distance ≥ 2; every `major` result has grade `wrong`; and the totals are correct 169, acceptable 38, wrong-not-major 198, wrong-major 440.
- Verification: acceptance `src/core/grade/grade.test.ts::grading every pick for all 169 hands gives one Correct per hand, Acceptable only one step away on boundary hands, and Major exactly two or more steps away`

### SPEC-08: Borderline cells outside the tier-setting spots do not make a boundary hand
- Verifies: AC#1, AC#5
- Behaviour: Given chart v1, where the test first asserts `readCell('UTG+1', 'unopened', 'QTs').borderline`, `readCell('SB', 'limpers', '99').borderline`, `readCell('BB', 'limpers', 'QJs').borderline` and `readCell('SB', 'unopened', '86s').borderline` are all `true`, Then `isBoundaryHand` is `false` for QTs, 99, QJs and 86s; `gradeBasic('QTs', 'strong')` and `gradeBasic('99', 'premium')` return `{ grade: 'wrong', major: false }`; `gradeBasic('86s', 'speculative')` returns `{ grade: 'wrong', major: false }`. (Fails if all 52 spots, or SB/BB limpers, or UTG+1 unopened were counted.)
- Verification: unit `src/core/grade/grade-rules.test.ts::hands borderline only outside the tier-setting spots are not boundary hands and get no partial credit`

### SPEC-09: Each tier-setting spot alone makes a boundary hand; the other 41 never do
- Verifies: AC#1
- Behaviour: Given an all-fold synthetic chart, Then `isBoundaryHand('72o', chart)` is `false`. For each of the 11 `TIER_SETTING_SPOTS`, a chart whose only override is 72o `F*/R` in that spot gives `true` (11 cases). A chart with 72o `F*/R` in all 41 `CHART_SPOTS` not in `TIER_SETTING_SPOTS` gives `false`. A chart with 72o `F*/C` in UTG+1 raise gives `true` (the alternative's value does not matter).
- Verification: unit `src/core/grade/grade-rules.test.ts::a borderline cell in any one of the 11 tier-setting spots makes a boundary hand and none of the other 41 spots do`

### SPEC-10: Grading and the boundary list use the given chart
- Verifies: AC#1, AC#4, AC#5
- Behaviour: Given an all-fold synthetic chart with 72o `F*/R` in BTN unopened (72o stays trash, now a boundary hand), When graded, Then `boundaryHands(chart)` equals `['72o']`, `gradeBasic('72o', 'speculative', chart)` is `{ grade: 'acceptable', major: false }` and `gradeBasic('72o', 'playable', chart)` is `{ grade: 'wrong', major: true }`; with the plain all-fold chart, `boundaryHands(chart)` is `[]` and `gradeBasic('72o', 'speculative', chart)` is `{ grade: 'wrong', major: false }`.
- Verification: unit `src/core/grade/grade-rules.test.ts::boundaryHands and gradeBasic use the chart they are given`

### SPEC-11: Unknown hands and tiers are rejected
- Verifies: AC#7
- Behaviour: Given chart v1, When `isBoundaryHand('XYz')`, `gradeBasic('XYz', 'premium')` or `gradeBasic('', 'trash')` runs, Then each throws a `RangeError` whose message starts with `Unknown hand class`; When `gradeBasic('AA', 'gold' as Tier)` or `gradeBasic('AA', 'Premium' as Tier)` runs, Then each throws `RangeError` with message `Unknown tier gold` / `Unknown tier Premium`.
- Verification: unit `src/core/grade/grade-rules.test.ts::unknown hand classes and tiers throw RangeError`

### SPEC-12: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck` and `npm test` run, Then each exits 0 with zero warnings; `npm test` reports **43 passed** tests (32 existing + 11 new: 7 in `grade.test.ts`, 4 in `grade-rules.test.ts`); coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) and `src/core/grade/grade.ts` is at 100% lines. **Orchestrator step**: push the branch and record the green CI run id (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-13: No screen, control, request, doc or e2e change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When `git diff --name-only 476f491846893aa18ee8ba06047328ebc56e3cd8 -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json README.md src/core/chart src/core/tier` runs, Then it prints nothing; `grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/grade` finds nothing; and the existing `npm run e2e` (smoke spec with axe and the same-origin check) passes. With no new screen, control, origin or user-visible command, DoD#4/#5/#7/#8 are met trivially. **Orchestrator step**: record that in the task's implementation notes.
- Verification: command `test -z "$(git diff --name-only 476f491846893aa18ee8ba06047328ebc56e3cd8 -- src/ui src/main.tsx index.html e2e .github package.json package-lock.json README.md src/core/chart src/core/tier)" && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/grade && npm run e2e`

## 7. Edge cases
- Ends of the tier order: Premium and Trash hands have only one neighbour (JJ → Strong, K8o → Speculative):
  SPEC-03, SPEC-04, SPEC-07 (totals 38 / 198 depend on it).
- Boundary hand two+ steps off is still Major: SPEC-06 (JJ), SPEC-07, SPEC-10.
- Borderline cells in non-tier-setting spots (22 real hands, incl. SB/BB limpers and UTG+1 unopened): SPEC-08
  (real data that would fail if not skipped) and SPEC-09 (all 41 synthetic).
- A hand borderline in several tier-setting spots (AJo, 88, KJo) counts once: SPEC-01 (exact list equality).
- Unknown/empty hand class, unknown or capitalised tier id: SPEC-11.
- Timed-out cards: N/A here (REQ-008 belongs to the timer stories; see Not doing).
- Concurrency, interruption, persistence, permissions, dependency failure: N/A — static bundled data, pure
  synchronous functions, no I/O.

## 8. Security considerations
- Trust boundary: none new. Inputs are a hand-class string and a tier id from app code, plus the checksum-pinned
  bundled chart. Bad inputs fail with `RangeError`; echoes are capped at 20 characters (SPEC-11, §5).
- No network (SPEC-13), no new origin, storage, secrets, randomness or dependency.

## 9. Non-functional
- Performance: `gradeBasic` does at most 22 `Map` lookups; the 845-case property test runs in well under 50 ms.
  No speed test (standing rule 1).
- Coverage: `src/core/**` ≥ 90% lines; `grade.ts` 100% (SPEC-12).
- Bundle: no app code imports the module yet, so the bundle is unchanged.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. Judge end to end with `npm test -- src/core/grade` and the scenario below.
- New tests (path → SPEC ids):
  - `src/core/grade/grade.test.ts` → SPEC-01 … SPEC-07 (7 tests, acceptance)
  - `src/core/grade/grade-rules.test.ts` → SPEC-08 … SPEC-11 (4 tests, unit)
  - Expected `npm test` total: 43 passed (32 existing + 11 new; SPEC-12). Use plain `it(...)` cases with loops
    inside, not `it.each`, so the count holds.
- End-to-end scenario for the Judge:
  1. Run the §5 `awk` command; it prints 20, and the hands equal the golden list in `grade.test.ts`.
  2. `npm test -- src/core/grade` is green with 11 tests.
  3. Temporarily change `isBoundaryHand` to scan `CHART_SPOTS` instead of `TIER_SETTING_SPOTS`; SPEC-01, SPEC-07,
     SPEC-08 and SPEC-09 fail. Revert.
  4. Temporarily make distance-1 always Acceptable; SPEC-05, SPEC-07 and SPEC-08 fail. Revert.
  5. `npm run lint && npm run typecheck && npm test && npm run e2e` are green.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-1.4/qa.md`.
