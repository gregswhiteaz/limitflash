# Spec: TASK-9.3 — Reach the Solid and Casino-ready ranks

Status: READY (approved 2026-12-07)
Task: TASK-9.3 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-031.4, REQ-031.5 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Extends TASK-9.2's rank module with the Solid and Casino-ready rules, as data in `RANK_RULES`. Two new condition
kinds are added: situation coverage over the last N Advanced cards, and no Major error in the last N. Progress
already renders `RANK_NAMES[rankOf(answers)]` in `strong[data-part="rank"]` (`src/ui/Progress.tsx:14,22`), so the
new ranks show there without a UI change. Nothing new is stored.

## 2. Scope
- In scope:
  - `src/core/rank/rank.ts`: `RankId`/`RANKS`/`RANK_NAMES` gain `solid` and `casino-ready`. `RankAnswer` gains an
    optional `major`. Two condition kinds (`situations`, `no-major`) and two rules.
  - `src/core/rank/rank.test.ts` [unit, TASK-9.2]: four additive re-pins (§10) and one new unit test.
  - New acceptance tests: `src/core/rank/rank-casino-ready.acceptance.test.ts` and
    `src/ui/Progress.casino-ready.acceptance.test.tsx`.
  - README: the Progress rank sentence.
- Not doing (owner in brackets):
  - Best rank and the `highestRank` slot [TASK-9.8]. Next-rank condition rows [TASK-9.9]. Rank on Home [TASK-9.7].
    Rank change in the deck summary [TASK-9.10]. Focus answers in the rank [TASK-9.11].
  - Any change to `src/ui/Progress.tsx`, `mastery.ts`, `level.ts`, `accuracy.ts`, `counted-answers.ts`, grading,
    the record format, storage, dependencies, npm scripts or CI. No new e2e file and no layout-sweep change (A-3).
  - Any edit to the locked `src/core/rank/rank.acceptance.test.ts` or `src/ui/Progress.rank.acceptance.test.tsx`
    [TASK-9.2]. Neither needs one (§10).
- Scope budget: files=5, lines=550

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Like TASK-9.2 A-1, every window is the Advanced pool's last ≤ N counted cards, with no "full N" check. An empty `no-major` window has 0 Majors, so it is met. An empty `situations` window holds none of the 8, so it is not met. | yes | Same semantics as the shipped accuracy condition. Without Focus records (no Focus UI ships yet), level 6 needs 250 Advanced cards (task Notes), so the window is always full. | Add a full-window check. |
| A-2 | A Major error is a pool card with `major === true`. Time-outs are stored `grade: 'wrong', major: false` (`src/core/record/answer-record.ts:135,151,153`, REQ-008.1), so a time-out is Wrong in accuracy but never Major. | yes | The record field is the single source. `Grade` allows Major only on Wrong (`src/core/grade/grade.ts:9-12`). | Also require `grade === 'wrong'`. |
| A-3 | No layout-sweep change. Progress markup is unchanged. Only the rank word can now be longer ("Casino-ready"), as plain text in an existing paragraph. The existing state "Progress with seeded history" (`e2e/layout-sweep.spec.ts:1523`) still covers the screen. | yes | Lean CI. No new control or screen state. | Append a "Progress at Casino-ready" sweep state. |
| A-4 | The situations required are `SITUATIONS` (`src/core/chart/chart.ts:42-51`). All 8 are drillable: `DRILLABLE_SPOTS` drops only 5 UTG/UTG+1 spots (`src/core/deal/advanced-deal.ts:19-26`). The rule data lists the 8 ids literally, in that order. | yes | Matches REQ-031.5's list exactly. | Derive from `DRILLABLE_SPOTS`. |

## 3. Current system
- React 19 + Vite + TS. vitest, with happy-dom per file. `npm test` = `vitest run --coverage`, with
  `src/core/**` ≥ 90% lines and overall ≥ 70%.
