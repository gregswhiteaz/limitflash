# Spec: TASK-5.6 — Unlock the next situation level at 90% accuracy on the newest level

Status: READY (no questions; autopilot 2026-12-06)
Task: TASK-5.6 · Parent/epic: TASK-5 (Drill Advanced: make the play) · Requirements: REQ-019 (REQ-019.1–.5; .6 is TASK-7.8) (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This task adds the pure module `src/core/level/level.ts`. It holds the six situation levels (1 unopened;
2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and
blind-defence) and computes which levels are unlocked from the answer history. It replays the Advanced and Focus
answer records in order. Each time the last 50 answered cards in the newest unlocked level reach 90.0% (Correct +
Acceptable, time-outs Wrong), the next level unlocks. The highest level reached is kept, so a level never locks
again, and an empty history (fresh install or after a progress reset) gives level 1 only. There is no UI and no
storage: the level-aware dealer (TASK-5.7), the "Level <n> unlocked" notice (TASK-7.8), Focus (TASK-10.x) and
Progress (TASK-9.x) call this function.

## 2. Scope
- In scope:
  - `src/core/level/level.ts`: `Level`, `LEVELS`, `LEVEL_SITUATIONS`, `UNLOCK_WINDOW`, `levelOf(situation)`,
    `LevelAnswer`, `newestUnlockedLevel(history)`, `unlockedLevels(history)`.
  - `src/core/level/level.test.ts`: acceptance tests for AC#1–AC#7 (7 tests).
  - `src/core/level/level-rules.test.ts`: unit tests for the sliding window, which records count, replay order
    and errors (4 tests).
- Not doing (owner in brackets):
  - Dealing only from unlocked levels [TASK-5.7]; the Focus level filter and locked-level display [TASK-10.1,
    TASK-10.6].
  - The "Level <n> unlocked: <situations>" text, its situation-name formatter, and spotting which answer unlocked a
    level [TASK-7.8]. (TASK-7.8 can compare `newestUnlockedLevel` before and after an answer.)
  - Excluding retry-flagged records [TASK-7.5], and the shared counted-answers selector [TASK-7.5, TASK-3.12]. This
    module filters by mode only (A-3).
  - Level mastery and "Not enough cards yet" on Progress [TASK-9.1]; Focus counting assertions beyond SPEC-09
    [TASK-9.11]; deleting the history on reset [TASK-9.12].
  - Storing an unlocked-level marker or any new IndexedDB data. Nothing is persisted (task Notes).
  - Any UI, route, screen, CSS, e2e, CI, npm script, lint/vite/playwright config, README or tooling change. No new
    dependency. No change to any existing file under `src/` or `tests/`. No slow test.
- Scope budget: files=3, lines=340   (level.ts ~75; level.test.ts ~140; level-rules.test.ts ~125)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Module is `src/core/level/level.ts` in a new `level` folder, with `level.test.ts` (acceptance) and `level-rules.test.ts` (unit) | yes | One concept per folder with `<name>.test.ts` + `<name>-rules.test.ts`, as in `src/core/accuracy/` and `src/core/grade/`. `src/core/**` gets the pure-module lint rule (`eslint.config.js:9`) and the 90% coverage threshold (`vite.config.ts:41-44`) | Put it in `src/core/deal/` |
| A-2 | The history is replayed in the order the caller gives it (oldest first). `answeredAt` is not read and nothing is sorted | yes | The answers store is autoIncrement (`src/storage/progress-store.ts:13,88`) and `getAll` returns records in insertion order (`progress-store.ts:201`), which is the true answer order even if the device clock jumps. Sorting by `answeredAt` would reorder answers after a clock change | Stable sort by `answeredAt` |
| A-3 | A record counts toward levels when its `mode` is `'advanced'` or `'focus'` and its `spot` is not null. Basic and lesson records are skipped, and so is a corrupt advanced/focus record with a null spot | yes | Task: "The window reads Advanced and Focus answer records". `RecordMode` already includes `'lesson'` (`src/core/record/answer-record.ts:10`), so lesson practice is left out by mode now; TASK-3.12 adds its own assertion later. `isAnswerRecord` does not check mode/spot consistency (`answer-record.ts:165-166`), so the null-spot skip keeps a corrupt record from throwing | Throw on a null-spot advanced record |
| A-4 | The window for a level is the last 50 counted cards in that level's situations anywhere earlier in the history, not only cards answered after the level unlocked. After an unlock the check repeats at once, so one answer can unlock more than one level if the history already held enough cards of the higher level | yes | This is REQ-019.3 read literally ("the last 50 answered cards in the newest unlocked level"). With the dealer limited to unlocked levels (TASK-5.7, TASK-10.1) such cards never exist, so the choice only matters for hand-built histories | Count only cards answered after the unlock; never cascade |
| A-5 | The 90% test is exact integer arithmetic: `10 × (correct + acceptable) ≥ 9 × 50` over the window, i.e. at least 45 credited of 50 | yes | Avoids floating-point doubt at the exact threshold (45/50). Same counts as `accuracyOf` (`src/core/accuracy/accuracy.ts:23`) | `ratio >= 0.9` |
| A-6 | No README change (DoD#7) | yes | Nothing a user or developer runs or sees changes until TASK-5.7 deals by level. README "Pure modules" (`README.md:106-110`) already covers `src/core/` | A line under "Pure modules" |

## 3. Current system
- Situations: `Situation` union and `SITUATIONS` list in chart order (`src/core/chart/chart.ts:4-12,40-49`). Level
  membership in REQ-019.1 (`dreams/limit-flash/requirements.md:351`) and the task text agree; each of the 8
  situations is in exactly one level.
- Accuracy: `GradedAnswer {grade, timedOut?}` and `accuracyOf` count Correct/Acceptable/Wrong with a time-out as
  Wrong (`src/core/accuracy/accuracy.ts:4-8,23-46`), as REQ-009 and TASK-1.11 define.
- Answer record: `AnswerRecord extends GradedAnswer` with `mode: RecordMode` and `spot: SpotId | null`
  (`src/core/record/answer-record.ts:10,38-53`). `buildAnswerRecord` requires a spot for advanced/focus and none for
  basic (`answer-record.ts:100-117`). Retry flags do not exist yet (TASK-7.5 adds them).
- Storage: answers are kept in the autoIncrement `answers` store (`src/storage/progress-store.ts:13,88,199,201`).
  This task reads nothing from storage; the caller passes the records in.
- Tests: Vitest `node` environment; `npm test` = `vitest run --coverage`; thresholds 70% lines overall, 90% for
  `src/core/**` (`vite.config.ts:36-45`). Baseline on HEAD `6c43477` from the `npm test` runner summary
  (2026-12-06): `Test Files 50 passed (50)`, `Tests 212 passed (212)`.
- Locked tests checked against this design: none is touched or contradicted. No existing test mentions levels or
  unlocking (`grep -rni "unlock\|situation level" src e2e tests` finds nothing). `tests/tooling/pure-boundary.test.ts`
  pins `PURE_MODULE_FILES` to `src/core/**`, which already covers the new folder. `src/core/accuracy/accuracy.test.ts`
  (TASK-1.11) and `src/core/record/answer-record.test.ts` (TASK-1.9) are only imported from, not changed.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/chart.ts:4-12,22-25,40-49` → `Situation`, `SpotId`, `SITUATIONS`.
  - `src/core/accuracy/accuracy.ts:4-8,23` → `GradedAnswer` and `accuracyOf` for the window counts (do not write a
    second tally or time-out rule).
  - `src/core/record/answer-record.ts:10` → `RecordMode`; `answer-record.ts:100` → `buildAnswerRecord` in SPEC-11 to
    show real records fit `LevelAnswer`.
  - `src/core/accuracy/accuracy.ts:20,33-35` → the 20-character echo pattern for the RangeError message (copy it).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Exported API as in §5: `Level` (1–6), `LEVELS`, `LEVEL_SITUATIONS`, `UNLOCK_WINDOW`, `levelOf`, `LevelAnswer`, `newestUnlockedLevel`, `unlockedLevels` | Only `unlockedLevels`; a class holding replay state | TASK-5.7 and TASK-10.1 need the level of a situation and the unlocked set; TASK-7.8 needs the newest level before/after an answer; Progress needs the table | no (internal module API, nothing persisted; same treatment as TASK-1.11 D-1) | n/a |
| D-2 | Unlocked levels are derived by replaying the history and keeping the highest level reached; no stored marker | Store the newest level in IndexedDB | Task Notes: replay makes "never locks again" hold without extra state, and reset (clearing the history) returns level 1. Avoids a new persisted format | no (nothing persisted) | n/a |

## 5. Design

### Files to create / modify
- `src/core/level/level.ts` — create: level table, `levelOf`, replay.
- `src/core/level/level.test.ts` — create: SPEC-01..07 (acceptance).
- `src/core/level/level-rules.test.ts` — create: SPEC-08..11 (unit).

### Components, interfaces and data
`src/core/level/level.ts` (pure; imports types `Situation`, `SpotId` from `../chart/chart`, `RecordMode` from
`../record/answer-record`, and `accuracyOf`/`GradedAnswer` from `../accuracy/accuracy`):
```ts
export type Level = 1 | 2 | 3 | 4 | 5 | 6;
export const LEVELS: readonly Level[]; // [1, 2, 3, 4, 5, 6]

/** REQ-019.1: the situations dealt in each level. */
export const LEVEL_SITUATIONS: Readonly<Record<Level, readonly Situation[]>>;
// 1: ['unopened'], 2: ['limpers'], 3: ['raise'], 4: ['raise-and-calls'],
// 5: ['re-raise', 're-raise-not-mine'], 6: ['blind-defence-early', 'blind-defence']

/** Cards in the unlock window (REQ-019.3, REQ-019.4). */
export const UNLOCK_WINDOW = 50;

/** The level a situation belongs to. Throws RangeError('Unknown situation <value>') otherwise. */
export function levelOf(situation: Situation): Level;

/** One answer as levels read it. An AnswerRecord fits. */
export interface LevelAnswer extends GradedAnswer {
  readonly mode: RecordMode;
  readonly spot: SpotId | null;
}

/** The highest unlocked level after replaying `history` oldest first (REQ-019.2–.5). */
export function newestUnlockedLevel(history: Iterable<LevelAnswer>): Level;

/** Levels 1..newestUnlockedLevel(history), ascending. */
export function unlockedLevels(history: Iterable<LevelAnswer>): readonly Level[];
```
- Invariants: every situation in `SITUATIONS` is in exactly one `LEVEL_SITUATIONS` entry; `unlockedLevels` always
  starts at 1, is contiguous and ends at `newestUnlockedLevel`. Neither function mutates its input.

### Rules and algorithms
- Replay (`newestUnlockedLevel`):
  1. `newest = 1`; for each level keep the counted cards seen so far (only the last `UNLOCK_WINDOW` matter).
  2. For each record in iteration order (A-2): skip it unless `mode` is `'advanced'` or `'focus'` and `spot !== null`
     (A-3). Otherwise add it to the cards of `levelOf(spot.situation)`.
  3. Then, while `newest < 6` and `newest`'s cards number at least 50 and the last 50 of them have
     `10 × (correct + acceptable) ≥ 9 × 50` by `accuracyOf` (A-5): `newest += 1` (A-4 cascade).
  4. Return `newest`. It only ever rises, so a later drop in accuracy never locks a level (REQ-019.5).
- `unlockedLevels(h)` = `LEVELS.filter(l => l <= newestUnlockedLevel(h))`.
- Worked examples (C = Correct, A = Acceptable, W = Wrong, T = time-out; all level-1 unless said):
  | History | newest |
  |---|---|
  | empty | 1 |
  | 49 C | 1 |
  | 50 C | 2 |
  | 6 W, 44 C | 1 (44/50 = 88.0%) |
  | 5 W, 45 C | 2 (45/50 = 90.0%) |
  | 6 W, 44 C, 1 C | 2 (window drops the first W: 45/50) |
  | 40 C, 5 A, 5 W | 2 |
  | 50 C, then 4 T + 46 C in level 2 | 3 |
  | 50 C, then 40 C level-1 + 10 C level-2 | 2 |
  | 50 C per level 1..6 | 6 (no level 7) |

### Error handling and configuration
- `levelOf` throws `RangeError('Unknown situation <value>')` for a value outside `SITUATIONS`, with `<value>` cut to 20
  characters plus `...` when longer. The replay calls `levelOf`, so a record with an unknown situation throws.
- An unknown grade throws from `accuracyOf` (`accuracy.ts:31-35`) unchanged.
- No config; `UNLOCK_WINDOW` and the 9/10 threshold are constants.

## 6. Behaviour specification

Test helper (local to each test file): `answers(n, situation, grade, opts?)` returns `n` plain `LevelAnswer`s
`{mode: 'advanced', spot: {seat, situation}, grade, timedOut: false}` with a drillable seat for the situation
(e.g. CO unopened, BTN limpers, CO raise, BTN raise-and-calls, CO re-raise, BB re-raise-not-mine, BB
blind-defence-early, SB blind-defence); a time-out is `{grade: 'wrong', timedOut: true}`. `level1(n)` etc. are
shorthands for all-Correct runs.

### SPEC-01: The level table and all six levels unlocked
- Verifies: AC#1
- Behaviour: Given the module, When `LEVEL_SITUATIONS` is read, Then it deep-equals `{1: ['unopened'], 2: ['limpers'], 3: ['raise'], 4: ['raise-and-calls'], 5: ['re-raise', 're-raise-not-mine'], 6: ['blind-defence-early', 'blind-defence']}`, `LEVELS` is `[1, 2, 3, 4, 5, 6]`, and `levelOf` maps each of the 8 `SITUATIONS` to that level. And given 50 Correct cards in each of levels 1–5 in order, then 50 Correct level-6 cards (25 blind-defence-early, 25 blind-defence), When levels are computed, Then `unlockedLevels` is `[1, 2, 3, 4, 5, 6]` and `newestUnlockedLevel` is 6; with 100 more Correct level-6 cards it is still 6 and `unlockedLevels` still has 6 entries.
- Verification: acceptance `src/core/level/level.test.ts::levels hold their situations and stop at level 6`

### SPEC-02: A fresh install has only level 1
- Verifies: AC#2
- Behaviour: Given an empty history (`[]`), When levels are computed, Then `unlockedLevels([])` is `[1]` and `newestUnlockedLevel([])` is 1.
- Verification: acceptance `src/core/level/level.test.ts::an empty history unlocks only level 1`

### SPEC-03: 88.0% stays locked, 90.0% unlocks
- Verifies: AC#3
- Behaviour: Given 50 level-1 cards with 44 Correct and 6 Wrong (88.0%), When levels are computed, Then `unlockedLevels` is `[1]`. Given 50 level-1 cards with 45 Correct and 5 Wrong (90.0%), Then it is `[1, 2]`. (Wrong cards come first in each history.)
- Verification: acceptance `src/core/level/level.test.ts::44 of 50 keeps level 2 locked and 45 of 50 unlocks it`

### SPEC-04: Time-outs count as Wrong and only the newest level's cards count
- Verifies: AC#4
- Behaviour: Given 50 Correct level-1 cards, then 50 level-2 cards of which 4 are time-outs and 46 Correct (92.0%), When levels are computed, Then `unlockedLevels` is `[1, 2, 3]`. Given 50 Correct level-1 cards, then 40 Correct level-1 cards and 10 Correct level-2 cards, Then it is `[1, 2]` (level 3 locked).
- Verification: acceptance `src/core/level/level.test.ts::time-outs count as Wrong and other levels' cards do not fill the window`

### SPEC-05: Fewer than 50 cards never unlock
- Verifies: AC#5
- Behaviour: Given 49 Correct level-1 cards, When levels are computed, Then `unlockedLevels` is `[1]`; given the same 49 plus a 50th Correct level-1 card, Then it is `[1, 2]`.
- Verification: acceptance `src/core/level/level.test.ts::49 cards unlock nothing and the 50th unlocks level 2`

### SPEC-06: An unlocked level never locks again
- Verifies: AC#6
- Behaviour: Given 50 Correct level-1 cards and 50 Correct level-2 cards (levels 1–3 unlocked), then 50 level-2 cards and 50 level-3 cards each 25 Correct and 25 Wrong (50%), When levels are computed, Then `unlockedLevels` is `[1, 2, 3]`.
- Verification: acceptance `src/core/level/level.test.ts::a drop in accuracy never locks an unlocked level`

### SPEC-07: A cleared history returns to level 1
- Verifies: AC#7
- Behaviour: Given 50 Correct cards in each of levels 1, 2 and 3 (levels 1–4 unlocked, checked as `[1, 2, 3, 4]`), When the history is cleared by a progress reset and levels are computed on the empty history, Then `unlockedLevels` is `[1]`.
- Verification: acceptance `src/core/level/level.test.ts::after a progress reset only level 1 is unlocked`

### SPEC-08: The window is the last 50 and Acceptable is credited
- Verifies: AC#3, AC#5
- Behaviour: Given 6 Wrong then 44 Correct level-1 cards, When levels are computed, Then newest is 1; adding one more Correct level-1 card (the first Wrong leaves the window, 45/50) makes newest 2. Given 40 Correct, 5 Acceptable and 5 Wrong level-1 cards, Then newest is 2; given 39 Correct, 5 Acceptable and 6 Wrong, Then newest is 1. Given 45 Correct then 5 Wrong then 1 Wrong (last 50: 44 Correct, 6 Wrong) — newest is already 2 after card 50 and stays 2 (unlock is kept).
- Verification: unit `src/core/level/level-rules.test.ts::the window is the last 50 cards and Acceptable counts as credited`

### SPEC-09: Advanced and Focus records count; Basic, lesson and spotless records do not
- Verifies: AC#3, AC#4
- Behaviour: Given 50 level-1 records with `mode: 'focus'`, 45 Correct and 5 Wrong, When levels are computed, Then newest is 2. Given 25 Advanced + 25 Focus Correct level-1 records, Then newest is 2. Given 49 Correct Advanced level-1 records plus 5 Correct records each of `mode: 'basic'` (spot null), `mode: 'lesson'` in CO unopened, and `mode: 'advanced'` with spot null, Then newest is 1; adding one Correct Advanced level-1 record makes it 2.
- Verification: unit `src/core/level/level-rules.test.ts::only Advanced and Focus records with a spot count`

### SPEC-10: Replay is in the given order and checks again after an unlock
- Verifies: AC#4, AC#6
- Behaviour: Given 50 Correct level-1 cards followed by 50 Wrong level-1 cards, When levels are computed, Then newest is 2 (order matters: the unlock happened first). Given the same 100 cards in the reverse order (50 Wrong then 50 Correct), Then newest is also 2 (the last 50 are all Correct). Given 50 Wrong level-1 cards followed by 44 Correct (last 50: 6 Wrong, 44 Correct), Then newest is 1. Given 50 Correct level-2 cards followed by 50 Correct level-1 cards (a hand-built history, A-4), Then newest is 3 after the 50th level-1 card. The input array is unchanged after the call (deep-equal to a copy taken before).
- Verification: unit `src/core/level/level-rules.test.ts::replays in order and re-checks the new level at once`

### SPEC-11: Errors and real answer records
- Verifies: AC#2, AC#3
- Behaviour: Given `levelOf('bogus' as Situation)`, Then it throws `RangeError` with message `"Unknown situation bogus"`; given a 25-character `x` string, the message is `"Unknown situation " + 'x'.repeat(20) + "..."`. Given a history containing an advanced record whose spot situation is `'bogus'`, Then `newestUnlockedLevel` throws the same RangeError. Given 50 records built with `buildAnswerRecord` (`mode: 'advanced'`, CO unopened, hand `AA`, cards `[makeCard(12, 0), makeCard(12, 3)]`, answer `'raise'`, `answerMs: 1000`, increasing `answeredAt`, `deckId: 'D'`, `lessonId: null`; the CO unopened AA cell is raise, so each grades Correct), When passed straight to `unlockedLevels` (no mapping, type-checked), Then it returns `[1, 2]`.
- Verification: unit `src/core/level/level-rules.test.ts::rejects unknown situations and accepts answer records`

### SPEC-12: All checks pass with coverage held
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When `npm run lint`, `npm run typecheck` and `npm test` run, Then each exits 0 with zero warnings. The `npm test` runner summary reads `Test Files 52 passed (52)` and `Tests 223 passed (223)` (50 files / 212 tests existing + 2 files / 11 tests new). Coverage passes (`src/core/**` ≥ 90% lines, overall ≥ 70%) with `src/core/level/level.ts` at 100% lines. `npm run test:tooling` passes with the same test count as before the change (its sandbox copies `src/core`). Read every count from the runner summary, never from `vitest list`. **Orchestrator step**: push the branch and record the green CI run.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling`

### SPEC-13: No screen, control, request, e2e or config change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Given the branch after the build commit, When the command below runs, Then the diff against base `6c43477131bb48f37b8e86834be9db87f585d1fe` lists no file under `src`, `tests`, `e2e`, `.github`, the root configs, `README.md` or `.prettierignore` other than `src/core/level/**`; the module exists; and `src/core/level` uses no network API. No screen, control, origin or user-visible command changes, so DoD#4/#5/#6/#8 are met without new checks, and DoD#7 needs no README change (A-6).
- Verification: command `test -z "$(git diff --name-only 6c43477131bb48f37b8e86834be9db87f585d1fe -- src tests e2e .github package.json package-lock.json eslint.config.js vite.config.ts playwright.config.ts index.html README.md .prettierignore ':!src/core/level')" && test -f src/core/level/level.ts && ! grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|import\(" src/core/level`

## 7. Edge cases
- Empty history: SPEC-02, SPEC-07.
- Exactly 49 / 50 cards; exactly 88.0% / 90.0%: SPEC-03, SPEC-05.
- Sliding window drops old cards; Acceptable credited: SPEC-08.
- Time-outs: SPEC-04.
- Cards from lower levels after a newer level unlocks: SPEC-04.
- Accuracy drop after unlock: SPEC-06, SPEC-10.
- Top level reached (no level 7): SPEC-01.
- Basic, lesson, Focus and corrupt spotless records: SPEC-09.
- Cards of a not-yet-unlocked level already in the history (cascade): SPEC-10 (A-4).
- Unknown situation or grade from corrupt storage: SPEC-11; `accuracyOf` already throws on unknown grades.
- Duplicates: each element is one answered card by design; the caller selects.
- Retry-flagged records: N/A here; they do not exist until TASK-7.5, which adds and tests their exclusion.
- Concurrency, persistence, interruption, permissions, dependency failure: N/A. The code is synchronous and pure.

## 8. Security considerations
- Trust boundary: callers pass records read from on-device storage. Unknown situations and grades fail closed with a
  RangeError whose echo is limited to 20 characters (SPEC-11). Work is linear in the history; no recursion or regex.
- No randomness, network (SPEC-13), secrets, logging or new dependency. Nothing is rendered or persisted.

## 9. Non-functional
- O(n) over the history with at most a 50-card check per counted record (O(50·n) worst case, well under 10 ms for
  10,000 records). All new tests together run well under 100 ms. No slow test.
- Coverage: `level.ts` 100% lines (SPEC-12).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — pure logic with no UI or CLI. The judge runs `npx vitest run src/core/level` and the scenario
  below.
- New tests (path → SPEC ids):
  - `src/core/level/level.test.ts` → SPEC-01..07 (acceptance). 7 tests.
  - `src/core/level/level-rules.test.ts` → SPEC-08..11 (unit). 4 tests.
  - Use plain `it(...)` with literal arrays or loops inside, not `it.each`, so the counts hold. Expected totals
    (confirm from runner summaries): `npm test` 52 files and 223 tests; `npm run test:tooling` unchanged.
  - Acceptance tests state behaviour through `unlockedLevels`, `newestUnlockedLevel`, `LEVEL_SITUATIONS`, `LEVELS`
    and `levelOf` only, so the replay's internals can change without touching locked files.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run test:tooling` are green with the counts above.
  2. Temporarily change the threshold to strictly greater than 90%. SPEC-03 and SPEC-08 fail. Revert.
  3. Temporarily set the window to 49. SPEC-05 fails. Revert.
  4. Temporarily count every counted card regardless of level in the window. SPEC-04 (second case) fails. Revert.
  5. Temporarily recompute the newest level from the latest window only (allowing relock). SPEC-06 and SPEC-10
     fail. Revert.
  6. Temporarily drop `'focus'` from the counted modes. SPEC-09 fails. Revert.

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-5.6/qa.md`.
