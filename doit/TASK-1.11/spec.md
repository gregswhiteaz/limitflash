# Spec: TASK-1.11 — Compute accuracy with its Acceptable count

Status: READY (approved 2026-12-06)
Task: TASK-1.11 · Parent/epic: TASK-1 (Trust every answer to the chart) · Requirements: REQ-009 (REQ-009.1–.4) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure module `src/core/accuracy/accuracy.ts`. It counts a list of graded answers into an
`Accuracy` value: answered, Correct, Acceptable and Wrong counts, plus the unrounded ratio
(Correct + Acceptable) / answered. A time-out counts as an answered Wrong card. It also formats the value as a
one-decimal percentage, rounded half away from zero with exact integer arithmetic, always with the Acceptable count
beside it, and "—" when nothing has been answered. There is no UI. The deck summary (TASK-7.4), Progress mastery
(TASK-9.1) and rank (TASK-9.2/9.3) all use this one computation. Rank compares the raw `ratio`, so rounding never
decides a rank.

## 2. Scope
- In scope:
  - `src/core/accuracy/accuracy.ts`: `GradedAnswer`, `Accuracy`, `accuracyOf(answers)`, `formatPercent(acc)`,
    `formatAcceptable(acc)`, `formatAccuracy(acc)`.
  - `src/core/accuracy/accuracy.test.ts`: acceptance tests for AC#1–AC#5 (5 tests).
  - `src/core/accuracy/accuracy-rules.test.ts`: unit tests for rounding, the raw ratio, input shapes and errors
    (4 tests).
- Not doing (owner in brackets):
  - Showing accuracy anywhere: deck summary [TASK-7.4], Progress mastery and "based on N cards" [TASK-9.1], rank
    and its thresholds [TASK-9.2, TASK-9.3], level unlock at 90% [TASK-5.6], next-rank conditions [TASK-9.x].
  - Choosing which answers count (last 50/100/200, excluding retry and lesson records, by mode or category): the
    callers' selector [TASK-7.5 counted-answers selector, TASK-9.1, TASK-3.12]. This module counts whatever list it is
    given.
  - Producing time-outs: the time-out record (grade Wrong, not Major, answer "Time-out", timed-out flag) [TASK-1.9];
    the timer [TASK-10.4]; "Time's up" feedback [TASK-6.8]. No `'timeout'` value is added to `Grade`/`GradeLevel`.
  - Major counts and the Correct/Acceptable/Wrong/Major table of the summary [TASK-7.4]. `Accuracy` carries the
    Correct/Acceptable/Wrong counts it needs anyway, but no Major count.
  - A threshold helper (`meetsAccuracy`) or rank logic [TASK-9.2].
  - Any UI, route, screen, CSS, e2e, CI, npm script, lint/vite/playwright config, README or tooling change. No new
    dependency. No change to any existing file under `src/` or `tests/`. No slow test.
