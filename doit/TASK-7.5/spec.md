# Spec: TASK-7.5 — Retry a card I got wrong later in the same deck

Status: READY (approved 2026-12-07)
Task: TASK-7.5 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-019.2, REQ-019.3, REQ-023.2, REQ-023.4–.7, REQ-027.1 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
A deck card answered Wrong (a time-out included) comes back once as an extra retry card after 3 other cards, or at
the end when fewer than 3 are left; at most 5 per deck; a retry is never retried. The progress total grows with
each retry. A retry is graded with its feedback, stored with `retry: true`, never moves the card's Leitner box, and
is left out of every counted figure through one exported selector, `countedAnswers`. The summary keeps its figures
over non-retry cards and lists retries separately, marked "Retry" with their grade.

## 2. Scope
- In scope:
  - Answer record gains an always-present `retry: boolean` (Q-1 Recommended: record schemaVersion 2, database
    version 2 with a 1→2 migration step that adds `retry: false`), validated on load.
  - `src/core/record/counted-answers.ts`: `countedAnswers`, the one selector. Level unlocks and the deck summary
    read through it.
  - Pure `src/core/deck/retry.ts`: placement, cap, never-retry-a-retry, seeded suits.
  - `useDeckRun`: retries in the played order, total growth, retry flag, no schedule write for retries, slot
    `retries` entries (Q-3).
  - `DeckSummary`: figures over counted records; "Retry cards" list (Q-5).
  - Tests: acceptance for AC#1–#9, unit tests, one new e2e journey (AC#1), one additive layout-sweep state, locked
    re-pins (§10), README.
- Not doing (owner in brackets):
  - Deck size from Settings [TASK-7.13]. 10-card decks are reached through a `deckSize` test-hook prop (Q-2).
  - Resuming from the slot, validating the slot on read [TASK-7.6]. End deck early [TASK-7.7]. Level-unlock notice
    [TASK-7.8]. Lesson exclusion in `countedAnswers` [TASK-3.12]. Mastery, rank, cards-answered total, missed-card
    recall [TASK-9.1, 9.2, 9.3, 9.4, 9.5, 9.11]. Answer timer / real time-outs [TASK-7.16 and the timer stories].
  - Retries in lesson practice or the stream (test-hook) drills. Any new dependency, npm script, CI job or
    `*.slow.*` test.
- Scope budget: files=38, lines=1900   (src ~420: answer-record +25, counted-answers 20, retry 70, deck-record +30,
  deck-summary +45, level +3, grade +8, Feedback −5, progress-store +25, stored-progress +5, deck-run +60,
  deck-view +50, BasicDrill/AdvancedDrill +20; tests ~1400: retry acceptance 450, level 60, migration 120, unit
  300, e2e journey 120, sweep +60, re-pins ~250 (expected values only); README +25)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | A retry of the card at played index `at` is inserted at `min(at + 4, total)` (total = base cards + retries so far). Earlier pending retries count among the "3 other cards". Indices of later retries are always greater, so inserting never moves an earlier retry | yes | REQ-023.4/.6 literally: 3 cards between, else the end. Multiple pending retries keep answer order | Count only base cards as "other cards" |
| A-2 | Retry suits: `dealBasicCard(createRandom(retrySeed(deckSeed, k)), hand)` with `retrySeed(s, k) = (s + Math.imul(0x9e3779b9, k + 1)) >>> 0`, k = 0-based retry ordinal in the deck. Key, spot, prior action and origin are copied from the original | yes | Seeded and deterministic (REQ-025.6, REQ-048.3); stateless in k so a resumed deck (7.6) can recompute or read it; "same hand and spot, suits may differ" | One stream continued from the deck build; new prior action |
| A-3 | "Wrong" = `grade === 'wrong' \|\| timedOut` (the `accuracyOf` rule, `src/core/accuracy/accuracy.ts:28`). Acceptable never retries; Major is Wrong | yes | Same rule as every Wrong count | grade only |
| A-4 | The retry is added and the total grows when the Wrong card's feedback shows (same moment `answered` grows, TASK-7.3 A-1) | yes | AC#1 "2 / 11 after card 2" | On Continue |
| A-5 | A retry answer writes no schedule and calls `recordAnswer(record, null)`, which keeps the session schedule | yes | AC#7; the Wrong card's schedule is already box 1 | Re-put the previous schedule |
| A-6 | A Wrong answer whose write failed still adds its retry (the answer counts, TASK-7.15 A-2) | yes | The learner saw it Wrong | No retry |
| A-7 | `gradeText` moves from `src/ui/Feedback.tsx:37-41` to `src/core/grade/grade.ts` (exported); Feedback imports it; the summary uses it for retry grades | yes | One grade label; core cannot import UI | Duplicate |
| A-8 | Home's "Start here" (`src/ui/Home.tsx:13`, any stored answer) keeps reading all records | yes | Not a counted figure; a retry record only exists after a counted answer | Route it through the selector |
| A-9 | The 1→2 step rewrites only plain-object values with `schemaVersion === 1` and no `retry` key; anything else is left as is, so the load still reports it unreadable (TASK-2.7) | yes | No silent repair of bad data | Delete bad values |
| A-10 | `AnsweredCard` gains optional `retry?: boolean` (default false); a lesson record with `retry: true` throws `RangeError('lesson record cannot be a retry')` | yes | Existing callers and locked tests compile unchanged; TASK-3.2 says lesson records are never retry-flagged | Required input |
| A-11 | AC#6 is checked by rendering `DeckSummary` from 11 records (as TASK-7.4 SPEC-02 did); played decks cover AC#1–#5 | yes | Exact answer times | Mock `performance.now` through a played deck |