- Rank (`src/core/rank/rank.ts`):
  - `RankCondition` union (`:22-34`), `RANK_RULES` (`:42-58`), `ConditionResult` (`:61-81`).
  - `evaluateRank` (`:101-136`) builds `pools` from `countedAnswers`. `advanced` is `isAdvancedCard`, so retry and
    lesson records are already excluded (`src/core/record/counted-answers.ts:10-12`).
  - Its `evaluate` switch is exhaustive over `kind`. A `rule` condition reads the earlier rule results.
  - `rankOf` = last met rule (`:135`).
- Levels: `newestUnlockedLevel` (`src/core/level/level.ts:78`) replays `levelUnlocks` (`:57-75`). A level unlocks
  when the newest level's last 50 counted Advanced/Focus cards are ≥ 90%. Levels never re-lock.
  `LEVEL_SITUATIONS` (`:9-16`): level 5 = re-raise and re-raise-not-mine, level 6 = blind-defence-early and
  blind-defence. Reaching level 6 means passing levels 1–5, which takes 250 cards.
- Major: `AnswerRecord.major` (`answer-record.ts:49`). Set by `gradeAdvanced`, e.g. folding a raise cell is Major
  (`grade.ts:93-95`). A time-out is never Major (A-2). `LevelAnswer` has no `major` field (`level.ts:36-41`).