- Scope budget: files=3, lines=260   (accuracy.ts ~75; accuracy.test.ts ~70; accuracy-rules.test.ts ~100)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Module is `src/core/accuracy/accuracy.ts` in a new `accuracy` folder, with `accuracy.test.ts` (acceptance) and `accuracy-rules.test.ts` (unit) | yes | One concept per folder with `<name>.test.ts` + `<name>-rules.test.ts`, as in `src/core/grade/`, `src/core/tier/`, `src/core/seat/`. `src/core/**` gets the pure-module lint rule and the 90% coverage threshold | Add to `src/core/grade/grade.ts` |
| A-2 | Input is a list (any `Iterable`) of `GradedAnswer = { readonly grade: GradeLevel; readonly timedOut?: boolean }`. A `Grade` object (`src/core/grade/grade.ts:9-11`) fits structurally, and so does the TASK-1.9 answer record if it names its fields `grade` and `timedOut` | yes | E07 and E09 compute from stored answer records (TASK-7.4 Notes; TASK-9.1), so they can pass the selected records straight in without mapping. Counts-only input would make every caller write the same tally loop | Counts input `{correct, acceptable, wrong, timedOut}`; a list of `GradeLevel \| 'timeout'` strings |
| A-3 | An answer with `timedOut: true` counts as answered Wrong whatever its `grade` says. With `timedOut` absent or `false`, `grade` alone decides | yes | REQ-009.2 says time-outs count as Wrong. TASK-1.9 already records a time-out as grade Wrong, so the flag changes nothing for real records. It makes AC#3 hold even if a caller passes a time-out with another grade | Ignore `timedOut` and trust `grade` |
| A-4 | `ratio` is `(correct + acceptable) / answered` as a plain JS number, or `null` when `answered` is 0 | yes | "Keep the raw ratio" (task Notes). IEEE division is correctly rounded, so for realistic counts `ratio >= 0.85` gives the same answer as the exact fraction (SPEC-07 pins 85/100, 84/100, 190/200, 189/200, 45/50). `null` makes callers handle the empty case and rules out a misleading 0 | `NaN`; `0`; also exposing `credited` |
| A-5 | Counts are written as plain integers with no thousands separator (`String(n)`): "1 Acceptable", "1234 Acceptable" | yes | Accuracy windows are at most 200 cards (REQ-031.5), so counts stay small | `toLocaleString()` |
| A-6 | Three formatters: `formatPercent` ("95.0%" / "—"), `formatAcceptable` ("1 Acceptable"), and `formatAccuracy`, which joins them (Q-1, Q-2). Screens that style the two parts separately use the first two, and everything else uses `formatAccuracy` | yes | Keeps one source for each string while leaving layout to the UI stories | One `formatAccuracy` only |
| A-7 | An unknown `grade` value (for example a corrupt stored record) throws `RangeError('Unknown grade <value>')`, with the value cut to 20 characters plus `...` | yes | Same fail-closed style and echo limit as `gradeBasic` (`src/core/grade/grade.ts:13,34-38`). Silently skipping or counting it would change accuracy without anyone noticing | Count it as Wrong; skip it |
| A-8 | No README change (DoD#7) | yes | Nothing a user or developer runs or sees changes. README "Pure modules" (`README.md:72-74`) already covers `src/core/` | A line under "Pure modules" |

## 3. Current system
- Grades: `GradeLevel = 'correct' | 'acceptable' | 'wrong'` (`src/core/grade/grade.ts:6`). `Grade` is a
  discriminated union `{grade, major}` (`src/core/grade/grade.ts:9-11`). **No time-out grade exists.** TASK-1.4
  left time-outs to the timer stories on purpose (`doit/TASK-1.4/story-doc.md`, "Clarifications"). Ownership:
  TASK-1.9 builds the record (REQ-008.1: Wrong, not Major, answer "Time-out", timed-out flag; TASK-1.9 AC#5/#6), and
  TASK-10.4 runs the timer (AC#4/#5). So a time-out reaches accuracy as `grade: 'wrong'` plus a timed-out flag.
- Fixed strings in the requirements and ACs (no question needed):
  - Percent: one decimal, `%` with no space, including "100.0%" and "0.0%" (AC#1, AC#2; REQ-009.1,
    `dreams/limit-flash/requirements.md:180`).
  - Acceptable count: "<n> Acceptable", the same word for every n: "1 Acceptable" (AC#1), "0 Acceptable" (AC#5,
    TASK-9.1 AC#4), "2 Acceptable" (TASK-7.4 AC#1, TASK-9.1 AC#3).
  - Empty: "—", U+2014 EM DASH (REQ-009.4, `dreams/limit-flash/requirements.md:183`; AC#4). The UI already uses
    U+2014 in "Wrong — Major" (`src/ui/Feedback.tsx:21`).
  - Rounding: half away from zero, one decimal (task Notes).
- Consumers: TASK-7.4 (summary "85.0%" with "2 Acceptable", computed from the deck's answer records); TASK-9.1
  (mastery "94.0%" with "2 Acceptable", "75.0%" with "0 Acceptable", "100.0%", "0.0%"); TASK-9.2 ("compare the raw
  ratio with the threshold, never the rounded figure"; thresholds 85.0/90.0/95.0% over 100/200 cards, REQ-031.2–.5,
  `dreams/limit-flash/requirements.md:568-571`); TASK-5.6 (90% unlock).
- Naming pattern: lower-case ids and `*_NAMES` text records in core (`src/core/tier/tier.ts:5-16`,
  `src/core/answer/answer.ts:4-15`). The label formatter `seatLabel` writes `"<seat> (<group>)"`
  (`doit/TASK-1.10/spec.md`, D-1/A-3), which is the reason for the Q-1 recommendation.
- Tests: Vitest `node` environment; `src/**/*.test.{ts,tsx}` run in `npm test` (`vite.config.ts:20-23`). Coverage
  thresholds are 70% lines overall and 90% for `src/core/**` (`vite.config.ts:39-42`). `src/core/**` is lint-pure
  (`eslint.config.js:9`). Baseline on HEAD `cc98e6b` from the `npm test` runner summary, run 2026-12-06:
  `Test Files 23 passed (23)`, `Tests 97 passed (97)`. Tooling baseline: 20 tests (from the `npm run test:tooling`
  runner summary, per the orchestrator; never count with `vitest list`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/grade/grade.ts:6` → `GradeLevel` (import the type; do not redefine the three levels).
  - `src/core/grade/grade.ts:13,34-38` → the 20-character echo pattern for the RangeError message (copy the pattern;
    `ECHO_CHARS` is not exported, and exporting it would change a finished file).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Exported API as in §5: `GradedAnswer`, `Accuracy {answered, correct, acceptable, wrong, ratio}`, `accuracyOf`, `formatPercent`, `formatAcceptable`, `formatAccuracy` | Counts-in API; one formatter only; a class | E07/E09 pass records in directly (A-2). `ratio` serves rank thresholds (A-4). The split formatters serve layout (A-6) | no (internal module API, nothing persisted) | n/a |
| D-2 | Rounding uses exact integer arithmetic: `tenths = floor((2000·credited + answered) / (2·answered))`, done with `%` so no float rounding is involved | `(ratio*100).toFixed(1)` (gives 28.7% for 23/80, should be 28.8%); `Math.round(ratio*1000)/10` (gives 50.2% for 201/400, should be 50.3%) | Exact for every count up to `Number.MAX_SAFE_INTEGER / 2000`. Accuracy is never negative, so half up is the same as half away from zero | no | n/a |
| D-3 | `formatAccuracy` joins as `"<percent> (<n> Acceptable)"`, e.g. `"95.0% (1 Acceptable)"` | middle dot `"95.0% · 1 Acceptable"`; comma `"95.0%, 1 Acceptable"`; no joined string | Matches the `"UTG+1 (Early)"` label style (TASK-1.10 D-1) | yes (user-visible text) | Q-1 (auto-accepted in autopilot, recommended option; not a user decision) |
| D-4 | With zero answered cards `formatAccuracy` is `"— (0 Acceptable)"`; `formatPercent` alone is `"—"` | `"—"` alone, dropping the count | AC#4 (`formatPercent` shows "—") and AC#5 / REQ-009.3 (count always beside) both hold literally | yes (user-visible text) | Q-2 (auto-accepted in autopilot, recommended option; not a user decision) |

## 5. Design

### Files to create / modify
- `src/core/accuracy/accuracy.ts` — create: input/result types, counting, ratio, formatters.
- `src/core/accuracy/accuracy.test.ts` — create: SPEC-01..05 (acceptance).
- `src/core/accuracy/accuracy-rules.test.ts` — create: SPEC-06..09 (unit).

### Components, interfaces and data
`src/core/accuracy/accuracy.ts` (pure; imports only the type `GradeLevel` from `../grade/grade`):
```ts
/** One answered card as accuracy reads it. A Grade or an answer record fits. */
export interface GradedAnswer {
  readonly grade: GradeLevel;
  /** True when the answer timer ran out: counts as answered Wrong (REQ-009.2). */
  readonly timedOut?: boolean;
}

/** Counts over a set of answered cards. correct + acceptable + wrong === answered. */
export interface Accuracy {
  readonly answered: number;
  readonly correct: number;
  readonly acceptable: number;
  readonly wrong: number; // time-outs included
  /** (correct + acceptable) / answered, unrounded; null when answered is 0. Rank thresholds compare this. */
  readonly ratio: number | null;
}

/** Counts answers (REQ-009). Throws RangeError('Unknown grade <value>') for a grade outside GradeLevel. */
export function accuracyOf(answers: Iterable<GradedAnswer>): Accuracy;

/** "95.0%": one decimal, half away from zero (REQ-009.1); "—" when answered is 0 (REQ-009.4). */
export function formatPercent(acc: Accuracy): string;

/** "<acceptable> Acceptable", e.g. "1 Acceptable", "0 Acceptable" (REQ-009.3). */
export function formatAcceptable(acc: Accuracy): string;

/** Percentage with the Acceptable count beside it (REQ-009.3), e.g. "95.0% (1 Acceptable)" (Q-1, Q-2). */
export function formatAccuracy(acc: Accuracy): string;
```

### Rules and algorithms
- `accuracyOf`: for each answer, if `timedOut === true`, count it Wrong; otherwise count it by `grade`. A `grade`
  outside `'correct' | 'acceptable' | 'wrong'` throws (A-7). `answered` = the number of answers.
  `ratio = answered === 0 ? null : (correct + acceptable) / answered`.
- `formatPercent`: if `answered === 0` → `'—'` (U+2014). Otherwise, with `c = correct + acceptable` and
  `a = answered`: `N = 2000*c + a`, `D = 2*a`, `tenths = (N - N % D) / D` (= floor(1000·c/a + ½), half away from
  zero because c/a ≥ 0). Text: `` `${Math.trunc(tenths / 10)}.${tenths % 10}%` ``.
- `formatAcceptable`: `` `${acc.acceptable} Acceptable` `` (A-5).
- `formatAccuracy` (D-3, D-4): `` `${formatPercent(acc)} (${formatAcceptable(acc)})` ``, for
  every input including empty → `"— (0 Acceptable)"`.
- Worked examples (c of a → `formatPercent`):

  | c / a | exact % | text | note |
  |---|---|---|---|
  | 19 / 20 | 95 | `95.0%` | AC#1, AC#3 |
  | 2 / 3 | 66.666… | `66.7%` | AC#2 |
  | 1 / 1 | 100 | `100.0%` | AC#2 |
  | 0 / 5 | 0 | `0.0%` | AC#2 |
  | 1 / 8 | 12.5 | `12.5%` | exact, no rounding |
  | 1 / 16 | 6.25 | `6.3%` | half → away from zero |
  | 3 / 16 | 18.75 | `18.8%` | half |
  | 1 / 80 | 1.25 | `1.3%` | half |
  | 23 / 80 | 28.75 | `28.8%` | `toFixed(1)` gives 28.7 |
  | 201 / 400 | 50.25 | `50.3%` | `Math.round(r*1000)/10` gives 50.2 |
  | 1 / 6 | 16.666… | `16.7%` | |
  | 1899 / 2000 | 94.95 | `95.0%` | text rounds up; `ratio` 0.9495 < 0.95 |

### Error handling and configuration
- `RangeError('Unknown grade <value>')` from `accuracyOf`, where `<value>` is `String(grade)` cut to its first 20
  characters plus `...` when longer (A-7). No other errors. No config.

## 6. Behaviour specification

### SPEC-01: 18 Correct, 1 Acceptable, 1 Wrong is 95.0% with "1 Acceptable"
- Verifies: AC#1
- Behaviour: Given 18 `{grade:'correct'}`, 1 `{grade:'acceptable'}` and 1 `{grade:'wrong'}` answers, When `accuracyOf` runs and the result is formatted, Then the result is `{answered: 20, correct: 18, acceptable: 1, wrong: 1, ratio: 0.95}`, `formatPercent` is `"95.0%"`, `formatAcceptable` is `"1 Acceptable"`, and `formatAccuracy` is exactly `"95.0% (1 Acceptable)"` (D-3, Q-1).
- Verification: acceptance `src/core/accuracy/accuracy.test.ts::18 Correct, 1 Acceptable and 1 Wrong show 95.0% with 1 Acceptable`

### SPEC-02: Percentages for 2 of 3, 1 of 1 and 0 of 5
- Verifies: AC#2
- Behaviour: Given 2 Correct + 1 Wrong, When formatted, Then `formatPercent` is `"66.7%"`; given 1 Correct of 1, Then `"100.0%"`; given 0 Correct of 5 (5 Wrong), Then `"0.0%"`.
- Verification: acceptance `src/core/accuracy/accuracy.test.ts::2 of 3 shows 66.7%, 1 of 1 shows 100.0% and 0 of 5 shows 0.0%`

### SPEC-03: A time-out counts as an answered Wrong card
- Verifies: AC#3
- Behaviour: Given 19 `{grade:'correct'}` answers and 1 time-out `{grade:'wrong', timedOut:true}`, When `accuracyOf` runs, Then `answered` is 20, `wrong` is 1, `ratio` is 0.95 and `formatPercent` is `"95.0%"`. And given 19 Correct plus a time-out passed as `{grade:'correct', timedOut:true}`, Then the result is the same (`wrong` 1, `"95.0%"`).
- Verification: acceptance `src/core/accuracy/accuracy.test.ts::a time-out counts as an answered Wrong card`

### SPEC-04: Zero answered cards shows "—"
- Verifies: AC#4
- Behaviour: Given an empty list, When `accuracyOf` runs and the result is formatted, Then the result is `{answered: 0, correct: 0, acceptable: 0, wrong: 0, ratio: null}`, `formatPercent` is `"—"` (exactly the one character U+2014), and `formatAccuracy` is exactly `"— (0 Acceptable)"` (U+2014, a space, then `(0 Acceptable)`; D-4, Q-2).
- Verification: acceptance `src/core/accuracy/accuracy.test.ts::zero answered cards show an em dash`

### SPEC-05: The Acceptable count is always beside the percentage
- Verifies: AC#5, AC#1
- Behaviour: Given each of these answer sets: 3 Correct (none Acceptable), 18C/1A/1W, 2 Acceptable + 1 Wrong, 1 time-out only, When `formatAccuracy` runs, Then it equals the exact text `` `${formatPercent(acc)} (${formatAcceptable(acc)})` `` with `formatAcceptable` giving `"0 Acceptable"`, `"1 Acceptable"`, `"2 Acceptable"` and `"0 Acceptable"`, so the text reads `"100.0% (0 Acceptable)"`, `"95.0% (1 Acceptable)"`, `"66.7% (2 Acceptable)"` and `"0.0% (0 Acceptable)"` (D-3).
- Verification: acceptance `src/core/accuracy/accuracy.test.ts::the Acceptable count is always shown beside the percentage`

### SPEC-06: Rounding is exact and half away from zero
- Verifies: AC#2
- Behaviour: Given c Correct and a − c Wrong answers, When `formatPercent` runs, Then for (c, a) = (1, 8) → `"12.5%"`, (1, 16) → `"6.3%"`, (3, 16) → `"18.8%"`, (1, 80) → `"1.3%"`, (23, 80) → `"28.8%"`, (201, 400) → `"50.3%"`, (1, 6) → `"16.7%"`, (1, 3) → `"33.3%"`, (1899, 2000) → `"95.0%"`. And for every a from 1 to 400 and every c from 0 to a, the text equals the integer-only reference `floor((2000c + a) / 2a)` written as `<tenths/10>.<tenths%10>%` (computed in the test with BigInt).
- Verification: unit `src/core/accuracy/accuracy-rules.test.ts::rounds to one decimal, half away from zero, exactly`

### SPEC-07: The raw ratio is kept unrounded for thresholds
- Verifies: AC#1, AC#3
- Behaviour: Given 1899 Correct and 101 Wrong, When `accuracyOf` runs, Then `ratio` is `1899 / 2000` (0.9495), `ratio >= 0.95` is false, while `formatPercent` is `"95.0%"`. Given 2 Correct + 1 Wrong, Then `ratio === 2 / 3`. Threshold edges: 85 credited of 100 → `ratio >= 0.85` true; 84 of 100 → false; 190 of 200 → `ratio >= 0.95` true; 189 of 200 → false; 45 of 50 → `ratio >= 0.9` true. Credited answers mix Correct and Acceptable (for example 80 Correct + 5 Acceptable of 100 → `ratio` 0.85).
- Verification: unit `src/core/accuracy/accuracy-rules.test.ts::keeps the raw ratio unrounded for rank thresholds`

### SPEC-08: Accepts Grade objects, records and any iterable
- Verifies: AC#1, AC#3
- Behaviour: Given `Grade` objects `[{grade:'correct', major:false}, {grade:'acceptable', major:false}, {grade:'wrong', major:true}]`, When `accuracyOf` runs, Then the counts are 1/1/1 and `answered` 3. Given record-like objects with extra fields (`{grade:'wrong', major:false, answer:'Time-out', timedOut:true}`, `{grade:'correct', timedOut:false}`), Then they count as Wrong and Correct. Given a generator that yields 2 Correct and 2 Wrong, Then `answered` 4 and `formatPercent` `"50.0%"`. `correct + acceptable + wrong === answered` holds in every case.
- Verification: unit `src/core/accuracy/accuracy-rules.test.ts::accepts grades, answer records and any iterable`

### SPEC-09: An unknown grade throws a RangeError
- Verifies: AC#5
- Behaviour: Given `[{grade:'correct'}, {grade:'timeout'}]` (cast), When `accuracyOf` runs, Then it throws a `RangeError` with message `"Unknown grade timeout"`; given a grade of 25 `x` characters, Then the message is `"Unknown grade " + 'x'.repeat(20) + "..."`.
- Verification: unit `src/core/accuracy/accuracy-rules.test.ts::rejects an unknown grade`

### SPEC-10: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:tooling` run, Then each exits 0 with zero warnings. The `npm test` runner summary reads `Test Files 25 passed (25)` and `Tests 106 passed (106)` (23 files / 97 tests existing + 2 files / 9 tests new). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/accuracy/accuracy.ts` at 100% lines. `npm run test:tooling` passes with its pre-change count of 20 tests. Read every count from the runner summary, never from `vitest list`. **Orchestrator step**: push the branch and record the green CI run (the builder cannot push).
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-11: No screen, control, request, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch, When the command below runs after the build commit, Then the diff against base `cc98e6bb8d50b56b1f86b4a1a944f0e04ebb49b9` lists no file under `src`, `tests`, `e2e`, `.github`, the root configs, `README.md` or `.prettierignore` other than `src/core/accuracy/**`. The module file exists, and `src/core/accuracy` contains no network API. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks, and DoD#7 needs no README change (A-8). **Orchestrator step**: run after the build commit and record the result in the task's implementation notes. (Dry-run on HEAD `cc98e6b` before the build: the diff part passes and `test -f` fails, as expected.)
- Verification: command `test -z "$(git diff --name-only cc98e6bb8d50b56b1f86b4a1a944f0e04ebb49b9 -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/accuracy')" && test -f src/core/accuracy/accuracy.ts && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/accuracy`

## 7. Edge cases
- Zero answered: SPEC-04 (`"—"`, `ratio` null).
- All Correct / all Wrong boundaries ("100.0%", "0.0%"): SPEC-02.
- Exact halves at the second decimal, and float traps (23/80, 201/400): SPEC-06.
- Rounded text that crosses a threshold while the ratio does not (1899/2000): SPEC-07.
- Time-out flagged with a non-Wrong grade: SPEC-03.
- Extra fields on records, any iterable (generator, Set, array): SPEC-08.
- Corrupt grade value from storage: SPEC-09.
- Duplicates: each list element is one answered card; duplicates count again by design (the caller selects).
- Concurrency, persistence, interruption, permissions, dependency failure: N/A. The code is synchronous and pure,
  with no I/O.
- Huge counts: exact up to `Number.MAX_SAFE_INTEGER / 2000` (≈ 4.5 × 10¹²) answers; real windows are ≤ 200.

## 8. Security considerations
- Trust boundary: later callers may pass records read from on-device storage (E02). An unknown grade fails closed
  with a RangeError whose echo is limited to 20 characters (SPEC-09). Counting is linear in the input; there is no
  recursion or regex.
- No randomness, network (SPEC-11), secrets, logging or new dependency. The output is plain text; screens render it
  through React, which escapes it.

## 9. Non-functional
- O(n) single pass. All new tests together run well under 100 ms, including the 80,600-case loop in SPEC-06
  (a ≤ 400). No slow test.
- Coverage: `accuracy.ts` 100% lines (SPEC-10).
- Bundle: nothing in `src/ui` imports the module yet.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/accuracy` and the
  scenario below.
- New tests (path → SPEC ids):
  - `src/core/accuracy/accuracy.test.ts` → SPEC-01..05 (acceptance). 5 tests.
  - `src/core/accuracy/accuracy-rules.test.ts` → SPEC-06..09 (unit). 4 tests.
  - Use plain `it(...)` with loops or literal arrays inside, not `it.each`, so the counts hold. Build answer lists
    with a small local helper (for example `answers(correct, acceptable, wrong)`) inside each test file. Expected
    totals (confirm from runner summaries): `npm test` 23 + 2 = 25 files and 97 + 9 = 106 tests;
    `npm run test:tooling` 20 tests (unchanged). Run `npm run test:tooling` once before handing back, because its
    sandbox copies `src/core`.
  - Acceptance tests assert the exact `formatAccuracy` literals `"95.0% (1 Acceptable)"` (SPEC-01, SPEC-05) and
    `"— (0 Acceptable)"` (SPEC-04), per D-3/D-4.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` are green with the counts above.
  2. Temporarily replace the rounding with `(ratio * 100).toFixed(1) + '%'`. SPEC-06 fails (23/80). Revert.
  3. Temporarily replace it with `(Math.round(ratio * 1000) / 10).toFixed(1) + '%'`. SPEC-06 fails (201/400).
     Revert.
  4. Temporarily make `accuracyOf` ignore `timedOut`. SPEC-03 (second case) and SPEC-08 fail. Revert.
  5. Temporarily count only Correct as credited. SPEC-01, SPEC-05 and SPEC-07 fail. Revert.
  6. Temporarily round `ratio` to one decimal place. SPEC-07 fails. Revert.

## 11. Open questions
None. Q-1 and Q-2 were auto-accepted in autopilot with the recommended options (see D-3, D-4 and
`doit/TASK-1.11/qa.md`); the user did not answer them.

## 12. Clarifications log
See `doit/TASK-1.11/qa.md`.