## 3. Current system
- Answer record: 14 keys, `schemaVersion 1`, every key always present (`src/core/record/answer-record.ts:18,37-72`);
  `isAnswerRecord` demands exactly those keys and version 1 (`:167-195`). One invalid record makes the whole load
  `unreadable` (`src/storage/app-storage.ts:60-75`).
- Migration machinery exists (E02-S05 = TASK-2.6): `APP_SCHEMA` version 1, one step (`src/storage/progress-store.ts:87-109`),
  `runMigrations` in one versionchange transaction (`src/storage/migrations.ts:42-69`). TASK-2.6 D-1 deferred any
  real v2. An older app facing a newer DB gets VersionError → in-memory store with the notice
  (`src/ui/StorageGate.test.tsx:357-369`), never the Reset prompt.
- Deck loop: `useDeckRun` (`src/ui/deck-run.ts:34-167`): immutable `deck` {record, cards}; `total = deck.cards.length`
  (`:147`); answer → addAnswer → `recordAnswer(answered, scheduleAnswer(...))` → show → `storeSchedule` → slot
  (`:93-125`); `next()` ends after the last card (`:127-143`); `answers` = the deck's records (`:149-153`).
- Slot: `UnfinishedDeck.retries: readonly never[]`, always `[]` ("until TASK-7.5 defines retry entries",
  `src/core/deck/deck-record.ts:33-42,67-89`). Nothing reads the slot yet (TASK-7.6).
- Deck size is fixed at `DEFAULT_SETTINGS.deckSize` = 20 (`src/ui/deck-run.ts:18`, `src/ui/BasicDrill.tsx:58`,
  `src/ui/AdvancedDrill.tsx:183`); Settings deck size is TASK-7.13.
- Levels: `newestUnlockedLevel` replays history, drops non-Advanced/Focus, windows the last 50 per level and passes at
  `10·credited ≥ 9·50` via `accuracyOf` (`src/core/level/level.ts:41-58`). `accuracyOf` already counts
  `timedOut === true` as Wrong whatever the grade (`src/core/accuracy/accuracy.ts:27-28`), so AC#9 holds today and
  only needs pinning.
- Summary: `summarizeDeck` over all records (`src/core/deck/deck-summary.ts:76-83`); `DeckSummary`
  (`src/ui/deck-view.tsx:40-125`).
- Schedules: `scheduleAnswer` (`src/core/schedule/schedule.ts:70-79`), `storeSchedule` (`src/storage/store-answer.ts:23-38`),
  session `recordAnswer` (`src/ui/stored-progress.tsx:42-47`).
- `StoredAnswersContext` consumers: `Home.tsx:10` (start-here), `deck-run.ts:62` (deck records),
  `AdvancedDrill.tsx:178,256` (→ `unlockedLevels`).
- Chart check: no AC names a hand, spot or chart answer; every test derives answers from `gradeBasic` /
  `gradeAdvanced` / `chartAnswer` over the bundled chart, so nothing needs checking against
  `src/core/chart/full-ring.expected.tsv`.
- Tests: Vitest + happy-dom + fake-indexeddb; Playwright, ordinary specs at 375 × 667 only
  (`playwright.config.ts:3-25`); e2e answers with `press('Enter')`.
