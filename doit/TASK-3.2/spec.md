# Spec: TASK-3.2 — Practise 5 Basic cards at the end of lesson 1

Status: READY (approved 2026-12-06)
Task: TASK-3.2 · Parent/epic: TASK-3 (Learn the chart) · Requirements: REQ-012.3, REQ-014.2, REQ-042.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Lesson 1's last page gets a button that starts the lesson's practice: 5 Basic cards whose hand classes are drawn
without repeats from the 169 classes with the seeded random source. Each card uses the same card view, five
tier answers and feedback as the Basic drill, and a count "<n> / 5" is shown. Every answer is graded like a
Basic drill card and saved as an answer record with mode `lesson` and lesson id `lesson-1` (no deck id). The
card's Leitner schedule under `basic:<hand>` is then updated with TASK-7.1's `scheduleAnswer`. This makes the
story the first writer of answer records and schedules from the UI, through a small shared helper
`storeAnswer` that TASK-7.15 can reuse. After the 5th card's Continue, the practice ends (no retry card) and the
Learn lesson list is shown.

## 2. Scope
- In scope:
  - `src/core/lesson/practice.ts` (pure): `PRACTICE_CARD_COUNT = 5`, `hasBasicPractice(lesson)`,
    `dealBasicPractice(random)`.
  - `src/storage/store-answer.ts`: `storeAnswer(store, record)`. It appends the record, reads the card's stored
    schedule, applies `scheduleAnswer` and puts the new schedule.
  - `src/ui/BasicDrill.tsx`: extract the existing hole cards + tier answers + Feedback markup into an exported
    `BasicCardView`, which `BasicDrill` and the practice both render. The DOM output of `BasicDrill` stays the same.
  - `src/ui/LessonPractice.tsx`: the thin practice runner (5 cards, count, record and schedule writes, end).
  - `src/ui/Learn.tsx`: the "Start practice" button on lesson 1's last page, and the practice mode inside Learn.
  - Tests: new `src/core/lesson/practice.test.ts`, `src/storage/store-answer.test.ts`,
    `src/ui/LessonPractice.test.tsx` and `src/ui/Learn.practice.test.tsx`.
  - Locked-file edit (orchestrator unlocks it under every owner listed in §5 "Locked files"):
    `e2e/layout-sweep.spec.ts`, additive only. Two new states, plus one added `expect` line in the existing
    "Hand tiers last page" state.
  - README "Lessons" section: the practice.
