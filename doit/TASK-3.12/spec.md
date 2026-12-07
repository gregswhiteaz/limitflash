# Spec: TASK-3.12 — Keep lesson practice out of my accuracy, levels, mastery, rank and totals

Status: READY (approved 2026-12-07)
Task: TASK-3.12 · Parent/epic: TASK-3 (Learn the chart) · Requirements: REQ-014.3, REQ-014.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The one counted-answers selector (`countedAnswers` / `isCounted`, TASK-7.5) also drops records with mode
`lesson`, so every counted figure (accuracy, level unlocks, deck summary, and the future mastery, rank and
cards-answered total of E09) inherits the rule. Lesson records stay in the full answer history and keep moving
the card's Leitner schedule, so a lesson Wrong card is due in the next drill deck. Core-only change; no UI, no e2e.

## 2. Scope
- In scope:
  - `isCounted` returns false for `mode === 'lesson'` as well as `retry === true`; `countedAnswers` inherits it.
  - One new acceptance test file for AC#1–#4; re-pin the unlocked unit test `counted-answers.test.ts`.
  - README: one sentence next to the existing `countedAnswers` paragraph.
- Not doing (owner in brackets):
  - Mastery, rank, cards-answered total, Progress screen, missed-card recall [TASK-9.x; recall reads the full
    history, not the selector]. No new consumer is wired here.
  - Any change to `level.ts`, `deck-summary.ts`, `store-answer.ts`, `deck.ts`, the record format, storage, UI or
    e2e. No new dependency, npm script, CI job or `*.slow.*` test.
- Scope budget: files=4, lines=180   (counted-answers.ts ~6, counted-answers.test.ts ~12, new acceptance test
  ~150, README ~3)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The selector's input type widens to `{ readonly mode?: string; readonly retry?: boolean }` (mode optional, plain `string`) | yes | Every current caller (`LevelAnswer`, `AnswerRecord`, the unit fixtures with `mode: string`, `isCounted({})`) compiles unchanged; only the literal `'lesson'` is excluded | Required `mode: RecordMode` (forces fixture edits in the TASK-7.5 unit test) |
| A-2 | The "cards-answered total" in AC#1/#3 is asserted as `countedAnswers(history).length`; no total function exists yet (TASK-9.x owns it) | yes | The story proves the selector's output, which every total reads | Add a `cardsAnswered()` helper now (scope creep) |
| A-3 | `level.ts:55` already skips non-Advanced/Focus modes, so lesson records were already out of level unlocks; the code stays as is and still reads through the selector | yes | Single selector kept; no redundant edit | Drop the mode check in level.ts (changes TASK-5.6 behaviour for `basic`) |

## 3. Current system
- Selector: `src/core/record/counted-answers.ts:4-13` — `isCounted` drops only `retry === true`; the doc comment
  at `:9` already names TASK-3.12 as the place for the Lesson exclusion.
- Consumers (all non-test uses, `grep countedAnswers src`):
  - `src/core/level/level.ts:54-55` — `newestUnlockedLevel` iterates `countedAnswers(history)` and then skips any
    mode other than `advanced`/`focus`. Lesson records were already ignored (A-3); behaviour unchanged.
    `src/core/level/level-rules.test.ts:68` (TASK-5.6, unit) already pins lesson records as ignored and stays green.
  - `src/core/deck/deck-summary.ts:95` — `summarizeDeck(records)` over one deck's records from `useDeckRun`;
    deck records are always `basic`/`advanced`/`focus` with a deck id (`buildAnswerRecord`,
    `src/core/record/answer-record.ts:108-114` forbids a lesson record with a deck id). Unaffected.
  - Test only: `src/ui/deck-retry.acceptance.test.tsx:526` (locked, TASK-7.5) counts a deck session's answers —
    no lesson records, still 49.
- Lesson records: written with `mode: 'lesson'`, `deckId: null`, `lessonId` and never `retry: true`
  (`src/ui/LessonPractice.tsx:128-138,178-188`; `answer-record.ts:108-112`) and saved through `storeAnswer`
  (`src/ui/LessonPractice.tsx:80`), which appends the record and moves its `basic:<hand>` /
  `adv:...` schedule (`src/storage/store-answer.ts:12-37`). A Wrong grade gives box 1, `dueAt = answeredAt`
  (`src/storage/store-answer.test.ts:41`).
- Next Basic deck: `buildBasicDeck({ size, schedules, now, seed })` deals due cards first with origin `'due'`
  (`src/core/deck/deck.ts:66-91,104-115`); schedules come from `schedulesFrom(readEntries('schedules'))`
  (`src/core/schedule/schedule.ts:121`). So AC#4 already holds; this story proves it with a test.
