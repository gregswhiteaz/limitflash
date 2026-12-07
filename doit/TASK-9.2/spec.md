# Spec: TASK-9.2 — Earn the Apprentice and Regular ranks

Status: READY (approved 2026-12-07)
Task: TASK-9.2 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-031.1, REQ-031.2, REQ-031.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Adds a pure rank module that computes the current readiness rank (Novice, Apprentice or Regular) from the stored
answer history. The rank rules are data: each rank has a list of conditions, and one evaluation returns every
condition's current value, so E09-S07 can list them later. Progress shows the current rank. It is derived on
render from `StoredAnswersContext`, so it is re-evaluated after every answer. Nothing new is stored.

## 2. Scope
- In scope:
  - New pure module `src/core/rank/rank.ts`: rank ids and names, `RANK_RULES` as data, `evaluateRank` and `rankOf`.
  - `src/core/mastery/mastery.ts`: export the existing Advanced-card selector as `isAdvancedCard`, so TASK-9.11 changes
    one selector (its Notes). Mastery behaviour does not change.
  - `src/ui/Progress.tsx`: the rank section (Q-1).
  - README: one sentence in the Progress paragraph.
- Not doing (owner in brackets):
  - Solid and Casino-ready [TASK-9.3]. Best rank and any rank storage [TASK-9.8]. Next-rank condition rows
    [TASK-9.9]. Rank on Home [TASK-9.7]. Rank change in the deck summary [TASK-9.10]. Focus answers in the rank
    [TASK-9.11]. Reset [TASK-9.12].
  - A rank-up notice anywhere (Q-2).
  - Any change to `countedAnswers`, `accuracy.ts`, `level.ts`, storage, the record format, dependencies, npm
    scripts or CI. No new e2e file. No change to `e2e/layout-sweep.spec.ts` (A-3).
  - Any edit to the locked `src/ui/Progress.acceptance.test.tsx` [TASK-9.1]. None is needed (§10).
- Scope budget: files=8, lines=750

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | An accuracy condition is measured over the pool's last ≤ N counted cards. It does not also require N cards. With no cards (ratio null) it is not met. Apprentice's "at least 100 Basic cards" is its own condition. | yes | Matches the REQ-031 wording. Regular can't be met with < 100 Advanced cards anyway: level 3 needs 50 level-1 and 50 level-2 cards (task text), and no Focus records exist yet. | Add a full-window check to every accuracy condition. |
| A-2 | "Apprentice met" inside Regular means the Apprentice rule's conditions are all met. It does not mean the current rank. The rules are nested, so the two agree. | yes | REQ-031.3 wording, and AC#8. | Compare with the current rank. |
| A-3 | No layout-sweep change. The rank line is plain text with no control. It renders ("Current rank: Novice") inside the existing TASK-9.1 state "Progress with seeded history" (`e2e/layout-sweep.spec.ts:1523`). That state already checks axe, the request origin, 44 px targets and horizontal scroll at 320–1440. | yes | Lean CI, and sweep changes must be additive. | Append a "Progress at Regular" state, which seeds 300 records. |
| A-4 | The Advanced pool for the rank is the counted `mode: 'advanced'` records with a spot. This is the same as mastery's "Advanced overall" (`src/core/mastery/mastery.ts:31,35`). Focus records are left out until TASK-9.11. "Levels 1 to 3 unlocked" uses `newestUnlockedLevel` unchanged (`src/core/level/level.ts:78`), which already counts Focus records (`level.ts:64`). | yes | Task text: "Focus answers in the rank" is E09-S11. Levels must agree with the Progress levels list. | Count Focus now. |

## 3. Current system
- React 19 + Vite + TypeScript. Tests use vitest, with happy-dom per file via `// @vitest-environment happy-dom`.
  Coverage: `src/core/**` ≥ 90% lines, overall ≥ 70% (`npm test` = `vitest run --coverage`).