- Time-out → Wrong in accuracy (`src/core/accuracy/accuracy.ts:28`).
- Progress needs no change: it reads `RANK_NAMES[rank]` (`src/ui/Progress.tsx:22`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/rank/rank.ts` `evaluateRank`/`meetsPercent`/pools → add switch cases only.
  - `src/core/chart/chart.ts:42` `SITUATIONS` → situation order for the `situations` value.
  - `src/core/level/level.ts` `unlockedLevels` → test assertions that a fixture reaches levels [1..5] or [1..6].
  - `src/ui/Progress.rank.acceptance.test.tsx:40-121` → copy the `mount`/`record`/`advanced`/`basicCorrect`
    helpers into the new UI test. A locked file can't be imported from.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | New kinds: `{ kind: 'situations', window, situations }` over the Advanced pool, and `{ kind: 'no-major', pool, window }`. | One generic predicate kind; hard-coded checks in `evaluateRank` | Rules stay data. E09-S07 can show each value (present situations; Major count). | no | n/a (caller brief, TASK-9.2 D-4) |
| D-2 | `RankAnswer` becomes `LevelAnswer & { readonly major?: boolean }`. It stays optional, so the locked TASK-9.2 fixtures (no `major`) still type-check and count as not Major. An `AnswerRecord` fits. | Required `major` | Required `major` would break the locked tests' compilation. | no | n/a |
| D-3 | Solid = [rule regular, levels through 6, accuracy advanced 200 @ 90]. Casino-ready = [rule solid, accuracy advanced 200 @ 95, situations 200 × 8, no-major advanced 100]. | — | REQ-031.4/.5 verbatim, raw-ratio via `meetsPercent`. | no | n/a (requirements) |

## 5. Design

### Files to create / modify
- `src/core/rank/rank.ts` — Solid and Casino-ready ids, names, condition kinds, rules
- `src/core/rank/rank.test.ts` — four additive re-pins (§10) and the new unit test (SPEC-07)
- `src/core/rank/rank-casino-ready.acceptance.test.ts` — new: AC#1, AC#2, AC#3 (rank), AC#4–AC#6
- `src/ui/Progress.casino-ready.acceptance.test.tsx` — new (happy-dom): AC#3 on Progress
- `README.md` — Progress rank sentence (`README.md:221-224`)

### Components, interfaces and data
```ts
export type RankId = 'novice' | 'apprentice' | 'regular' | 'solid' | 'casino-ready';
export const RANKS = ['novice', 'apprentice', 'regular', 'solid', 'casino-ready'];   // ascending
// RANK_NAMES adds solid: 'Solid', 'casino-ready': 'Casino-ready'
export interface RankAnswer extends LevelAnswer { readonly major?: boolean }       // Major iff major === true
export type RankCondition = /* existing four */
  /** Each listed situation appears among the Advanced pool's last ≤ window counted cards. */
  | { readonly kind: 'situations'; readonly window: number; readonly situations: readonly Situation[] }
  /** No Major error among the pool's last ≤ window counted cards. */
  | { readonly kind: 'no-major'; readonly pool: RankPool; readonly window: number };
// RANK_RULES appends:
  { rank: 'solid', conditions: [
      { kind: 'rule', rank: 'regular' },
      { kind: 'levels', through: 6 },
      { kind: 'accuracy', pool: 'advanced', window: 200, percent: 90 } ] },
  { rank: 'casino-ready', conditions: [
      { kind: 'rule', rank: 'solid' },
      { kind: 'accuracy', pool: 'advanced', window: 200, percent: 95 },
      { kind: 'situations', window: 200, situations: ['unopened', 'limpers', 'raise', 'raise-and-calls',
          're-raise', 're-raise-not-mine', 'blind-defence-early', 'blind-defence'] },
      { kind: 'no-major', pool: 'advanced', window: 100 } ] },
// ConditionResult adds:
  | { condition: Extract<…, { kind: 'situations' }>; met: boolean; value: readonly Situation[] } // present, in `situations` order
  | { condition: Extract<…, { kind: 'no-major' }>; met: boolean; value: number }                 // Major count
```
- Existing rules, kinds and results are unchanged. `RANK_RULES[0..1]` stay byte-identical.
- Update the header comment to REQ-031.1–.5.

### Rules and algorithms
- situations: `seen = new Set(pools.advanced.slice(-window).map(a => a.spot!.situation))`.
  `value = condition.situations.filter(s => seen.has(s))`, `met = value.length === condition.situations.length`.
  Every Advanced pool card has a non-null spot (`isAdvancedCard`).
- no-major: `value = pools[pool].slice(-window).filter(a => a.major === true).length`, `met = value === 0`.
- Worked examples. Let L6 = 50 Correct each of UTG unopened, CO limpers, BTN raise, BTN raise-and-calls, BTN
  re-raise (newest level 6). B100 = 100 Basic Correct. W(…) is a 200-card window that cycles through the 8 situations
  (seats UTG, CO, BTN, BTN, BTN, BTN, BB, BB), 25 each.
  - B100 + L6 + W with 20 Wrong in its first 100: 180/200, last 100 = 100/100. Result: Solid. With 21 Wrong: Regular.
  - B100 + L6 + W with 10 non-Major Wrong in its first 100: 190/200, so Casino-ready. With 11: Solid.
  - The single Major at window index 100 (the 100th most recent) gives Solid. At index 99 (the 101st) it gives
    Casino-ready.
  - B100 + L6 + 200 Correct with all 20 Wrong in the last 100: Solid's numbers hold (180/200), but Regular fails
    (80/100). Result: Apprentice.

### Error handling and configuration
- None new. Inputs are validated stored records, and `levelOf` RangeErrors propagate as before.

## 6. Behaviour specification
Pure-test histories are hand-built `RankAnswer`s. Each fixture asserts `unlockedLevels` before the rank.

### SPEC-01: Solid at 90.0% of the last 200 Advanced cards
- Verifies: AC#1, DoD#1
- Behaviour: Given B100 + L6 (levels [1..6]) + a 200-card window over the 8 situations, with 180 Correct and 20 Wrong
  in its first 100. The last 100 are Correct, so Regular is met. When `rankOf` runs, Then it is 'solid'. With 179
  Correct (21 Wrong in the first 100), Then it is 'regular'. Ends with `}, 30_000);`.
- Verification: acceptance `src/core/rank/rank-casino-ready.acceptance.test.ts::Solid needs all 6 levels and 180 of the last 200 Advanced cards`

### SPEC-02: Five levels stay Regular
- Verifies: AC#2, DoD#1
- Behaviour: Given B100 + 50 Correct each of UTG unopened, CO limpers, BTN raise and BTN raise-and-calls (levels
  [1..5]), then 200 Correct cards from levels 1–4 only (levels stay [1..5]), When `rankOf` runs, Then it is 'regular'.
  The Solid `levels` condition reports `{ met: false, value: 5 }`, and its accuracy condition is met. When 50
  Correct BTN re-raise cards are appended (levels [1..6]), Then it is 'solid'. Ends with `}, 30_000);`.
- Verification: acceptance `src/core/rank/rank-casino-ready.acceptance.test.ts::five unlocked levels stay Regular even at 100%`

### SPEC-03: Casino-ready at 95.0%
- Verifies: AC#3, DoD#1
- Behaviour: Given B100 + L6 + a window holding all 8 situations, with 190 Correct and 10 non-Major Wrong in its
  first 100, and no Major, When `rankOf` runs, Then it is 'casino-ready'. With 189 Correct (11 Wrong), Then it is
  'solid'. One of the Wrong cards is a time-out (`timedOut: true`, `major: false`), and it still counts as Wrong.
  Ends with `}, 30_000);`.
- Verification: acceptance `src/core/rank/rank-casino-ready.acceptance.test.ts::Casino-ready needs 190 of the last 200 Advanced cards`

### SPEC-04: A missing situation stays Solid
- Verifies: AC#4, DoD#1
- Behaviour: Given B100 + L6 + a 200-card window over 7 situations (no blind-defence-early), with 196 Correct and 4
  non-Major Wrong, When `rankOf` runs, Then it is 'solid'. The `situations` value has length 7 and lacks
  'blind-defence-early'. When one window card is swapped for a BB blind-defence-early Correct card (8/8), Then it
  is 'casino-ready'. Ends with `}, 30_000);`.
- Verification: acceptance `src/core/rank/rank-casino-ready.acceptance.test.ts::seven of the eight situations stay Solid`

### SPEC-05: Major at the 100th vs 101st most recent Advanced card
- Verifies: AC#5, DoD#1
- Behaviour: Given B100 + L6 + a window over all 8 situations with 196 Correct, 3 non-Major Wrong (in its first 50)
  and one Major Wrong (`grade: 'wrong', major: true`). When the Major is the 100th most recent Advanced card, Then
  the rank is 'solid' and the `no-major` value is 1. When it is the 101st most recent, Then it is 'casino-ready'
  and the value is 0. Ends with `}, 30_000);`.
- Verification: acceptance `src/core/rank/rank-casino-ready.acceptance.test.ts::a Major error counts only in the last 100 Advanced cards`

### SPEC-06: Retry-flagged Major is ignored
- Verifies: AC#6
- Behaviour: Given SPEC-03's 190 Casino-ready history plus a retry-flagged Major Advanced answer appended last, When
  `rankOf` runs, Then it is 'casino-ready'. The same answer without `retry` gives 'solid', which proves it would
  count.
- Verification: acceptance `src/core/rank/rank-casino-ready.acceptance.test.ts::a retry-flagged Major never blocks Casino-ready`

### SPEC-07: New rule data and condition values
- Verifies: DoD#1, DoD#4
- Behaviour: When the rank functions run on hand-built histories, Then:
  - `RANK_RULES[2..3]` equal the §5 data. `RANK_NAMES` gives "Solid" and "Casino-ready".
  - `evaluateRank([])`: Solid has `levels` value 1. Casino-ready has `situations` `{ met: false, value: [] }` and
    `no-major` `{ met: true, value: 0 }`.
  - `no-major` ignores a Basic Major (`mode: 'basic', major: true`), Focus, null-spot and lesson records, and
    `timedOut` records stored with `major: false`.
  - A `situations` value is in `SITUATIONS` order, whatever order the cards came in.
  - Solid's numbers hold while Regular fails (B100 + L6 + 180 Correct with the 20 Wrong in the last 100), so the
    rank is 'apprentice'.
  - The input is unchanged. `rankOf(h) === evaluateRank(h).rank` for each fixture.

  Ends with `}, 30_000);`.
- Verification: unit `src/core/rank/rank.test.ts::Solid and Casino-ready conditions report their values`

### SPEC-08: Progress shows Casino-ready
- Verifies: AC#3, DoD#2
- Behaviour: Given valid `AnswerRecord`s built with `buildAnswerRecord` (AA hands), in this order: 100 Basic Correct,
  L6, then 200 Advanced Correct cycling the 8 spots of §5, When `<App />` opens `/#/progress` inside a
  `StoredProgressProvider`, Then `strong[data-part="rank"]` reads "Casino-ready". When a Major record (BTN raise, AA,
  answer `fold`, asserted `major === true`) is appended last, Then it reads "Solid". Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/Progress.casino-ready.acceptance.test.tsx::Progress shows Casino-ready and drops to Solid after a Major error`

### SPEC-09: Progress still passes the layout sweep
- Verifies: DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given the built app, When the existing state "Progress with seeded history" runs, Then axe reports 0
  violations, only the app origin is requested, controls are ≥ 44×44, and there is no horizontal scroll at
  320–1440. No markup or sweep change (A-3).
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with seeded history"`