- Accuracy: `accuracyOf` / `formatPercent` (`src/core/accuracy/accuracy.ts:23,48`) — "80.0%", "—" when empty.
- Tests: Vitest (`npm test`, coverage via v8, `vite.config.ts:23-39`); `*.acceptance.test.ts` naming used for
  locked behaviour tests (`src/storage/progress-store.acceptance.test.ts`).
- Existing code to reuse:
  - `src/core/record/answer-record.ts` → `buildAnswerRecord` for every fixture record.
  - `src/storage/memory-store.ts` → `createMemoryProgressStore` as the stored history.
  - `src/storage/store-answer.ts` → `storeAnswer` to store records and schedules the way practice does.
  - `src/core/schedule/schedule.ts` → `schedulesFrom`, `src/core/deck/deck.ts` → `buildBasicDeck`.
  - `src/core/level/level.ts` → `unlockedLevels`; `src/core/accuracy/accuracy.ts` → `accuracyOf`, `formatPercent`.
  - `src/core/cards/cards.ts` → `makeCard`; `src/core/deal/basic-deal.ts` → `dealBasicCard` for valid hole cards
    (as `src/core/level/level-counted.test.ts:9-20` and `src/storage/store-answer.test.ts:23-35` do).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Exclude by mode inside `isCounted` (`answer.retry !== true && answer.mode !== 'lesson'`) | Separate `isLesson` filter at each consumer; a new record flag | Task Notes: "Exclude by mode, not by a separate flag"; one selector for every consumer | no | n/a |