- Accuracy: `accuracyOf` (`src/core/accuracy/accuracy.ts:23`) counts a time-out as Wrong (`:28`). Its `ratio` is
  unrounded and null with no cards (`:16-17,43`), and it documents "Rank thresholds compare this". `formatPercent`
  rounds half up (`:48`). For example, 1699/2000 shows "85.0%".
- Counted filter: `countedAnswers` (`src/core/record/counted-answers.ts:16`) drops retry and lesson records. Its doc
  names rank as a user (`:13`).
- Levels: `newestUnlockedLevel(history)` (`src/core/level/level.ts:78`) replays `levelUnlocks` (`:57`) over the full
  history and applies `countedAnswers` itself (`:63`). `LevelAnswer` (`:36`) = mode, spot, grade, timedOut?, retry?.
  An `AnswerRecord` fits it.
- Progress (`src/ui/Progress.tsx:8-50`) has these parts: h1, two notices (`:15-16`), h2 "Mastery" + table, h2
  "Levels" + list. It reads `StoredAnswersContext` (`:9`) and memoizes on the answers array.
  `StoredProgressProvider.recordAnswer` appends each stored answer to that array (`src/ui/stored-progress.tsx:53-55`).
- Locked Progress tests (`src/ui/Progress.acceptance.test.tsx`, TASK-9.1) assert these: h1 list `['Progress']`
  (`:182`), the notices via `toContain` (`:212-213`), rows via `tr[data-category]`, and levels via
  `li[data-level]`. A new h2 + paragraph matches none of these selectors, so no re-pin is needed.