- Not doing (owner in brackets):
  - Lesson completion tick, storing `lessonTicks`, and the "completed" message after the practice [TASK-3.3].
  - Replay rules [TASK-3.4] and the "Start here" marker [TASK-3.5]. Refreshing `StoredAnswersContext` after a
    stored answer [TASK-7.15 AC#4].
  - Practice for lessons 2–7 and the Advanced practice dealer [TASK-3.6/3.7/3.8].
  - Opting out of the answer timer [TASK-3.11]. There is no timer yet, so `answer` is never null here.
  - Leaving lesson answers out of accuracy, levels, mastery, rank and totals [TASK-3.12]. Today `unlockedLevels`
    already ignores non-Advanced/Focus records (`src/core/level/level.ts:52`).
  - Decks: no deck record, no `unfinishedDeck` slot write, no retry cards and no retry flag [TASK-7.x]. Storing
    Basic/Advanced drill answers and making the feedback wait for the write [TASK-7.15]. Writing schedules from
    drills [TASK-7.3/7.15]: they reuse `storeAnswer`.
  - Any change to `ProgressStore`, `memory-store.ts`, `app-storage.ts`, `StorageGate.tsx`, the schema,
    `Feedback.tsx`, `answer-record.ts`, `schedule.ts`, `lessons.ts` content, routes or Home.
  - A new e2e journey, npm script, CI job, slow test or dependency.
- Scope budget: files=11, lines=900   (practice.ts ~35; practice.test ~70; store-answer.ts ~35; store-answer.test ~120; LessonPractice.tsx ~95; LessonPractice.test ~260; Learn.tsx ~+25; Learn.practice.test ~140; BasicDrill.tsx ~±45; layout-sweep +~70; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | After the 5th card's Continue, the practice ends and Learn shows the lesson list (the same view as "All lessons"). There is no end screen in this story | yes | TASK-3.3's description: "After finishing, the learner sees that the lesson is completed and returns to the Learn screen". That story owns the completion message and tick, so this story only needs the return | An interim "Practice complete" screen; return to the lesson's page 1 |
| A-2 | The practice screen shows no "All lessons" button. The App's "Back to Home" link (`src/ui/App.tsx:24-26`) is the way out mid-practice. Nothing is stored for an unfinished practice; answers already given stay stored | yes | Keeps the card + feedback within 375 × 667 (DoD#5). Leaving mid-practice is TASK-3.3 AC#3's concern | An "All lessons" button under the card |
| A-3 | Writes run in the background: the feedback is shown at once and is not delayed by the save. Saves of one practice run in answer order through one promise chain. A failed save is logged with `console.error('Answer could not be saved', error)` and the practice continues | yes | Lessons have no deck to resume, and "saved before feedback" is a deck rule (TASK-7.15 AC#2, REQ-028.1). Same non-blocking style as the launch load errors (`src/storage/app-storage.ts:44`) | Await the save before showing feedback |
| A-4 | `storeAnswer` reads the previous schedule with the existing `readEntries('schedules')` and takes the card's key from the map. There is no new single-key read on `ProgressStore`. Read and write are two transactions | yes | No interface change, so the in-memory store, the fakes and the locked storage tests stay untouched. At most 8,112 entries (TASK-7.1 §9), read once per answer. Single user and single tab: the card's own key is never written concurrently, because the practice never repeats a class and saves are chained (A-3) | Add `readEntry(store, key)` to `ProgressStore` + both implementations; one readwrite transaction |
| A-5 | A stored schedule value that fails `isCardSchedule` (`src/core/schedule/schedule.ts:86`) counts as never answered. It is overwritten by the new schedule and logged with `console.error('Stored schedule is invalid; rescheduling', key)` | yes | Today nothing validates schedules on load (`src/storage/app-storage.ts:50`, TASK-7.1 §2). Throwing would lose the answer's schedule for good, while treating the value as new gives the safe box 1/2 | Skip the schedule write; treat as box 1 |
| A-6 | `answeredAt` = `Date.now()` and `answerMs` = `performance.now()` − the time the card appeared, both read in the click handler. The appearance time is set in a `useEffect` on the card index. This is the exact pattern of `src/ui/AdvancedDrill.tsx:89-98`. The same `answeredAt` is the schedule's `now` | yes | One clock reading per answer, so the record and the schedule agree | Separate clock reads |
| A-7 | The deal is made once when the practice opens (`useState` initialiser), from `createRandom(seed ?? clockSeed())`. A new practice (a new "Start practice" click) deals afresh | yes | Same one-stream-per-screen-open rule as `BasicDrill.tsx:19-23`. REQ-012.3 gives no repeat rule across practices | One seed per app launch |
| A-8 | The "Start practice" button appears only on the last page of a lesson where `hasBasicPractice(lesson)` is true (`lesson.number === 1`). Lessons 2–7 get their practice in TASK-3.6–3.8 | yes | REQ-012.3: lesson 1's scope is Basic cards, and other lessons' practice is Advanced. Only lesson 1 ships today (`src/core/lesson/lessons.ts:5`) | Show the button on every lesson |
| A-9 | No new e2e journey. Behaviour is covered by happy-dom component tests with the real fake-indexeddb `openProgressStore`. Fit, axe, widths, touch targets and origins come from 2 additive shared-sweep states | yes | Lean CI rule (at most one e2e journey; detail in component tests). `e2e/storage-restart.spec.ts` already proves IndexedDB survives a restart | A Learn → practice → restart e2e |

## 3. Current system
- Stack: React 19 + Vite + TypeScript. Vitest: `npm test` = `vitest run --coverage` (`package.json`), node
  environment by default, and happy-dom per file via `// @vitest-environment happy-dom`, rendered with
  `createRoot` + `act` (README "DOM component tests"). `*.slow.test.*` files run only with `SLOW_TESTS=1`
  (`vite.config.ts:6-25`). Coverage needs ≥ 70% lines overall and ≥ 90% for `src/core/**` (`vite.config.ts:38-41`).
  Playwright: `layout-sweep.spec.ts` runs in all 6 projects (Chromium/WebKit × 375×667, 390×844, 1280×800,
  `playwright.config.ts:3-33`). Baseline today (2026-12-06, branch base `332c28a`): `npx vitest run` →
  `Test Files 87 passed (87)`, `Tests 347 passed (347)`; `npx playwright test --list` → `Total: 198 tests in 13 files`.
- Pure-module lint: `src/core/**` may not import React, DOM, storage or UI (`eslint.config.js:64-93`), so the
  deal lives in `src/core/lesson/practice.ts` and the writer lives in `src/storage/`.
- Lesson 1: id `'lesson-1'`, number 1, title `'Hand tiers'` (`src/core/lesson/lessons.ts:4-7`, type
  `src/core/lesson/lesson.ts:33-41`). Learn screen: `useState<{ id; page } | null>` (`src/ui/Learn.tsx:12`), position
  `<p className="lesson-position">` (`Learn.tsx:38`), nav with Previous / Next (`page < count - 1`, `Learn.tsx:50`) /
  All lessons (`Learn.tsx:56`). The locked TASK-3.1 test asserts that the last page has no "Next" button
  (`src/ui/Learn.test.tsx:116`), so the new button must not be labelled "Next".
- Basic card UI: `BasicDrill` (`src/ui/BasicDrill.tsx:18-66`) renders h1, the `ul.hole-cards`, the
  `div.tier-answers` group ("Which tier is this hand?" + 5 `TIERS` buttons) and, after a pick, `Feedback` with
  lines "Your pick" / "Hand's tier" and `reason={basicReason(hand)}` (`BasicDrill.tsx:34-64`). It writes nothing
  to storage today.
- Answer records: `buildAnswerRecord` already supports `mode: 'lesson'`. It requires a non-empty `lessonId` and
  `deckId === null` (`src/core/record/answer-record.ts:102-105`), and with `spot === null` it grades with
  `gradeBasic` (`:129-130`); `timedOut = answer === null` (`:146`). There is no retry field in the record
  (`:57-72`), so "never retry-flagged" holds by construction.
- Storage: `ProgressStore.addAnswer` / `readEntries('schedules')` / `putEntry('schedules', key, value)`
  (`src/storage/progress-store.ts:35-41`), also implemented by the in-memory store
  (`src/storage/memory-store.ts:19-29`). The store drills use is `appStorage().current()`
  (`src/storage/app-storage.ts:101-102`, `:157-160`): the IndexedDB store, or the in-memory store once storage is
  'unavailable'. In 'unreadable' state `StorageGate` renders no children (`src/ui/StorageGate.tsx:69-88`), so no
  write can happen then. **No UI code calls `addAnswer` or `putEntry` today** (grep): `AdvancedDrill` only builds
  a record and hands it to `onAnswered` (`src/ui/AdvancedDrill.tsx:101-114`). TASK-7.15 (deck answers saved before
  feedback, then the schedule updated) and TASK-7.3 (deck box updates) claim the drill wiring. Neither is built,
  so this story adds the minimal shared writer and wires only lesson practice.
- Schedules: `cardKey(hand, null)` = `basic:<hand>`, `scheduleAnswer(previous, grade, now)`, `isCardSchedule`
  (`src/core/schedule/schedule.ts:37-59`, `:86-97`). The persisted value is exactly `{ box, dueAt, answeredAt }`
  (TASK-7.1 D-1).
- Random: `createRandom(seed)` with `int(n)` / `pick(items)`, and `clockSeed()` (`src/core/random/random.ts:44-98`).
  `dealBasicCard(random, hand)` deals concrete suits (`src/core/deal/basic-deal.ts:21-36`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/deal/basic-deal.ts:8,21` → `BASIC_CARD_SET` (169 classes) and `dealBasicCard` for each drawn class.
  - `src/core/random/random.ts:44,96` → `createRandom`, `clockSeed`, `Random.int` for the draw.
  - `src/core/record/answer-record.ts:100` → `buildAnswerRecord` (grades and validates).
  - `src/core/schedule/schedule.ts:37,50,86` → `cardKey`, `scheduleAnswer`, `isCardSchedule`.
  - `src/core/grade/grade.ts` `gradeBasic`, `src/core/reason/reason.ts:91` `basicReason`, `src/core/tier/tier.ts:8`
    `TIERS` / `TIER_NAMES` / `tierOf` → through the extracted `BasicCardView` only.
  - `src/ui/Feedback.tsx:63` → unchanged, inside `BasicCardView`.
  - `src/storage/app-storage.ts:157` → `appStorage().current()` as the default store.
  - `src/storage/memory-store.ts:7` and `fake-indexeddb` `IDBFactory` with `openProgressStore`
    (`src/storage/progress-store.ts:167`) → test stores (pattern: `src/storage/app-storage.test.ts:1-60`).
  - `e2e/layout-sweep.spec.ts:241-280` (`openBasicReasonFixture`) → the pattern for the practice feedback fixture.
  - `.lesson-position` (`src/ui/app.css:227`), `.lesson-nav button` (`app.css:241-246`, 44 px) → the count and the
    "Start practice" button. No CSS change is expected.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Extract `BasicCardView` from `BasicDrill.tsx` (same file, exported) and render it from both `BasicDrill` and `LessonPractice` | Copy the markup into the practice; render `<BasicDrill>` with new hooks | Task Notes: "Reuse the drill card and feedback components". This keeps AC#3's "exactly as in a Basic drill" true by construction. `AdvancedCardView` is the precedent (`src/ui/AdvancedDrill.tsx:32`) | no | n/a |
| D-2 | Shared writer `storeAnswer(store, record)` in `src/storage/store-answer.ts`: `addAnswer`, then schedule read-modify-write | Inline the writes in `LessonPractice`; wait for TASK-7.15 | AC#5 needs a stored schedule read-modify-write, and no writer exists. A shared helper avoids two copies when TASK-7.15 lands | no | n/a |
| D-3 | Practice count shows the position of the card being answered: "1 / 5" on card 1 through "5 / 5" on card 5, kept while its feedback shows | (b) answered so far "0 / 5"; (c) "Card 1 of 5" | AC#1 is explicit and matches the lesson page position "1 / 4" | yes | Approved by Q-1 |
| D-4 | User-visible text: last-page button "Start practice"; practice h1 "Hand tiers practice" (`<lesson title> practice`) | "Practise"/"Continue"; "Practice"/"Hand tiers" | New user-visible strings | yes | Approved by Q-2 |

## 5. Design

### Files to create / modify
- `src/core/lesson/practice.ts` — create: practice size, which lessons have Basic practice, the 5-card deal.
- `src/core/lesson/practice.test.ts` — create: SPEC-02, SPEC-03 (acceptance).
- `src/storage/store-answer.ts` — create: `storeAnswer`.
- `src/storage/store-answer.test.ts` — create: SPEC-07, SPEC-08 (unit).
- `src/ui/BasicDrill.tsx` — modify: extract and export `BasicCardView` (D-1). `BasicDrill` behaviour and DOM are unchanged.
- `src/ui/LessonPractice.tsx` — create: the practice runner.
- `src/ui/LessonPractice.test.tsx` — create: SPEC-04, SPEC-05, SPEC-06, SPEC-09, SPEC-10.
- `src/ui/Learn.tsx` — modify: "Start practice" button and practice mode.
- `src/ui/Learn.practice.test.tsx` — create: SPEC-01, SPEC-11.
- `e2e/layout-sweep.spec.ts` — modify (locked; additive): SPEC-12.
- `README.md` — modify: "Lessons" section (SPEC-14).

### Locked files
`e2e/layout-sweep.spec.ts` is in `locked_tests` of TASK-2.1, 2.7, 2.9, 3.1, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5 and 6.6.
The orchestrator runs `doit.py unlock` under each owner before the build. The edit is additive: two new
`SWEEP_STATES` entries, one fixture function, and one added `await expect(...'Start practice'...).toBeVisible()`
line at the end of the existing "Hand tiers last page" `open`. No other existing line changes. `src/ui/Learn.test.tsx`,
`src/ui/BasicDrill*.test.tsx` and all storage tests stay unchanged and must still pass.

### Components, interfaces and data
`src/core/lesson/practice.ts` (pure; imports `Lesson`, `BASIC_CARD_SET`, `dealBasicCard`, `BasicCard`, `Random`):
```ts
/** Practice cards per lesson (REQ-012.3). */
export const PRACTICE_CARD_COUNT = 5;
/** True when the lesson's practice is Basic cards: lesson 1 only (REQ-012.3, A-8). */
export function hasBasicPractice(lesson: Lesson): boolean; // lesson.number === 1
/** PRACTICE_CARD_COUNT Basic cards from BASIC_CARD_SET with no hand class repeated, drawn from `random`. */
export function dealBasicPractice(random: Random): BasicCard[];
```

`src/storage/store-answer.ts`:
```ts
/** Appends `record`, then moves its card's schedule (cardKey(record.hand, record.spot)) with scheduleAnswer
 *  (previous = the stored value if isCardSchedule, else undefined, A-5; grade = record.grade; now = record.answeredAt)
 *  and puts it. Resolves with the new schedule; rejects with the store's error (the record may already be stored). */
export async function storeAnswer(store: ProgressStore, record: AnswerRecord): Promise<CardSchedule>;
```
The value put must be a fresh object literal `{ box, dueAt, answeredAt }`, so that it type-checks as
`StoredValue` (an interface without an index signature does not).

`src/ui/BasicDrill.tsx`:
```ts
export interface BasicCardViewProps {
  readonly card: BasicCard;
  /** undefined until answered; then Feedback replaces the tier answers. */
  readonly pick?: Tier;
  readonly onAnswer: (tier: Tier) => void;
  readonly onContinue: () => void;
}
/** Hole cards, then the five tier answers or (once picked) the Basic feedback — exactly BasicDrill's markup today. */
export function BasicCardView(props: BasicCardViewProps): JSX.Element; // returns a fragment, no h1
```
`BasicDrill` renders `<h1>Basic drill</h1><BasicCardView card={drill.card} pick={pick} onAnswer={setPick} onContinue={onContinue} />`.

`src/ui/LessonPractice.tsx`:
```ts
export interface LessonPracticeProps {
  readonly lesson: Lesson;              // heading text and lessonId = lesson.id
  readonly seed?: number;               // test hook; default clockSeed(), read once (A-7)
  readonly cards?: readonly BasicCard[]; // test hook: the exact 5 cards; default dealBasicPractice(createRandom(seed))
  readonly store?: ProgressStore;       // test hook; default appStorage().current(), read at each save
  readonly onDone: () => void;          // called exactly once, on the 5th card's continue
}
```
Render: `<h1>{`${lesson.title} practice`}</h1>` (D-4), `<p className="lesson-position">{`${index + 1} / 5`}</p>` (D-3),
then `<BasicCardView card={cards[index]} pick={pick} onAnswer={answer} onContinue={next} />`.

`src/ui/Learn.tsx`: props gain `readonly store?: ProgressStore` (test hook, passed through to `LessonPractice`).
State becomes `{ id; page; practice: boolean } | null`. On the last page of a lesson with `hasBasicPractice`, the
`.lesson-nav` shows `<button>Start practice</button>` (D-4) before "All lessons". The click sets
`practice: true`. In practice mode Learn renders `<LessonPractice lesson={lesson} store={store} onDone={() => setOpen(null)} />`
in place of the page.

### Rules and algorithms
- `dealBasicPractice(random)`: `pool = [...BASIC_CARD_SET]`. For `i = 0..4`: `j = i + random.int(169 - i)`, swap
  `pool[i]` and `pool[j]`, then push `dealBasicCard(random, pool[i])` (class draw, then its suits, interleaved
  per card). This is a partial Fisher–Yates, so the 5 classes are distinct and every 5-class sequence is equally
  likely. `BASIC_CARD_SET` is never mutated. The same seed gives the same 5 cards.
- Answer (`LessonPractice`): ignored if `pick !== undefined`. Otherwise `answeredAt = Date.now()`,
  `answerMs = performance.now() - shownAt`, and
  `record = buildAnswerRecord({ mode: 'lesson', hand, cards, spot: null, answer: tier, answerMs, answeredAt, deckId: null, lessonId: lesson.id })`.
  Then `setPick(tier)` and `saves = saves.then(() => storeAnswer(store ?? appStorage().current(), record)).catch(log)`
  (A-3). The feedback (grade, "Your pick", "Hand's tier", reason) comes from `BasicCardView`, identical to the drill.
- Continue: if `index < 4`, `index + 1` and `pick = undefined`. If `index === 4`, call `onDone()` once (guarded by a
  ref) and deal nothing. No retry card exists in this flow.
- Worked example (AC#5): T = `2026-01-10T12:00:00Z`. 72o has no stored schedule and is answered Premium → wrong
  → `basic:72o` = `{ box: 1, dueAt: T, answeredAt: T }`. `basic:QQ` stored `{ box: 2, dueAt: T − 1 day, answeredAt: T − 2 days }`,
  answered Premium → correct → `{ box: 3, dueAt: T + 3 × 86,400,000, answeredAt: T }`.

### Error handling and configuration
- A save failure (store rejects, e.g. a failed IndexedDB transaction) → `console.error('Answer could not be saved', error)`.
  The practice keeps working and later saves still run (A-3).
- An invalid stored schedule → treated as never answered and overwritten (A-5).
- `buildAnswerRecord` cannot throw here: the cards come from `dealBasicCard` and the answer is a `TIERS` value. A
  throw would be a programming error and is not caught.
- No configuration. The count 5 is `PRACTICE_CARD_COUNT`.

## 6. Behaviour specification

Fixtures: `T = Date.parse('2026-01-10T12:00:00Z')`. Stores: `openProgressStore(new IDBFactory(), 'lf-<test>')`
from fake-indexeddb, or `createMemoryProgressStore()`. Fixed cards: `dealBasicCard(createRandom(1), '<hand>')`.
Wait for the background saves with `vi.waitFor` on the store reads. Use plain `it(...)`, not `it.each`.

### SPEC-01: Continuing from lesson 1's last page shows practice card 1 of 5 with the five tier answers
- Verifies: AC#1
- Behaviour: Given `<Learn store={memoryStore} />` with lesson 1 open and Next clicked until the last page, When the learner clicks "Start practice", Then the h1 is "Hand tiers practice", `.lesson-position` reads "1 / 5", the `ul[aria-label="Hole cards"]` has 2 cards, and the group labelled by "Which tier is this hand?" has exactly the buttons Premium, Strong, Playable, Speculative, Trash in that order. No Feedback is shown yet. Also: "Start practice" is absent on every page before the last (and "Next" is absent on the last page), and it is absent on the last page of a test-hook lesson numbered 3.
- Verification: acceptance `src/ui/Learn.practice.test.tsx::continuing from lesson 1's last page shows a Basic practice card with the five tier answers and 1 / 5`

### SPEC-02: 1,000 practice runs each deal 5 distinct Basic cards from the 169 classes
- Verifies: AC#2
- Behaviour: Given `createRandom(20261206)`, When `dealBasicPractice` runs 1,000 times on that one stream, Then every run returns exactly 5 cards, each `hand` is in `HAND_CLASSES`, the 5 hands are pairwise distinct, and each card's two `cards` form its hand: the ranks match the class's two rank characters, the suits match for `s` hands, and the suits differ for `o` hands and pairs. The test ends with `}, 30_000);`.
- Verification: acceptance `src/core/lesson/practice.test.ts::with a fixed seed 1,000 practice runs each deal exactly 5 Basic cards with no hand class repeated`

### SPEC-03: The practice deal is reproducible from its seed and leaves the card set unchanged
- Verifies: AC#2
- Behaviour: Given seed 42, When `dealBasicPractice(createRandom(42))` runs twice, Then both results deep-equal. `BASIC_CARD_SET` deep-equals a copy taken before. `PRACTICE_CARD_COUNT === 5`.
- Verification: acceptance `src/core/lesson/practice.test.ts::the same seed deals the same 5 practice cards and the card set is not changed`

### SPEC-04: AA answered Strong is Wrong, not Major, with the Basic feedback before the next card
- Verifies: AC#3
- Behaviour: Given `<LessonPractice lesson={lesson 1} cards={[AA, K8s, 72o, QQ, T9s]} store={memoryStore} onDone={spy} />`, When the learner clicks Strong, Then the status reads "Wrong" (not "Wrong — Major"), the lines are "Your pick" Strong and "Hand's tier" Premium, the reason is `basicReason('AA')`, the tier answers are gone, the count still reads "1 / 5", and the feedback section's `textContent` equals that of `<BasicDrill hands={['AA']} seed={1} />` after Strong. When Continue is clicked, Then the second card (K8s) is shown with the five tier answers and "2 / 5". The stored record (after the wait) has `grade: 'wrong'`, `major: false`.
- Verification: acceptance `src/ui/LessonPractice.test.tsx::AA answered Strong is Wrong and not Major and shows the Basic feedback before the next card`

### SPEC-05: The stored lesson record has mode lesson, lesson-1, no deck id and the 2,300 ms answer time
- Verifies: AC#4
- Behaviour: Given a fake-indexeddb store, `Date.now` mocked to T and `performance.now` returning 1,000 when card 1 (AA) appears and 3,300 when Premium is clicked, When the answer is saved, Then `readAnswers()` returns exactly one record equal to `{ schemaVersion: 1, answeredAt: T, mode: 'lesson', hand: 'AA', cards: <the two dealt cards via formatCard>, spot: null, answer: 'premium', grade: 'correct', major: false, answerMs: 2300, timedOut: false, chartVersion: FULL_RING_CHART_VERSION, deckId: null, lessonId: 'lesson-1' }`, and `isAnswerRecord` accepts it.
- Verification: acceptance `src/ui/LessonPractice.test.tsx::a lesson 1 practice answer given in 2,300 ms is stored with mode lesson, the lesson id and no deck id`

### SPEC-06: Practice answers update the Basic schedule like a drill card
- Verifies: AC#5
- Behaviour: Given a fake-indexeddb store holding only `basic:QQ` = `{ box: 2, dueAt: T − 86,400,000, answeredAt: T − 172,800,000 }`, `Date.now` = T, and cards `[72o, QQ, AA, K8s, T9s]`, When 72o is answered Premium (Wrong) and, after Continue, QQ is answered Premium (Correct), Then `readEntries('schedules')` holds `basic:72o` = `{ box: 1, dueAt: T, answeredAt: T }` and `basic:QQ` = `{ box: 3, dueAt: T + 259,200,000, answeredAt: T }`, and no other key.
- Verification: acceptance `src/ui/LessonPractice.test.tsx::72o answered Wrong goes to box 1 due at once and QQ in box 2 answered Correct goes to box 3 due in 3 days`

### SPEC-07: storeAnswer appends the record and creates or advances the card's schedule
- Verifies: AC#5, AC#4
- Behaviour: Given an empty memory store, When `storeAnswer` gets a lesson record for 72o graded wrong at T, then a basic record for AKs graded correct at T, Then it resolves with `{ box: 1, dueAt: T, answeredAt: T }` and then `{ box: 2, dueAt: T + 86,400,000, answeredAt: T }`, `readAnswers()` returns both records in order, and the schedules map is `basic:72o`, `basic:AKs`. Given `basic:QQ` box 4 stored, When a QQ record graded acceptable at T is stored, Then QQ stays in box 4, due T + 7 days. The same run on a fake-indexeddb `openProgressStore` gives equal results.
- Verification: unit `src/storage/store-answer.test.ts::storeAnswer appends the record and creates or advances the card's schedule`

### SPEC-08: storeAnswer treats an invalid stored schedule as never answered
- Verifies: AC#5
- Behaviour: Given `basic:QQ` stored as `{ box: 9 }` (and, separately, as `'x'`), When a QQ record graded correct at T is stored, Then the result and the stored value are `{ box: 2, dueAt: T + 86,400,000, answeredAt: T }`, and `console.error` was called once with `'Stored schedule is invalid; rescheduling'` and `'basic:QQ'` (A-5).
- Verification: unit `src/storage/store-answer.test.ts::storeAnswer reschedules a card whose stored schedule is invalid`

### SPEC-09: After the 5th card the practice ends with no retry card
- Verifies: AC#6
- Behaviour: Given cards `[AA, K8s, 72o, QQ, T9s]` and a fake-indexeddb store, When card 1 is answered Strong (Wrong) and cards 2–5 are answered with their own tier, each followed by Continue, Then the counts seen are "1 / 5" … "5 / 5" in order, `onDone` is called exactly once (after the 5th Continue, not before; a further Enter keypress does not call it again), no 6th card or "6 / 5" is ever shown, the store holds exactly 5 answer records, all with `mode: 'lesson'`, `lessonId: 'lesson-1'` and `deckId: null`, hands in dealt order, and the raw `decks` store count is 0 and `readSlot('unfinishedDeck')` is `undefined`.
- Verification: acceptance `src/ui/LessonPractice.test.tsx::with a card answered Wrong the practice ends after the 5th card with no retry card and no deck record`

### SPEC-10: A failed save is logged and the practice continues
- Verifies: AC#4
- Behaviour: Given a memory store whose `addAnswer` rejects with `Error('disk full')` on the first call only, When card 1 is answered, Continue is clicked and card 2 is answered, Then the feedback for card 1 was shown, `console.error` was called with `'Answer could not be saved'` and that error, card 2's record is stored, and the count reads "2 / 5".
- Verification: unit `src/ui/LessonPractice.test.tsx::a failed save is logged and the practice keeps going`

### SPEC-11: Finishing the practice returns to the Learn lesson list
- Verifies: AC#6, AC#1
- Behaviour: Given `<Learn store={memoryStore} />` at lesson 1's practice, When each of the 5 cards is answered Trash and continued, Then after the 5th Continue the h1 is "Learn" and the lesson list shows "1 Hand tiers". The memory store holds 5 records with `lessonId: 'lesson-1'`. Opening lesson 1 again starts at page 1, and "Start practice" on its last page starts a new practice at "1 / 5".
- Verification: acceptance `src/ui/Learn.practice.test.tsx::after the 5th practice card the learner is back on the lesson list`

### SPEC-12: The practice card and feedback pass the shared layout sweep
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given `e2e/layout-sweep.spec.ts`, When it runs in all 6 projects, Then (a) "Hand tiers last page" also asserts "Start practice" is visible, so its touch target is measured; (b) a new state "Hand tiers practice card" (`drillCard: true`, real route: Home → Learn → 1 Hand tiers → Next until gone → Start practice; waits for "1 / 5" and the Trash button) passes axe, the 44 × 44 touch targets, no horizontal scroll at 320/375/768/1024/1440, the 375 × 667 fit and same-origin requests; (c) a new state "Hand tiers practice feedback, longest reason" (`drillCard: true`, server-rendered fixture like `openBasicReasonFixture`: back link, h1 "Hand tiers practice", "5 / 5", `BasicCardView` with the longest-`basicReason` hand picked Premium) passes the same checks. `npx playwright test --list` reports 198 + 12 = 210 tests.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-13: Lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished tree, When the command runs, Then every step exits 0 with zero warnings (including the pure-module rule on `src/core/lesson/practice.ts`). `npm test` reports `Test Files 91 passed (91)` and `Tests 358 passed (358)` (87/347 before + 4 files / 11 tests). Coverage passes (`src/core/**` ≥ 90%, overall ≥ 70%), with `practice.ts` and `store-answer.ts` at 100% lines. The locked `Learn.test.tsx` and `BasicDrill*.test.tsx` pass unchanged. Read every count from the runner summary. **Orchestrator step**: push the branch and record the green CI run.
- Verification: command `npm run lint && npm run typecheck && npm test && npx playwright test`

### SPEC-14: README describes the lesson practice
- Verifies: DoD#7, DoD#6
- Behaviour: Given README.md, When the "Lessons" section is read, Then it says that lesson 1's last page has "Start practice", which deals 5 Basic cards with no hand class repeated (count "1 / 5"), graded with the Basic feedback, each saved as an answer record with mode lesson and the lesson id and scheduled like a drill card, and that the 5th Continue returns to the lesson list. No file under `src` adds a network API: `grep -rnE "fetch\(|XMLHttpRequest|WebSocket|EventSource" src/core/lesson src/storage/store-answer.ts src/ui/LessonPractice.tsx src/ui/Learn.tsx` finds nothing.
- Verification: command `grep -n "Start practice" README.md && ! grep -rnE "fetch\(|XMLHttpRequest|WebSocket|EventSource" src/core/lesson src/storage/store-answer.ts src/ui/LessonPractice.tsx src/ui/Learn.tsx`

## 7. Edge cases
- First and last card: count bounds "1 / 5" and "5 / 5" (SPEC-01, SPEC-09). No 6th card (SPEC-09).
- Duplicate hand classes within a practice: impossible by the partial Fisher–Yates (SPEC-02).
- Double answer or double continue: answer clicks after the pick are ignored (the buttons are gone), and
  `onDone` fires once (SPEC-09).
- Never-answered card, card with a stored schedule, invalid stored schedule (SPEC-06, SPEC-07, SPEC-08).
- Storage failure mid-practice (SPEC-10). Storage 'unavailable': `appStorage().current()` is the in-memory store
  (the same interface, covered by the memory-store runs in SPEC-07, SPEC-11). Storage 'unreadable': children are
  not rendered, so no practice can run.
- Leaving mid-practice via Back to Home: the answers already given stay stored and nothing else is written (A-2).
  A pending save completes after unmount (the promise chain does not depend on the component).
- Concurrency across tabs: N/A. The app is single-user, and the RMW race needs the same card answered in two
  tabs within one transaction gap (A-4).
- Clock moved back: handled by `scheduleAnswer`'s anchor (TASK-7.1 SPEC-07). This story passes `answeredAt` unchanged.
- Time-out: N/A. There is no timer yet (TASK-3.11), so `timedOut` is always false (SPEC-05).

## 8. Security considerations
- Storage write surface (new): (1) `answers` store, `add` of one `AnswerRecord` per practice answer, built only by
  `buildAnswerRecord` from app-dealt cards and one of the 5 `TIERS` values (no free text, no user-typed input).
  (2) `schedules` store, `put` under key `basic:<hand>` (`hand` ∈ the 169 `HAND_CLASSES`) of
  `{ box: 1–5, dueAt, answeredAt }` from `scheduleAnswer`. Nothing is written to `decks`, `lessonTicks`,
  `progress`, `settings` or `meta`. All writes go through the existing `ProgressStore` (strict durability
  transactions, `src/storage/progress-store.ts:189-193`).
- Storage read surface (new): `readEntries('schedules')` values are untrusted. Only a value that passes
  `isCardSchedule` is used as the previous schedule, and anything else is rescheduled as new (A-5). The key used
  for lookup is built from the record, never taken from storage.
- Logging: `console.error` gets a fixed message plus the store's error object or the card key. No personal data.
- Randomness: the seeded xoshiro stream (REQ-048.3, not CSPRNG). It is only used to choose practice cards. There
  is no security or fairness stake, and uniformity is given by `Random.int`'s rejection sampling.
- No network (SPEC-12 same-origin check, SPEC-14 grep), no secrets, no new dependency, no authn/authz (local
  single-user app).

## 9. Non-functional
- Deal: 5 swaps + 5 suit draws, O(1). Save: one `addAnswer` and one `readEntries('schedules')` (≤ 8,112 entries)
  + one `putEntry` per answer, off the render path (A-3). No speed check is added, and none belongs in the
  normal suite (standing rule). The 1,000-run property test is correctness and stays in `npm test` with a 30 s
  timeout.
- Fit: both practice states fit 375 × 667 (SPEC-12). Touch targets ≥ 44 × 44 (SPEC-12; `.lesson-nav button` and
  `.tier-answers button` already have 44 px minimums).
- Coverage: `practice.ts` and `store-answer.ts` 100% lines (SPEC-13).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open Learn → 1 Hand tiers → Next to the last page → Start practice
- New tests (path → SPEC ids):
  - `src/core/lesson/practice.test.ts` → SPEC-02, SPEC-03 (acceptance). 2 tests.
  - `src/storage/store-answer.test.ts` → SPEC-07, SPEC-08 (unit). 2 tests.
  - `src/ui/LessonPractice.test.tsx` → SPEC-04, SPEC-05, SPEC-06, SPEC-09 (acceptance), SPEC-10 (unit). 5 tests.
  - `src/ui/Learn.practice.test.tsx` → SPEC-01, SPEC-11 (acceptance). 2 tests.
  - Totals: `npm test` 87 + 4 = 91 files, 347 + 11 = 358 tests (confirm from the runner summary).
  - `e2e/layout-sweep.spec.ts` → SPEC-12 (+2 states × 6 projects = +12 tests).
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npx playwright test` are green with the counts above.
  2. `npm run dev`, open Learn → 1 Hand tiers, Next to the last page, Start practice. Check: "Hand tiers practice",
     "1 / 5", five tier buttons. Answer one card wrongly and see the Wrong feedback with the reason. Continue
     through 5 cards and land on the lesson list. In DevTools → Application → IndexedDB → `limitflash`:
     `answers` has 5 new records with `mode: "lesson"`, `lessonId: "lesson-1"`, `deckId: null`; `schedules` has
     the 5 `basic:<hand>` keys (the wrong one in box 1); `decks` is empty.
  3. Temporarily make `dealBasicPractice` use `random.pick(BASIC_CARD_SET)` per card. SPEC-02 fails. Revert.
  4. Temporarily pass `previous = undefined` always in `storeAnswer`. SPEC-06 (QQ → box 2) fails. Revert.
  5. Temporarily deal a 6th card instead of calling `onDone`. SPEC-09 and SPEC-11 fail. Revert.

## 11. Open questions
- None. Q-1 and Q-2 answered with the recommended options, auto-accepted — see qa.md, D-3 and D-4.

## 12. Clarifications log
See `doit/TASK-3.2/qa.md`.