| D-2 | One acceptance file in `src/storage/` (AC#1 and #4 read a stored history) | Split core/storage files | Smallest footprint; storage tests already import core | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/record/counted-answers.ts` — add the lesson rule (D-1, A-1); update the doc comments.
- `src/core/record/counted-answers.test.ts` — re-pin expected values for the lesson fixture (§10); no assertion dropped.
- `src/storage/lesson-counted.acceptance.test.ts` — new; AC#1–#4.
- `README.md` — one sentence (DoD#7).

### Components, interfaces and data
- `isCounted(answer: { readonly mode?: string; readonly retry?: boolean }): boolean` — false when
  `retry === true` or `mode === 'lesson'`; true otherwise (including `{}`).
- `countedAnswers<T extends { readonly mode?: string; readonly retry?: boolean }>(answers: Iterable<T>): T[]` —
  unchanged contract otherwise: order kept, input not mutated, any iterable.

### Rules and algorithms
- MIX fixture of the unit test (ids 1..6: basic, advanced+retry, focus, lesson, basic+retry, advanced) →
  counted ids `[1, 3, 6]` (was `[1, 3, 4, 6]`).

### Error handling and configuration
- None: pure filter, never throws.

## 6. Behaviour specification

### SPEC-01: Lesson records are left out of the counted history and its accuracy and total
- Verifies: AC#1, DoD#1
- Behaviour: Given a memory store holding, via `storeAnswer`, 10 Basic drill records (`mode 'basic'`, deck id
  `deck-1`; 8 graded Correct, 2 Wrong) and 5 lesson-1 practice records (`mode 'lesson'`, `lessonId 'lesson-1'`,
  all Correct), When `countedAnswers(await store.readAnswers())` runs, Then it returns exactly the 10 drill records
  in stored order (`toStrictEqual`), `accuracyOf` of it has `answered 10, correct 8, wrong 2`,
  `formatPercent` gives `"80.0%"`, and its length (the cards-answered total, A-2) is 10. Control: `accuracyOf` of
  the full history has `answered 15`.
- Verification: acceptance `src/storage/lesson-counted.acceptance.test.ts::lesson practice records are left out of counted answers, accuracy and the total`

### SPEC-02: Lesson Advanced practice never unlocks level 2
- Verifies: AC#2
- Behaviour: Given 49 level-1 Advanced drill records (`mode 'advanced'`, UTG unopened AA, Raise, Correct), When
  5 lesson-2 practice records in unopened spots answered Correct (`mode 'lesson'`, `lessonId 'lesson-2'`) follow
  them and `unlockedLevels` runs, Then the result is `[1]`; control: with one more Advanced Correct drill record
  instead, `[1, 2]`.
- Verification: acceptance `src/storage/lesson-counted.acceptance.test.ts::lesson practice cards do not unlock level 2`

### SPEC-03: Only lesson and retry records means an empty counted history
- Verifies: AC#3
- Behaviour: Given 3 lesson-1 practice records and 2 retry-flagged Basic drill records (`retry: true`) and nothing
  else, When `countedAnswers` runs, Then it returns `[]`; `accuracyOf([])` has `answered 0, ratio null`,
  `formatPercent` gives `"—"`, `unlockedLevels` gives `[1]`, and the total is 0.
- Verification: acceptance `src/storage/lesson-counted.acceptance.test.ts::only lesson and retry records count as nothing`

### SPEC-04: A lesson Wrong card stays in the history and is dealt due in the next Basic deck
- Verifies: AC#4
- Behaviour: Given an empty memory store and 72o answered `premium` (graded Wrong) as a lesson-1 practice card at
  `T`, stored with `storeAnswer`, When the full history is read and `buildBasicDeck({ size: 10, schedules:
  schedulesFrom(await store.readEntries('schedules')), now: T, seed: 1 })` runs, Then `readAnswers()` equals
  `[record]` with `mode 'lesson'`, `grade 'wrong'`, `retry false`; `countedAnswers` of it is `[]`; and the deck
  holds exactly one card with hand `72o`, key `basic:72o`, origin `'due'`, at index 0.
- Verification: acceptance `src/storage/lesson-counted.acceptance.test.ts::a lesson Wrong card stays in the history and is dealt due next deck`

### SPEC-05: Selector unit rules
- Verifies: AC#1, AC#3
- Behaviour: `isCounted({ mode: 'lesson' })` and `isCounted({ mode: 'lesson', retry: false })` are false;
  `isCounted({ mode: 'basic' })`, `{ mode: 'advanced', retry: false }`, `{ mode: 'focus' }` and `{}` are true;
  `{ retry: true }` false. MIX → `[1, 3, 6]` for array, generator and Set; input not mutated; `[]` → `[]`.
- Verification: unit `src/core/record/counted-answers.test.ts`

### SPEC-06: Quality gates and no screen or network change
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Lint (zero warnings), typecheck and Prettier pass; coverage stays ≥ 90% pure / ≥ 70% overall; no
  file under `src/ui/`, `e2e/` or `index.html` changes, so no screen, control or layout-sweep state is new or
  changed (DoD#4, #5, #8 N/A) and no request to another origin is added.
- Verification: command `npm run lint && npm run typecheck && npm test && test -z "$(git diff --name-only db462a0 -- src/ui e2e index.html)"`

### SPEC-07: README states the rule
- Verifies: DoD#7
- Behaviour: The README paragraph on `countedAnswers` (`README.md:79-82`) says lesson practice answers are left out
  of every counted figure the same way, while they still update the card's review schedule.
- Verification: manual `README.md` review

## 7. Edge cases
- Empty history → `[]` (SPEC-05). Only excluded records → `[]` (SPEC-03).
- A lesson record with `retry: true` cannot be built (`answer-record.ts:112`) — N/A.
- Lesson Advanced records were already ignored by levels (A-3) — pinned by SPEC-02 and `level-rules.test.ts:68`.
- Deck summary never sees lesson records (§3) — N/A.
- Concurrency, permissions, interruption — N/A (pure filter).

## 8. Security considerations
N/A: no input boundary, storage format, dependency, randomness or network change. Fixed test seed only.

## 9. Non-functional
No new hot path; `countedAnswers` stays one linear pass. No slow tests.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — no user-visible change; the behaviour is exercised by `npx vitest run src/storage/lesson-counted.acceptance.test.ts`
- New tests: `src/storage/lesson-counted.acceptance.test.ts` → SPEC-01..04 (acceptance, locked after first green).
- Re-pins (unlocked unit test, owner TASK-7.5; not in any `locked_tests`): `src/core/record/counted-answers.test.ts`
  - test 1 title → "countedAnswers keeps the non-retry, non-lesson records in order and drops every retry-flagged and lesson one"; `[1, 3, 4, 6]` → `[1, 3, 6]`; keep the `retry === true` check and add `counted.some((a) => a.mode === 'lesson')` → false.
  - test 2: both `[1, 3, 4, 6]` → `[1, 3, 6]`.
  - test 3 title → "isCounted is false for retry: true and for mode lesson"; keep its 3 assertions; add the SPEC-05 cases.
- Locked tests checked and unaffected: `src/ui/deck-retry.acceptance.test.tsx`, `src/core/level/level-counted.test.ts`,
  `e2e/deck-retry.spec.ts` (TASK-7.5); `src/core/level/level.test.ts` (TASK-5.6); `src/ui/deck-summary.acceptance.test.tsx`,
  `e2e/deck-summary.spec.ts` (TASK-7.4); `src/core/lesson/practice.test.ts` (TASK-3.2) — none feed lesson records
  to the selector expecting them counted. No locked re-pin.
- End-to-end: none (no UI change).

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-3.12/qa.md`.