### SPEC-10: Quality gates and locked tests
- Verifies: DoD#2, DoD#3, DoD#4
- Behaviour: When the suite, lint and typecheck run, Then all pass with 0 warnings and coverage holds. Both locked
  TASK-9.2 acceptance files are byte-identical. `rank.test.ts` keeps every existing assertion (only the §10
  re-pins).
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-11: README documents Solid and Casino-ready
- Verifies: DoD#8
- Behaviour: The README Progress paragraph lists the five ranks and states the Solid and Casino-ready rules: levels,
  the 90.0%/95.0% figures over the last 200 Advanced cards, all 8 situations, and no Major error in the last 100.
  It no longer says "come in TASK-9.3".
- Verification: command `grep -n "Casino-ready" README.md`

## 7. Edge cases
- Boundaries: 179/180 and 189/190 of 200, 5/6 levels, 7/8 situations, Major at 100th/101st (SPEC-01–05).
- Time-out: Wrong but not Major (SPEC-03, SPEC-07). Retry and lesson records excluded (SPEC-06, SPEC-07).
- Nested failure: Solid's numbers met while Regular is not (SPEC-07). Empty history (SPEC-07).
- Fewer than 200 Advanced cards with level 6: cannot occur without Focus records (A-1). TASK-9.11 owns Focus.
- Corrupt records and concurrency: N/A, as in TASK-9.2. StorageGate validates, and the rank is a read-only
  derivation.