- Deck-play test pattern: `playBasic`/`seedsOf`/`settle`/`Probe` (`src/ui/level-unlocked.acceptance.test.tsx:65-110,195`).
  `Date.now` is mocked (`src/ui/deck-drill.acceptance.test.tsx:44`). BasicDrill builds its deck with
  `buildBasicDeck({ size, schedules, now, seed })` from the provider's schedules (`src/ui/BasicDrill.tsx:96-99`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/accuracy/accuracy.ts:23` `accuracyOf` → counts, time-outs and the raw `ratio`.
  - `src/core/record/counted-answers.ts:16` `countedAnswers` → the one counted filter.
  - `src/core/level/level.ts:78` `newestUnlockedLevel` → "levels 1 to 3 unlocked" (built on `levelUnlocks`).
  - `src/core/mastery/mastery.ts:31` `advancedSpot` → export as `isAdvancedCard` and use it in mastery and rank.
  - `src/ui/stored-progress.tsx:33` `StoredProgressProvider`, `src/storage/memory-store.ts` `createMemoryProgressStore`.
  - `src/core/record/answer-record.ts` `buildAnswerRecord` and the record-builder helpers' pattern in
    `src/ui/Progress.acceptance.test.tsx:68-121` (copy it into the new test file; the locked file can't be imported from).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | How the rank shows on Progress. See Q-1. | see Q-1 | Open: user-visible text and layout | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Rank-up notice. See Q-2. | see Q-2 | Open: user-visible UX | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | Rank persistence. See Q-3. | see Q-3 | Open: persisted data | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-4 | Rank rules are data (`RANK_RULES`). Each rule is rank + conditions. `evaluateRank` returns, per rule, `met` and each condition's value. `rankOf` is the highest rule met, or Novice. | Hard-coded if-chain | Task Notes: E09-S07 lists each condition with its current value from the same evaluation. | no | n/a (task text) |
| D-5 | Threshold test: `ratio !== null && ratio >= percent / 100`, on the raw `Accuracy.ratio`. It never uses `formatPercent`. | Integer `100·credited ≥ percent·answered` | Caller and `accuracy.ts:16` say to compare the ratio. Both sides are correctly rounded quotients of integers, so an exact tie (85/100 vs 85/100) gives equal doubles. | no | n/a |
| D-6 | Export `isAdvancedCard` from `mastery.ts` and use it in both mastery and rank (A-4). | Duplicate the predicate in rank.ts | TASK-9.11 Notes: "Change the shared 'Advanced answers' selector once". | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/rank/rank.ts` — new, pure: `RankId`, `RANK_NAMES`, `RankCondition`, `RANK_RULES`, `evaluateRank`, `rankOf`, `meetsPercent`
- `src/core/rank/rank.acceptance.test.ts` — new: AC#2–AC#4, AC#6–AC#8 over `rankOf`
- `src/core/rank/rank.test.ts` — new unit tests: threshold edges, rule data, evaluation values
- `src/core/mastery/mastery.ts` — export `isAdvancedCard` (rename of the private `advancedSpot` use; same behaviour)
- `src/ui/Progress.tsx` — rank section (Q-1)
- `src/ui/Progress.rank.acceptance.test.tsx` — new (happy-dom): AC#1, AC#5, Regular on Progress
- `README.md` — one sentence on the rank in the Progress paragraph (`README.md:214-221`)

### Components, interfaces and data
```ts
// src/core/rank/rank.ts
export type RankId = 'novice' | 'apprentice' | 'regular';       // TASK-9.3 appends 'solid' | 'casino-ready'
export const RANKS: readonly RankId[] = ['novice', 'apprentice', 'regular'];   // ascending
export const RANK_NAMES: Readonly<Record<RankId, string>>;      // 'Novice', 'Apprentice', 'Regular'
export type RankAnswer = LevelAnswer;                            // an AnswerRecord fits
export type RankPool = 'basic' | 'advanced';                     // basic: mode 'basic'; advanced: isAdvancedCard
export type RankCondition =
  | { readonly kind: 'rule'; readonly rank: RankId }                                  // "Apprentice met"
  | { readonly kind: 'answered'; readonly pool: RankPool; readonly min: number }      // counted pool cards ≥ min
  | { readonly kind: 'accuracy'; readonly pool: RankPool; readonly window: number; readonly percent: number }
  | { readonly kind: 'levels'; readonly through: Level };                             // newestUnlockedLevel ≥ through
export interface RankRule { readonly rank: Exclude<RankId, 'novice'>; readonly conditions: readonly RankCondition[] }
export const RANK_RULES: readonly RankRule[] = [
  { rank: 'apprentice', conditions: [
      { kind: 'accuracy', pool: 'basic', window: 100, percent: 85 },
      { kind: 'answered', pool: 'basic', min: 100 } ] },
  { rank: 'regular', conditions: [
      { kind: 'rule', rank: 'apprentice' },
      { kind: 'levels', through: 3 },
      { kind: 'accuracy', pool: 'advanced', window: 100, percent: 85 } ] },
];
/** value: rule → boolean; answered → card count; accuracy → Accuracy over the window; levels → newest unlocked level. */
export type ConditionResult =
  | { readonly condition: Extract<RankCondition, { kind: 'rule' }>; readonly met: boolean; readonly value: boolean }
  | { readonly condition: Extract<RankCondition, { kind: 'answered' }>; readonly met: boolean; readonly value: number }
  | { readonly condition: Extract<RankCondition, { kind: 'accuracy' }>; readonly met: boolean; readonly value: Accuracy }
  | { readonly condition: Extract<RankCondition, { kind: 'levels' }>; readonly met: boolean; readonly value: Level };
export interface RuleResult { readonly rank: RankId; readonly met: boolean; readonly conditions: readonly ConditionResult[] }
export interface RankEvaluation { readonly rank: RankId; readonly rules: readonly RuleResult[] }
/** True when acc.ratio is non-null and ≥ percent/100 (raw ratio, never the rounded figure). */
export function meetsPercent(acc: Accuracy, percent: number): boolean;
/** One pass over the counted history (oldest first, input untouched). rank = last met rule's rank, else 'novice'. */
export function evaluateRank(history: Iterable<RankAnswer>): RankEvaluation;
export function rankOf(history: Iterable<RankAnswer>): RankId;   // evaluateRank(history).rank
```
- Invariants: `RANK_RULES` is in ascending rank order. A `rule` condition names only an earlier rule, so it is
  read from the results already built. A rule is met when every condition is met.
- `mastery.ts`: `export const isAdvancedCard = (a: MasteryAnswer): boolean => a.mode === 'advanced' && a.spot !== null;`
  Its doc comment says TASK-9.11 widens it to Focus. The mastery categories keep their behaviour.
- `Progress()` adds `const rank = useMemo(() => rankOf(answers), [answers]);` and renders the Q-1 markup between
  the notices and h2 "Mastery".

### Rules and algorithms
- `counted = countedAnswers(history)`; `pool('basic') = counted.filter(a => a.mode === 'basic')`;
  `pool('advanced') = counted.filter(isAdvancedCard)`; `newest = newestUnlockedLevel(history)`.
- accuracy: `value = accuracyOf(pool.slice(-window))`, `met = meetsPercent(value, percent)`. answered:
  `value = pool.length`, `met = value >= min`. levels: `value = newest`, `met = newest >= through`. rule: `value = met =`
  that rule's `met`.
- Worked examples:
  - 80 Correct + 5 Acceptable + 15 Wrong Basic gives 85/100, so Apprentice. With 84 it is Novice.
  - 50 Wrong, then 85 C / 15 W: the window is the last 100, 85/100, so Apprentice.
  - 99 Correct: answered 99 < 100, so Novice.
  - 1699/2000 shows "85.0%" but `meetsPercent` is false.
  - Regular: 100 Basic Correct + 50 UTG unopened Correct + 50 CO limpers Correct (levels [1,2,3]) + 100 BTN raise
    with 85 Correct gives Regular. With 84 it is Apprentice. 100 Basic Correct + 100 UTG unopened Correct gives
    levels [1,2], so Apprentice.

### Error handling and configuration
- The history passed `isAnswerRecord`, so `accuracyOf`/`levelOf` RangeErrors cannot fire. They propagate unchanged
  if they do. No new errors, settings or storage.

## 6. Behaviour specification

### SPEC-01: Fresh install shows Novice on Progress
- Verifies: AC#1
- Behaviour: Given no stored answers, When Progress opens (`/#/progress`, `<App />`), Then the rank element reads
  "Novice". It is placed as Q-1 decides, after the two notices and before the h2 "Mastery". The only h1 is still
  "Progress".
- Verification: acceptance `src/ui/Progress.rank.acceptance.test.tsx::a fresh install shows the rank Novice on Progress`

### SPEC-02: Apprentice at 85.0% of the last 100 Basic cards
- Verifies: AC#2, DoD#1
- Behaviour: Given 100 counted Basic answers: 80 Correct, 5 Acceptable and 15 Wrong (one Wrong is a time-out),
  When `rankOf` runs, Then it is 'apprentice'. Given 84 Correct or Acceptable of 100, Then it is 'novice'.
- Verification: acceptance `src/core/rank/rank.acceptance.test.ts::Apprentice needs 85 of the last 100 Basic cards`

### SPEC-03: Apprentice needs 100 Basic cards
- Verifies: AC#3, DoD#1
- Behaviour: Given 99 Basic answers all Correct, When `rankOf` runs, Then it is 'novice'. Given one more Correct,
  Then it is 'apprentice'.
- Verification: acceptance `src/core/rank/rank.acceptance.test.ts::99 Correct Basic answers stay Novice`

### SPEC-04: Only the last 100 Basic cards count
- Verifies: AC#4
- Behaviour: Given 150 Basic answers, the earliest 50 Wrong, then 85 Correct and 15 Wrong, When `rankOf` runs, Then
  it is 'apprentice'.
- Verification: acceptance `src/core/rank/rank.acceptance.test.ts::the earliest 50 of 150 Basic answers fall out of the window`

### SPEC-05: Rank is re-evaluated straight after a deck answer
- Verifies: AC#5
- Behaviour: Given a `StoredProgressProvider` with 99 Basic Correct records (deck `old`) and empty schedules, and
  rendering `<Probe /><BasicDrill seeds={seedsOf(B)} /><Progress />`, Then Progress reads "Novice". When the learner
  clicks the correct tier (`TIER_NAMES[tierOf(card.hand)]`) for the first card of
  `buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: B })` and the store settles, Then the session
  answers have length 100, `rankOf(session.answers)` is 'apprentice', and Progress reads "Apprentice" without
  navigating. `Date.now` is mocked to T.
- Verification: acceptance `src/ui/Progress.rank.acceptance.test.tsx::the 100th Correct Basic answer in a deck makes the rank Apprentice at once`

### SPEC-06: Retry and lesson answers are left out
- Verifies: AC#6
- Behaviour: Given 100 Basic deck answers (16 Wrong, then 84 Correct), then 5 retry-flagged Basic Correct and 5
  lesson-mode Basic Correct, When `rankOf` runs, Then it is 'novice'. If they were counted, the window would read
  94/100.
- Verification: acceptance `src/core/rank/rank.acceptance.test.ts::retry and lesson answers never lift the rank`

### SPEC-07: Regular needs Apprentice, level 3 and 85.0% of the last 100 Advanced cards
- Verifies: AC#7, DoD#1
- Behaviour: Let B100 = 100 Basic Correct and L3 = 50 UTG unopened Correct, then 50 CO limpers Correct. The test
  asserts `unlockedLevels` is [1,2,3]. Given B100 + L3 + 100 BTN raise answers with 85 Correct (15 Wrong), When
  `rankOf` runs, Then 'regular'. With 84 Correct, Then 'apprentice'. Given B100 + 100 UTG unopened Correct, the test
  asserts `unlockedLevels` is [1,2] and the Advanced window is 100/100, Then 'apprentice'. The test ends with
  `}, 30_000);`.
- Verification: acceptance `src/core/rank/rank.acceptance.test.ts::Regular needs Apprentice, levels 1 to 3 and 85 of the last 100 Advanced cards`

### SPEC-08: Regular without Apprentice is Novice
- Verifies: AC#8, DoD#1
- Behaviour: Given 99 Basic Correct + L3 + 100 BTN raise Correct (levels [1,2,3], Advanced 100/100), When `rankOf`
  runs, Then 'novice'.
- Verification: acceptance `src/core/rank/rank.acceptance.test.ts::levels and Advanced accuracy without Apprentice stay Novice`

### SPEC-09: Rule data, evaluation values and threshold edges
- Verifies: DoD#1, DoD#4
- Behaviour: Given hand-built `{ mode, spot, grade, timedOut?, retry? }` histories, When the rank functions run, Then:
  - `RANK_RULES` equals the §5 data. `RANKS`/`RANK_NAMES` give "Novice", "Apprentice", "Regular".
  - `meetsPercent`: 849/1000 → false, 850/1000 → true, 1699/2000 → false while `formatPercent` gives "85.0%",
    85/100 → true, 84/100 → false, and empty → false.
  - `evaluateRank([])` gives rank 'novice'. The Apprentice accuracy value has `ratio: null` and `met: false`.
    answered is 0. levels is 1. Regular's rule condition is false.
  - For SPEC-07's 85 history, `evaluateRank` reports, for Regular: rule true, levels 3 true, accuracy
    `{ answered: 100, correct: 85, … }` true.
  - The Basic pool ignores Advanced records, and the Advanced pool ignores Basic, Focus and null-spot advanced
    records.
  - A `timedOut: true` record graded 'correct' counts as Wrong.
  - Level 3 locked vs unlocked flips Regular. The 99/100 Basic count flips Apprentice.
  - The input array is unchanged.
  - `rankOf(h) === evaluateRank(h).rank`.

  Heavy loops end with `}, 30_000);`.
- Verification: unit `src/core/rank/rank.test.ts::rank rules evaluate each condition with its value at every threshold edge`

### SPEC-10: Shared Advanced selector keeps mastery unchanged
- Verifies: DoD#2
- Behaviour: Given `isAdvancedCard`, Then it is true for `{mode:'advanced', spot}` and false for basic, focus,
  lesson and null-spot advanced records. When the existing mastery and Progress suites run, Then they pass unchanged.
- Verification: unit `src/core/rank/rank.test.ts::isAdvancedCard selects counted Advanced cards with a spot`

### SPEC-11: Regular shows on Progress
- Verifies: AC#7, DoD#2
- Behaviour: Given SPEC-07's 85 history built as valid `AnswerRecord`s, When Progress opens, Then the rank reads
  "Regular", the h1 list is `['Progress']`, and the 12 mastery rows are still present. The test ends with
  `}, 30_000);`.
- Verification: acceptance `src/ui/Progress.rank.acceptance.test.tsx::Progress shows Regular for a Regular history`

### SPEC-12: Progress still passes the layout sweep
- Verifies: DoD#5, DoD#6, DoD#7, DoD#9
- Behaviour: Given the built app with the rank section, When the existing sweep state "Progress with seeded
  history" runs, Then axe reports 0 violations, only the app origin is requested, "Back to Home" is at least 44×44,
  and nothing scrolls horizontally at 320, 375, 768, 1024 and 1440. The rank section adds no control. The sweep
  file is not edited (A-3).
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with seeded history"`

### SPEC-13: Quality gates
- Verifies: DoD#2, DoD#3, DoD#4
- Behaviour: When the full suite, lint and typecheck run, Then all pass with 0 warnings, with `src/core/**` ≥ 90% lines
  and overall ≥ 70%. `src/ui/Progress.acceptance.test.tsx` is unchanged.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-14: README documents the rank
- Verifies: DoD#8
- Behaviour: Given the README Progress paragraph, Then it states that Progress shows the current rank (Novice,
  Apprentice or Regular), computed from counted answers after every answer. It gives the Apprentice and Regular
  rules with the 85.0% raw-ratio thresholds, and says that Solid and Casino-ready come in TASK-9.3.
- Verification: command `grep -n "Apprentice" README.md`

## 7. Edge cases
- Empty history → Novice, with a null ratio not met (SPEC-01, SPEC-09). Boundaries: 84/85 of 100, 99/100 cards,
  level 3 locked/unlocked, and a rounded 85.0% that is not met (SPEC-02, 03, 07, 08, 09).
- More than 100 pool cards → window (SPEC-04). Time-outs → Wrong (SPEC-02, SPEC-09). Retry, lesson, Focus and
  null-spot records (SPEC-06, SPEC-09).
- Rank drops when the rule stops being met: this falls out of recomputing (SPEC-07, 84 case). The best rank is
  TASK-9.8.
- Corrupt records: N/A. StorageGate rejects any non-`isAnswerRecord` value. Concurrency: N/A, read-only derivation.

## 8. Security considerations
- No new trust boundary: the input is the validated stored history. React escapes the text. No new dependency,
  request, storage write or randomness.

## 9. Non-functional
- `evaluateRank` is O(n) over the history. It is memoized on the answers array, so one pass runs per answer.
- Progress keeps no horizontal scroll at 320–1440 px and 0 axe violations (SPEC-12).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open Home → Progress (rank "Novice"); play Basic decks until 100 Basic cards, then reopen Progress
- New tests: `src/core/rank/rank.acceptance.test.ts` → SPEC-02–04, 06–08. `src/core/rank/rank.test.ts` → SPEC-09, 10.
  `src/ui/Progress.rank.acceptance.test.tsx` → SPEC-01, 05, 11.
- Re-pins: none. The locked `src/ui/Progress.acceptance.test.tsx` [TASK-9.1] only selects the h1, `tr[data-category]`,
  `li[data-level]` and `toContain` notice text (`:182,193,212-213,280`). An added h2 "Rank" and a paragraph change
  none of these, and no assertion is dropped. The Home-list tests don't render Progress content. If the builder
  finds a failing locked test, it stops and reports it. It does not edit the test.
- End-to-end scenario for the Judge: run `npm run dev` and open Progress. The rank reads "Novice" between the
  notices and "Mastery". Play five 20-card Basic decks with mostly correct answers. Progress then reads
  "Apprentice" if at least 85 of the last 100 counted Basic cards were Correct or Acceptable, and "Novice"
  otherwise. Narrow the window to 320 px: there is no horizontal scroll.

## 11. Open questions
None — Q-1..Q-3 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.2/qa.md`.