- Existing code to reuse:
  - `src/core/deal/basic-deal.ts` → `dealBasicCard` for retry suits; `src/core/random/random.ts` → `createRandom`
  - `src/core/accuracy/accuracy.ts` → `accuracyOf`, `formatAccuracy`
  - `src/core/deck/deck-summary.ts` → `wrongRow`, `medianOf`, `formatSeconds`, `spotText`
  - `src/storage/migrations.ts` / `APP_SCHEMA` → the 1→2 step
  - `src/ui/deck-summary.acceptance.test.tsx:31-160` → `mount`, `settle`, `seedsOf`, `Probe`, `inProvider`, `figure`,
    `correctAnswer` (copy; locked files are not imported from)

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Retry flag format and migration | see Q-1 | Persisted format, one-way DB version bump | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | How the 10-card ACs are tested while deck size is fixed at 20 | see Q-2 | Story contradicts the current system | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | Slot `retries` entry format | see Q-3 | Persisted data TASK-7.6 resumes from | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-4 | AC#8 precondition | see Q-4 | AC as written cannot occur | yes | Approved by Q-4 (auto-accepted, recommended) |
| D-5 | Retry rows in the summary | see Q-5 | User-visible text | yes | Approved by Q-5 (auto-accepted, recommended) |
| D-6 | `countedAnswers` lives in `src/core/record/counted-answers.ts`; applied before windowing in `level.ts` and before every figure in `summarizeDeck`. `accuracyOf` stays generic | Filter inside `accuracyOf` | The level window must slice counted records; TASK-3.12 extends this one function | no | n/a |
| D-7 | The played order is computed, not stored: `playedCards(cards, retries)`; deck-run keeps `retries` in state | Mutable card array | One pure source for run, slot and test oracles | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/record/answer-record.ts` — `retry` key, version 2, input `retry?`, validator
- `src/core/record/counted-answers.ts` — new: `countedAnswers`, `isCounted`
- `src/core/record/counted-answers.test.ts` — new, unit
- `src/core/deck/retry.ts` — new: `MAX_RETRIES`, `RETRY_GAP`, `isWrong`, `retrySeed`, `retryCard`, `playedCards`, `addRetry`
- `src/core/deck/retry.test.ts` — new, unit
- `src/core/deck/deck-record.ts` — `SlotRetry`, `unfinishedDeckOf(..., retries = [])`
- `src/core/deck/deck-record.test.ts` — unlocked, add cases
- `src/core/deck/deck-summary.ts` — counted figures, `retries: RetryRow[]`, `retryRow`
- `src/core/deck/deck-summary.test.ts` — unlocked, add cases
- `src/core/level/level.ts` — `LevelAnswer.retry?`, history through `countedAnswers`
- `src/core/level/level-counted.test.ts` — new, acceptance (AC#8 unit part, AC#9)
- `src/core/grade/grade.ts` — exported `gradeText` (A-7)
- `src/ui/Feedback.tsx` — imports `gradeText`
- `src/storage/progress-store.ts` — `APP_SCHEMA` version 2, step `from: 1`
- `src/storage/answer-migration.acceptance.test.ts` — new, acceptance
- `src/ui/stored-progress.tsx` — `recordAnswer(record, schedule | null)`
- `src/ui/deck-run.ts` — retries, `retry` flag, `deckSize` option
- `src/ui/deck-view.tsx` — Retry cards list
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` — `deckSize` test hook, `retry: run.retry` in records
- `src/ui/deck-retry.acceptance.test.tsx` — new, acceptance AC#1–#8
- `src/ui/deck-drill.test.tsx` — unlocked: expectations + SPEC-14 cases
- `e2e/deck-retry.spec.ts` — new, the one e2e journey (AC#1)
- `e2e/layout-sweep.spec.ts` — one additive state (locked, owners §10)
- `README.md` — retry paragraph, record/slot/schema version 2
- Locked re-pins (§10): `src/core/record/answer-record.test.ts`, `src/ui/LessonPractice.test.tsx`,
  `src/storage/migrations.acceptance.test.ts`, `src/storage/app-storage.acceptance.test.ts`, `src/ui/StorageGate.test.tsx`,
  `src/ui/deck-progress.acceptance.test.tsx`, `src/ui/deck-summary.acceptance.test.tsx`, `e2e/deck-summary.spec.ts`,
  `e2e/basic-drill-seed.spec.ts`
- Unlocked follow-on edits: `src/core/record/answer-record-rules.test.ts`, `src/core/record/is-answer-record.test.ts`,
  `src/storage/progress-store.test.ts`, `src/storage/migrations.test.ts`

### Components, interfaces and data
- Record (Q-1 Recommended): `ANSWER_RECORD_VERSION = 2`; `AnswerRecord` gains `readonly retry: boolean`;
  `ANSWER_RECORD_KEYS` appends `'retry'` (15 keys). `buildAnswerRecord` writes `retry: card.retry ?? false`
  (A-10). `isAnswerRecord`: exact 15 keys, `schemaVersion === 2`, `typeof retry === 'boolean'`.
- Migration: `APP_SCHEMA = { version: 2, steps: [step0, step1] }`; step1 `from: 1` opens a cursor on `answers`,
  `cursor.update({ ...value, schemaVersion: 2, retry: false })` for each A-9 match, `continue()`, `done()` at the end.
  Keys (autoIncrement) are kept. The memory store needs nothing.
- Selector:
  ```ts
  /** The records every accuracy, level, mastery, rank and cards-answered figure counts (REQ-023.5): drops
   *  retry-flagged records. TASK-3.12 adds the Lesson exclusion here. Recall (TASK-9.4) reads the full history. */
  export function countedAnswers<T extends { readonly retry?: boolean }>(answers: Iterable<T>): T[];
  export function isCounted(answer: { readonly retry?: boolean }): boolean; // retry !== true
  ```
  Consumers now: `newestUnlockedLevel` / `unlockedLevels` (→ `AdvancedDrill` deck build and stream deal),
  `summarizeDeck` (→ `DeckSummary`). Future: TASK-3.12, 7.8, 9.1, 9.2, 9.3, 9.5, 9.11 (E09, E03-S12).
- `src/core/deck/retry.ts`:
  ```ts
  export const RETRY_GAP = 3; export const MAX_RETRIES = 5;
  type DeckCard = BasicDeckCard | AdvancedDeckCard;
  export interface DeckRetry<C extends DeckCard> { readonly index: number; readonly card: C } // index in played order
  export function isWrong(a: GradedAnswer): boolean;                         // A-3
  export function retrySeed(deckSeed: number, ordinal: number): number;      // A-2
  export function retryCard<C extends DeckCard>(card: C, deckSeed: number, ordinal: number): C;
  export function playedCards<C extends DeckCard>(cards: readonly C[], retries: readonly DeckRetry<C>[]): C[];
  /** retries unchanged (same array) unless `wrong`, the card at `at` is not a retry and retries.length < MAX_RETRIES;
   *  else retries + { index: min(at + RETRY_GAP + 1, total), card: retryCard(played[at], deckSeed, retries.length) }. */
  export function addRetry<C extends DeckCard>(cards: readonly C[], retries: readonly DeckRetry<C>[], at: number,
    wrong: boolean, deckSeed: number): readonly DeckRetry<C>[];
  ```
- Slot (Q-3 Recommended): `SlotRetry = SlotCard & { readonly index: number }`; `UnfinishedDeck.retries:
  readonly SlotRetry[]` ascending by index; `cards` stays the base deck; `position` counts answered cards in played
  order, 0..cards.length + retries.length; slot `schemaVersion` stays 1 (an old slot is a valid new one).
  `unfinishedDeckOf(record, cards, position, retries = [])`, RangeError on a bad position as today.
- `useDeckRun` options gain `deckSize?: DeckSize` (default `DEFAULT_SETTINGS.deckSize`), used for the record and
  passed to `build(seed, now, size)`. State gains `seed` and `retries`. Return gains `retry: boolean` (the shown
  card is a retry). `card = played[index]`, `total = played.length`. In `answer()`: `wrong = isWrong(answered)`,
  `next = addRetry(cards, retries, index, wrong, seed)` computed synchronously; `show()` also does
  `setRetries(next)`; the slot write uses `next`; when `retry` is true the chain skips `storeSchedule` and calls
  `recordAnswer(answered, null)`. `next()` ends after `played.length`.
- Drills: `BasicDrillProps` / `AdvancedDrillProps` gain `deckSize?: DeckSize` (test hook, deck mode only; the route
  passes none). Both pass `retry: run.retry` into `buildAnswerRecord`.
- Summary: `DeckSummaryData` gains `retries: readonly RetryRow[]`, `RetryRow = WrongRow & { readonly grade: string }`
  (`gradeText`, "Wrong" for a time-out). Accuracy, Major, median and Wrong rows use `countedAnswers(records)`.

### Rules and algorithms
- R1 placement (A-1), worked examples on base cards b1..bn:
  - n=10, b2 Wrong → retry at index 5 → card 6; total 11; "2 / 11" (AC#1).
  - n=10, b9 Wrong → min(12, 10) = 10 → card 11 after b10 (AC#2). b9 and b10 both Wrong → indices 10, 11.
  - n=20, b1..b7 Wrong, retries Correct → played b1 b2 b3 b4 R1 R2 R3 R4 b5 b6 b7 b8 R5 b9..b20; indices
    [4,5,6,7,12]; b6, b7 get none; total 25 (AC#3).
  - Last card Wrong → retry is the next and last card.
- R2 Retry answer: graded and shown with the normal feedback; record `retry: true`; no retry of it; no schedule
  change; not counted.
- R3 Summary (Q-5 Recommended): after the Wrong list (or the actions when there is none), only when ≥ 1 retry:
  `<h2 id="retry-cards">Retry cards</h2>` and `<ul class="wrong-cards retry-cards" aria-labelledby="retry-cards">`,
  one `<li>` per retry in answer order:
  `<span class="wrong-card"><span data-part="tag">Retry</span> · <span data-part="hand">KQo</span> · <span data-part="spot">LJ (Middle) unopened</span></span>`
  and `<span class="wrong-answers"><span data-part="grade">Correct</span> · Your answer: <span data-part="answer">Raise</span> · Chart: <span data-part="chart">Raise</span></span>`.
  Basic rows: no spot span, "Your pick:" / "Hand's tier:". The progress line reads `<played>/<played>`, e.g. "11 / 11".

### Error handling and configuration
- Invalid input to `addRetry` (`at` outside 0..total−1): `RangeError('Invalid retry position <n>')`.
- Lesson + retry: RangeError (A-10). Failed writes: as today (logged, answer counts, A-6).
- Migration failure: the whole upgrade rolls back (TASK-2.6), the app falls back to in-memory with the notice.
- No new setting, env var or user-visible error text.

## 6. Behaviour specification

### SPEC-01: Card 2 Wrong in a 10-card deck comes back as card 6; 11 cards, "2 / 11"
- Verifies: AC#1
- Behaviour: Given a provider over a memory store and `<BasicDrill seeds={seedsOf(S)} deckSize={10}/>` (Q-2), When
  card 2 is answered with a Wrong tier and every other shown card with its own tier, Then after card 2's feedback the
  progress reads "2 / 11"; cards 3–5 are base cards 3–5; card 6 has card 2's hand class and codes equal to
  `retryCard(base[1], S, 0)`; exactly 11 cards are shown before "Deck complete" and "11 / 11". Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::in a 10-card deck card 2 answered Wrong comes back as card 6 and the progress reads 2 / 11`

### SPEC-02: Card 9 Wrong with 1 card left: retry is card 11, then the summary
- Verifies: AC#2
- Behaviour: Given the SPEC-01 setup, When card 9 is answered Wrong and the rest Correct, Then card 10 is base card
  10, card 11 has card 9's hand, and Continue on card 11 shows "Deck complete" with "11 / 11". The stored slot has
  `retries` of length 1 with `index` 10. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::in a 10-card deck card 9 answered Wrong gets its retry as card 11 at the end before the summary`

### SPEC-03: At most 5 retries; total stops at 25
- Verifies: AC#3
- Behaviour: Given a 20-card Advanced deck (route default size), When base cards 1–7 are answered Wrong and every
  other card (retries included) with its chart answer, Then the progress after each answer follows R1 ("1 / 21",
  "2 / 22", "3 / 23", "4 / 24", then "/ 24" until b5, "9 / 25", "10 / 25", "11 / 25", …), 25 cards are shown, the
  summary reads "25 / 25", the store holds 25 answers of which 5 have `retry: true`, and the slot's retry indices are
  [4, 5, 6, 7, 12]. Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::a 20-card deck with 7 Wrong cards in its first 12 adds exactly 5 retries and stops at 25`

### SPEC-04: A retry answered Wrong is not retried
- Verifies: AC#4
- Behaviour: Given a 10-card Basic deck, When card 1 and its retry (card 5) are both answered Wrong and the rest
  Correct, Then the total stays 11, exactly 11 cards are shown, and card 1's hand is shown exactly twice.
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::a retry answered Wrong again does not come back`

### SPEC-05: A retry shows its feedback and is listed marked Retry with its grade
- Verifies: AC#5
- Behaviour: Given an Advanced 10-card deck where card 1 is answered Wrong, When its retry is answered with its chart
  answer, Then the feedback `role="status"` reads "Correct" and Continue shows; at the end the h2 "Retry cards" list
  has one row whose `[data-part]` texts are tag "Retry", the hand, `spotText(spot)`, grade "Correct", answer and
  chart (R3); the Wrong list holds card 1 only. Same for a Basic deck: no spot, grade "Correct". Ends with `}, 30_000);`.
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::a retry card shows its grade feedback and the summary lists it marked Retry with its grade`

### SPEC-06: Retries are left out of the summary's figures
- Verifies: AC#6
- Behaviour: Given 11 Basic records of one deck: 9 Correct (1000 ms), 1 Wrong (1000 ms) and 1 `retry: true` Wrong
  (9000 ms), When `<DeckSummary answered={11} total={11} records={…}/>` renders (A-11), Then Accuracy "90.0% (0
  Acceptable)", Correct "9", Acceptable "0", Wrong "1", Major "0", Median "1.0 s"; the Wrong list has 1 row; the
  Retry cards list has 1 row tagged "Retry". Also with a discriminating set (5 counted at 1000 ms, 3 retries at
  9000 ms) the median stays "1.0 s".
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::a deck with 9 Correct and 1 Wrong whose retry is Wrong in 9.0 s reads 90.0% and a median of 1.0 s with the retry listed separately`

### SPEC-07: A retry answered Correct keeps the card in box 1 with the same due time
- Verifies: AC#7
- Behaviour: Given StorageGate over fake-indexeddb, `Date.now` = T, a 10-card Basic deck, When card 1 is answered
  Wrong at T (schedule `{box: 1, dueAt: T, answeredAt: T}`) and, at T + 60 000, its retry is answered Correct, Then
  the stored schedule for card 1's key is still `{box: 1, dueAt: T, answeredAt: T}`, the session schedule (Probe)
  equals it, and the stored retry record has `retry: true`, grade "correct".
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::a retry answered Correct leaves the card in box 1 with the same due time`

### SPEC-08: A level-1 retry does not move the unlock window
- Verifies: AC#8
- Behaviour: (Q-4 Recommended) Given a provider whose session holds 45 level-1 Advanced answers all Correct, When an
  Advanced deck's card 1 is answered Wrong, cards 2–4 Correct and card 5 (its retry) Correct, Then the 5th stored
  record has `retry: true`; `countedAnswers(session.answers)` has 49 records; `unlockedLevels(session.answers)` is
  [1] (counting the retry would give 50 with 49 credited and unlock level 2: the test asserts that too, on the
  history with the flag cleared); and a new Advanced deck mounted next writes a slot whose card keys are all
  `adv:<seat>:unopened:<hand>`. Unit part: 49 Correct + 1 retry-flagged Correct → [1]; 49 Correct + 1 Correct → [1, 2].
- Verification: acceptance `src/ui/deck-retry.acceptance.test.tsx::a level-1 retry answered Correct is stored flagged and leaves level 2 locked for the next deck`

### SPEC-09: Time-outs count as Wrong in the level window (5 vs 6 boundary)
- Verifies: AC#9
- Behaviour: Given 50 level-1 Advanced records (UTG unopened AA), When the last 50 are 6 time-outs carrying
  `grade: 'correct', timedOut: true` and 44 Correct, Then `unlockedLevels` is [1]; with 5 such time-outs and 45
  Correct it is [1, 2]. Same with the time-outs first or last in the window.
- Verification: acceptance `src/core/level/level-counted.test.ts::6 time-outs and 44 Correct as the last 50 keep the next level locked even with a credited grade`

### SPEC-10: e2e journey: a Wrong card comes back after 3 other cards
- Verifies: AC#1, DoD#7, DoD#2
- Behaviour: Given the page clock fixed at `Date.UTC(2026, 0, 1)` and a fresh install, the expected deck =
  `buildBasicDeck({size: 20, schedules: new Map(), now: FIXED, seed: clockSeed(FIXED)})` (Q-2: route size 20). When the
  learner plays Basic drill with `press('Enter')`, card 2 answered with a Wrong tier and every shown card otherwise
  with its own tier (class from the shown codes), Then "2 / 21" shows after card 2; card 6's codes equal
  `retryCard(deck[1], seed, 0)`'s; 21 cards are shown; "Deck complete" and "21 / 21"; Accuracy "95.0% (0
  Acceptable)", Correct "19", Wrong "1"; one "Retry cards" row tagged "Retry" with grade "Correct"; the raw
  `answers` store holds 21 records, exactly one with `retry: true`, and the raw schedule of card 2's key is
  `{box: 1, dueAt: FIXED, answeredAt: FIXED}`; every request went to `http://localhost:4173`. 375 × 667 projects only.
- Verification: acceptance `e2e/deck-retry.spec.ts::a card answered Wrong comes back once after 3 other cards and the deck ends after 21 cards`

### SPEC-11: One counted-answers selector drops every retry-flagged record
- Verifies: DoD#1
- Behaviour: `countedAnswers` over a mix (retry true/false/absent, every mode) returns exactly the non-retry ones in
  order, never a `retry: true` record, does not mutate input, accepts any iterable. The only non-test callers of
  `accuracyOf` are `level.ts` (over counted records) and `deck-summary.ts` (over counted records), and both import
  `countedAnswers`.
- Verification: unit `src/core/record/counted-answers.test.ts` and command `grep -rln "accuracyOf(" src --include=*.ts | grep -v test | xargs grep -L countedAnswers | grep -v accuracy.ts` prints nothing

### SPEC-12: Placement, cap and suit rules in the core module
- Verifies: AC#1, AC#2, AC#3, AC#4
- Behaviour: R1 examples; `addRetry` returns the same array for a non-Wrong answer, a retry card, and at 5 retries;
  Acceptable → none, Major → retry, time-out with credited grade → retry; indices strictly increase; `retryCard`
  keeps hand, spot, prior, key, origin, gives a valid combo of the class, is deterministic in (seed, k); RangeError
  for a bad `at`.
- Verification: unit `src/core/deck/retry.test.ts`

### SPEC-13: Stored records carry the retry flag and old stores migrate
- Verifies: AC#8, DoD#2
- Behaviour: Given a database at version 1 holding 1 000 v1 answer records (14 keys, written with a v1-only schema),
  When the production store opens, Then the version is 2, every record equals its old value plus `schemaVersion: 2,
  retry: false` with the same key, `loadProgress` returns `loaded` with them, and an invalid value is left as is
  (load `unreadable`). A record with `retry: 'yes'`, 14 keys or version 1 fails `isAnswerRecord`.
- Verification: acceptance `src/storage/answer-migration.acceptance.test.ts::a version 1 store opens at version 2 with every answer record flagged retry false and nothing lost`

### SPEC-14: Deck-run edge cases
- Verifies: AC#5, AC#7
- Behaviour: A failed write of the Wrong answer still adds its retry (A-6); outside a provider retries still happen
  and nothing is written; for a retry answer `putEntry('schedules', …)` is never called; the slot written after the
  Wrong answer has its `retries` entry; a double tap on a retry's answer stores one record; "Another deck" starts with
  no retries.
- Verification: unit `src/ui/deck-drill.test.tsx::retry cards in a deck run`

### SPEC-15: Re-pinned locked tests keep every assertion
- Verifies: DoD#2
- Behaviour: Every §10 re-pin passes; `e2e/deck-end.spec.ts` passes unedited.
- Verification: command `npx vitest run src/core/record/answer-record.test.ts src/ui/LessonPractice.test.tsx src/storage/migrations.acceptance.test.ts src/storage/app-storage.acceptance.test.ts src/ui/StorageGate.test.tsx src/ui/deck-progress.acceptance.test.tsx src/ui/deck-summary.acceptance.test.tsx && npx playwright test e2e/deck-summary.spec.ts e2e/basic-drill-seed.spec.ts e2e/deck-end.spec.ts`

### SPEC-16: Full suites pass
- Verifies: DoD#2
- Behaviour: Every unit, acceptance and e2e test passes.
- Verification: command `npm test && npm run e2e`

### SPEC-17: Lint, typecheck and Prettier clean
- Verifies: DoD#3
- Behaviour: Zero errors or warnings.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-18: Coverage thresholds hold
- Verifies: DoD#4
- Behaviour: `src/core/**` ≥ 90% lines, overall ≥ 70%.
- Verification: command `npm test`

### SPEC-19: The summary with retry rows passes the layout sweep
- Verifies: DoD#5, DoD#6, DoD#9
- Behaviour: One state appended to `SWEEP_STATES`: "Deck summary with 20 Wrong and 5 Retry Advanced cards, longest
  rows" — back link + `DeckSummary` 25 / 25 with the 7.4 longest-row fixture plus 5 `retry: true` records in the same
  spot. Check: 20 `ul.wrong-cards:not(.retry-cards) li`, 5 `ul.retry-cards li` each containing "Retry", actions in the
  first 667 px (`expectActionsInFirstScreen`), `expectInView(page, 'ul.retry-cards li', …)`. Zero axe violations,
  no horizontal scroll at 320–1440, controls ≥ 44 × 44. No existing entry, helper or probe changes.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-20: README describes retries and the format change
- Verifies: DoD#8
- Behaviour: README's drill paragraphs describe the retry card (after 3 cards or at the end, at most 5, never twice,
  total grows, "Retry cards" in the summary, not counted, box unchanged); the storage section says records carry
  `retry`, the schema version is now 2 with a 1→2 step, and the slot's `retries` entries; names `e2e/deck-retry.spec.ts`.
  `tests/readme.test.ts` passes.
- Verification: command `grep -n "Retry cards" README.md && grep -n "now 2" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- Several pending retries / several at the end: SPEC-12, SPEC-03. Wrong on the last card: SPEC-12.
- Cap reached: SPEC-03. Retry Wrong again: SPEC-04. Acceptable/Major/time-out: SPEC-12.
- Failed write, no provider, double tap, Another deck: SPEC-14.
- Old v1 records, bad values in the store, failed migration: SPEC-13 and TASK-2.6's rollback.
- An older cached app after the upgrade: cannot open v2 → in-memory with notice (existing behaviour), no Reset prompt.
- Lesson practice and stream drills: no retries (unchanged code paths; A-10 guards lesson records).
- Concurrency across tabs: an open old tab is closed by `onversionchange` (TASK-2.6 A-4).

## 8. Security considerations
- Trust boundary: stored answer records are read at launch and validated by `isAnswerRecord` (exact 15 keys,
  `schemaVersion 2`, boolean `retry`); one invalid record → `unreadable`, as today. The migration only adds two fixed
  values to values that already look like v1 records (A-9) and runs inside the one versionchange transaction, so a
  failure leaves the v1 data intact.
- The slot's new `retries` entries are written only from the run's own cards; TASK-7.6 must validate them on read
  (index ascending, in range, ≤ 5, key parseable, codes form the hand).
- Data-loss risk: a one-way DB version bump; an older app cannot open it but cannot offer Reset either.
- Randomness: retry suits from the seeded source (not security-relevant); no `Math.random`.
- Injection: all new text is React text nodes. No network call added (SPEC-10 asserts one origin). Logs unchanged.
- New dependencies, authn/authz, secrets: N/A.

## 9. Non-functional
- Migration: one cursor pass; TASK-2.6 already runs 1 000 records well within the default test timeout.
- `playedCards` / `countedAnswers` are O(n) per render over ≤ 55 cards / the session history.
- Tests playing 20+ cards end with `}, 30_000);`. No slow-tagged tests. One new e2e journey (21 Basic cards,
  keyboard) in the 375 × 667 projects only.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open http://localhost:5173/limitflash/ → Basic drill; answer card 2 wrong, see "2 / 21",
  card 6 is the same hand, the summary lists it under "Retry cards".
- E2E command: `npm run e2e`
- New tests: `src/ui/deck-retry.acceptance.test.tsx` → SPEC-01..08; `src/core/level/level-counted.test.ts` → SPEC-09;
  `e2e/deck-retry.spec.ts` → SPEC-10; `src/storage/answer-migration.acceptance.test.ts` → SPEC-13;
  `src/core/record/counted-answers.test.ts` → SPEC-11; `src/core/deck/retry.test.ts` → SPEC-12;
  `src/ui/deck-drill.test.tsx` → SPEC-14 (unlocked).
- Locked re-pins (owners from `locked_tests`; expected values / inputs only, no assertion removed or weakened):
  - `src/core/record/answer-record.test.ts` [TASK-1.9]: the three `toStrictEqual` literals (lines ~33, ~104, ~144):
    `schemaVersion: 1` → `2`, add `retry: false` after `lessonId`.
  - `src/ui/LessonPractice.test.tsx` [TASK-3.2] (line ~143): same two edits in the record literal.
  - `src/storage/migrations.acceptance.test.ts` [TASK-2.6]: header comment (line 11) "the production schema is now
    version 2 (TASK-7.5)"; `seedV1` opens `openProgressStore(factory, DB_NAME, { version: 1, steps: [step0] })`;
    line 159 `toBe(1)` → `toBe(2)`. Fixture schemas 2/3 unchanged.
  - `src/storage/app-storage.acceptance.test.ts` [TASK-2.7] (line ~216): variant `{ ...r, schemaVersion: 2 }` →
    `{ ...r, schemaVersion: 3 }`.
  - `src/ui/StorageGate.test.tsx` [TASK-2.7] (line ~360): `newer.open(DB_NAME, 2)` → `newer.open(DB_NAME, 3)`.
  - `src/ui/deck-progress.acceptance.test.tsx` [TASK-7.3]: (1) "a fresh Basic drill…" builds `deck` before the loop
    and answers each shown card with `TIER_NAMES[tierOf(deck[shown.length - 1].hand)]` instead of "Premium";
    (2) "an Advanced deck of 20 reads 7 / 20…": `seedsOf(5)` → `seedsOf(18)` plus a precondition that cards 0–6 of
    that deck grade Fold non-Wrong; (3) "a Basic card answered Wrong in a finished deck…": iterate
    `[...deck1.slice(0, 4), deck1[0], ...deck1.slice(4)]` (the retry of card 0 at index 4, answered with its tier);
    (4) "continuing after the 20th card…": answer each card with its own tier (Basic, seed 17 deck) / chart answer
    (Advanced, seed 18 deck) instead of Premium / first legal.
  - `src/ui/deck-summary.acceptance.test.tsx` [TASK-7.4]: `playAdvanced` / `playBasic` gain a `seed` argument and
    walk `playedCards(deck, retries)`, updating `retries` with `addRetry` after each answer; retry cards are answered
    with their chart answer / tier and checked against `retryCard` codes; `pick` keeps the base index. The
    "40 finished deck records…" test answers each card with its own tier (class from the shown codes) instead of
    "Premium", so `answers` stays 60.
  - `e2e/deck-summary.spec.ts` [TASK-7.4]: the loop walks `[d0, d1, d2, d3, r0, r1, r2, d4..d19]` (`rk =
    retryCard(deck[k], seed, k)`, answered with the chart answer); "20 / 20" → "23 / 23". All figures and Wrong rows
    unchanged.
  - `e2e/basic-drill-seed.spec.ts` [TASK-4.2]: `expectedCodes()` walks deck 1 with `addRetry` under the
    `TIERS[i % 5]` cycle over played cards, schedules only from non-retry answers, then deck 2; the deck-end check
    `i === DECK_SIZE - 1` → `i === deck1Played - 1`. CARD_COUNT stays 30.
  - `e2e/layout-sweep.spec.ts` [TASK-2.1, 2.7, 2.9, 3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5, 6.6]:
    additive only (SPEC-19).
- Checked and not edited: `e2e/deck-end.spec.ts` [TASK-7.3] (all answers Correct → no retry, contrary to the task
  note); `src/ui/deck-drill.acceptance.test.tsx`, `e2e/deck-storage.spec.ts` [TASK-7.15] (≤ 3 cards; deck-record
  literals only); `src/core/level/level.test.ts` [TASK-5.6] (`retry` optional in `LevelAnswer`).
- Unlocked follow-ons: `answer-record-rules.test.ts:159` (version 2, 15 keys), `progress-store.test.ts:62`
  (version 2), `migrations.test.ts` as needed, `deck-drill.test.tsx` (answers that would now add retries),
  `deck-summary.test.ts`, `deck-record.test.ts:42`.
- Judge scenario: `npm run build && npm run preview -- --port 4173`, open http://localhost:4173/limitflash/ → Basic
  drill; answer card 2 wrong, check "2 / 21" and card 6 = same hand; finish; check Retry cards row and figures
  exclude it; DevTools → IndexedDB `limitflash` version 2, the retry record has `retry: true`.

## 11. Open questions
- None. Q-1..Q-5 auto-accepted (recommended) — see qa.md. AC#8 reworded under Q-4.
  database version 2 with a 1→2 migration step (TASK-2.6 machinery) adding `retry: false`; strict validation of 15
  keys. Alternatives: (b) keep version 1, write `retry` on new records, readers treat a missing key as false (two
  shapes on disk; an older app sees new records as invalid and offers Reset); (c) key only on retry records (breaks
  TASK-1.9's every-key rule).]
  Recommended (a): add a `deckSize` test-hook prop for acceptance tests (10-card decks exactly as written) and run
  the e2e on the route's 20-card deck ("2 / 21", retry as card 6, 21 cards). Alternatives: (b) pull Settings deck
  size into this story; (c) a URL/test-only switch in production code.]
  played order, `cards` stays the base deck, `position` counts played cards, slot schemaVersion stays 1.
  Alternatives: (b) put retries into `cards` and keep `retries: number[]` indices (breaks a locked TASK-7.3 slot
  assertion); (c) store only original indices and recompute suits.]
  counted level-1 answer, so 49 Correct + that Wrong fill the window (49/50) and unlock level 2. Recommended (a):
  "Given 45 counted level-1 Correct answers, When card 1 is answered Wrong, cards 2–4 Correct and its retry Correct,
  Then the retry is stored flagged, 49 answers are counted, level 2 stays locked and a new Advanced deck deals only
  level-1 cards". Alternatives: (b) test only at the core level with an injected retry-flagged record; (c) 29
  Correct + a deck whose last card is Wrong.]
  row "Retry · KQo · LJ (Middle) unopened" over "Correct · Your answer: Raise · Chart: Raise" (Basic: "Your pick" /
  "Hand's tier", no spot). Alternatives: (b) retry rows inside the Wrong list with a Retry tag; (c) one line
  "Retry · KQo — Correct"; (d) a figure "Retry cards 2" in the figures list.]

## 12. Clarifications log
See `doit/TASK-7.5/qa.md`.