## 8. Security considerations
N/A. No new input, request, storage, dependency or randomness. The input is the validated stored history, and
React escapes the rank text.

## 9. Non-functional
`evaluateRank` stays O(n), with two extra slices of ≤ 200 cards. It is memoized per answers array in Progress.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open Home → Progress (rank line under "Rank")
- New tests: `src/core/rank/rank-casino-ready.acceptance.test.ts` → SPEC-01–06. `src/core/rank/rank.test.ts` →
  SPEC-07. `src/ui/Progress.casino-ready.acceptance.test.tsx` → SPEC-08.
- Re-pins (owner TASK-9.2, `src/core/rank/rank.test.ts::rank rules evaluate each condition with its value at every threshold edge`).
  All are additive: no assertion is removed and the existing entries stay as they are.
  1. `expect(RANK_RULES).toEqual([...])` appends the §5 `solid` and `casino-ready` entries after the two existing ones.
  2. `expect(RANKS.map((r) => RANK_NAMES[r])).toEqual([...])` becomes
     `['Novice', 'Apprentice', 'Regular', 'Solid', 'Casino-ready']`.
  3. `expect(empty.rules.map((r) => r.met)).toEqual([false, false])` becomes `[false, false, false, false]`.
  4. `expect(evaluation.rules.map(...)).toEqual([...])` appends `{ rank: 'solid', met: false }` and
     `{ rank: 'casino-ready', met: false }`. The `regular` fixture reaches only level 4.
  - No other change is needed. The locked `rank.acceptance.test.ts` reads `rules[0]`/`rules[1]` by index and
    `rankOf` on histories below level 6. The locked `Progress.rank.acceptance.test.tsx` histories also stay below
    level 6, so they still give Novice/Apprentice/Regular. If a locked test fails, the builder stops and reports it.
- Slow checks: none added. The heavy tests end with `}, 30_000);`.
- End-to-end scenario for the Judge: run `npm test -- src/core/rank src/ui/Progress.casino-ready`. Then run
  `npm run dev`, open Progress: it reads "Current rank: Novice", the layout is unchanged, and there is no
  horizontal scroll at 320 px.

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-9.3/qa.md`.
