# Spec: TASK-3.11 — Answer lesson practice cards without a countdown

Status: READY (approved 2026-12-08)
Task: TASK-3.11 · Parent/epic: TASK-3 (Learn the chart) · Requirements: REQ-034.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Lesson practice is already untimed by construction: the countdown lives only in the deck runner (`useDeckRun` →
`useCountdown`), and the lesson practice runner uses neither and never reads the timer setting. This is a tests-only
story. It adds the smallest set of tests that fail if lesson practice ever gains a countdown or a time-out while the
answer timer is on, and that check a Basic drill still counts down after a lesson.

## 2. Scope
- In scope:
  - One jsdom acceptance file: lesson 1 shows no countdown and stays answerable past 3 s (AC#1); lesson 3's 5 stored
    records are all untimed after each card waits past 3 s (AC#3).
  - One small e2e journey: lesson 5 card left 5 s on the page clock, still answerable, then a Basic drill counts down
    (AC#2, AC#4).
- Not doing:
  - Any change to product code (`src/**` other than the new test file), CSS, text or README.
  - Any edit to another story's test file, locked or not (TASK-10.4's `e2e/answer-timer.spec.ts` stays as it is).
  - No new layout-sweep state, axe scan or touch-target check (no screen or control changes).
  - Lessons 2, 4, 6 and 7 are not driven one by one (A-1).
- Scope budget: files=2, lines=230

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Lesson 1 (Basic) and lessons 3 and 5 (Advanced) stand for all seven: every lesson goes through the one `LessonPractice` → `useLessonRun` path (`src/ui/LessonPractice.tsx:45-50,53`). | yes | The ACs name these lessons; one shared path. | A test per lesson. |
| A-2 | AC#2's e2e also carries AC#4 (finish the lesson, go Home, start a Basic drill, see "3 s left"), so the story adds exactly one journey. | yes | Lean CI: at most one e2e journey per story. | AC#4 in jsdom over the App routes. |

## 3. Current system
- Stack: React 19 + TS, Vitest (happy-dom, `vi.useFakeTimers`), Playwright with `page.clock`. Scripts `package.json:9-22`.
- AC → code (`codebase`), why no product change is needed:
  - The countdown is rendered only by `DeckProgress` when `secondsLeft` is a number (`src/ui/deck-view.tsx:16-27`),
    which only the deck drills mount (`src/ui/BasicDrill.tsx:152`, `src/ui/AdvancedDrill.tsx:350`). `secondsLeft`
    comes only from `useCountdown` in `useDeckRun` (`src/ui/deck-run.ts:155-172`), which reads the timer setting at
    deck start (`deck-run.ts:155`).
  - `LessonPractice.tsx` imports neither `countdown` nor `deck-run` nor `useSettings` (`src/ui/LessonPractice.tsx:1-25`);
    it renders its own position line `.lesson-position` (`:145`, `:195`) and the shared card views
    `BasicCardView`/`AdvancedCardView`, which contain no timer (`BasicDrill.tsx:201`, `AdvancedDrill.tsx:63`).
    → AC#1, AC#2 hold.
  - Every lesson record is built with the picked answer (`LessonPractice.tsx:128-138`, `:178-188`), never null, and
    `buildAnswerRecord` sets `timedOut: answer === null` and `answer: answer ?? TIME_OUT_ANSWER`
    (`src/core/record/answer-record.ts:152,156`). → AC#3 holds.
  - Each Basic drill mount reads the current setting (`deck-run.ts:155`); lesson practice never writes settings.
    → AC#4 holds.
- Existing code to reuse:
  - `src/ui/Learn.limpers-raise-practice.test.tsx:27-80,122-140` → `mount`, `click`, `buttonByText`, `position`,
    `headings`, the Learn → lesson → Next… → Start practice walk, `StoredAnswersContext` + `LessonTicksProvider` wrap.
  - `src/ui/stored-settings.tsx:36-76` → `StoredSettingsProvider store loaded={{ deckSize: 20, timer: '3s' }}`.
  - `src/storage/memory-store.ts:9` → `createMemoryProgressStore()` (`readAnswers()` for records).
  - `src/ui/practice-start-guard.test.tsx:24-32` → fake-timer setup/teardown pattern.
  - `e2e/answer-timer.spec.ts:8-18` → install the page clock, set "3 s" in Settings, `pauseAt`.
  - `e2e/lesson-facing-raise.spec.ts:9-29` → open lesson 5, page through, answer by `press('Enter')`.
  - `e2e/support/seed-answers.ts:89,116` → `readStoredSettings`, `readStoredAnswers`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Tests only; no product change. | Add an explicit `timer: null` opt-out prop | Already untimed by construction (§3); nothing to opt out of | no | n/a |
| D-2 | AC#2 gets a new e2e file `e2e/lesson-untimed.spec.ts` rather than a test appended to TASK-10.4's locked `e2e/answer-timer.spec.ts`. | Append to answer-timer.spec.ts (needs a lock exception, owner TASK-10.4); jsdom only | The AC says e2e; a new file touches no locked test | no | n/a |
| D-3 | Re-pins of locked tests: none. | — | No product change, so no existing assertion moves | no | n/a |

## 5. Design

### Files to create / modify
- `src/ui/lesson-untimed.acceptance.test.tsx` (new) — acceptance, SPEC-01, SPEC-02.
- `e2e/lesson-untimed.spec.ts` (new) — acceptance, SPEC-03.

### Components, interfaces and data
- jsdom harness: `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance'] })`
  in `beforeEach`; `settle()` = `await act(() => vi.advanceTimersByTimeAsync(0))` repeated as needed; a 5 s wait =
  `await act(() => vi.advanceTimersByTimeAsync(5000))`. Mount:
  `<StoredSettingsProvider store={store} loaded={{ deckSize: 20, timer: '3s' }}><StoredAnswersContext.Provider value={[]}><LessonTicksProvider stored={new Map()}><Learn store={store} seed={7} /></LessonTicksProvider></StoredAnswersContext.Provider></StoredSettingsProvider>`.
  Clicks are keyboard-style (`detail: 0`) so tap guards never interfere.

### Rules and algorithms
- "No countdown" = no `[role="timer"]` element and no `.countdown` element anywhere in the container / page.
- "Not timed out" = no `[role="status"]` feedback before the learner answers, the answer buttons are present and
  enabled, and answering shows a normal grade (not "Time's up").
- Builder self-check (not a committed test): temporarily make `useLessonRun` call `useCountdown` with
  `BROWSER_CLOCK`, `totalMs: 3000` and render `<span role="timer">`; SPEC-01 and SPEC-02 must fail; revert.

### Error handling and configuration
- None; no product code changes.

## 6. Behaviour specification

### SPEC-01: Lesson 1 practice shows no countdown and stays answerable after 5 s with the timer at 3 s
- Verifies: AC#1
- Behaviour: Given settings `{ deckSize: 20, timer: '3s' }` and Learn (seed 7) over a memory store, When lesson
  "1 Hand tiers" is opened, paged to the end and "Start practice" pressed, Then the heading is "Hand tiers practice",
  `.lesson-position` is "1 / 5" and there is no `[role="timer"]`. When 5000 ms pass, Then there is still no
  `[role="timer"]`, no feedback `[role="status"]`, and 5 tier buttons are shown; pressing the first one shows
  feedback whose "Your pick" line is not "Time's up".
- Verification: acceptance `src/ui/lesson-untimed.acceptance.test.tsx::with the timer at 3 s lesson 1 practice shows no countdown and is still answerable after 5 s`

### SPEC-02: Lesson 3 practice stores 5 untimed records with the timer at 3 s
- Verifies: AC#3, AC#2
- Behaviour: Given settings timer 3 s and Learn (seed 7) over a memory store, When lesson "3 Folded to you" practice
  is started and on each of its 5 cards 5000 ms pass before the first `Your action` button and then Continue are
  pressed, Then there is never a `[role="timer"]`, Learn shows "Folded to you completed", and `store.readAnswers()`
  holds exactly 5 records, each with `mode: 'lesson'`, `lessonId: 'lesson-3'`, `timedOut: false` and
  `answer !== 'Time-out'`.
- Verification: acceptance `src/ui/lesson-untimed.acceptance.test.tsx::with the timer at 3 s lesson 3 practice stores five records none of them timed out`

### SPEC-03: Lesson 5 card left 5 s on the page clock is not timed out; a Basic drill afterwards counts down
- Verifies: AC#2, AC#4
- Behaviour: Given the page clock installed before `goto` and "3 s" picked in Settings (stored settings
  `{ deckSize: 20, timer: '3s' }`), When lesson "5 Facing a raise" is opened, paged through, the clock paused and
  "Start practice" pressed, and the clock runs 5000 ms on card "1 / 5", Then `getByRole('timer')` has count 0,
  `getByRole('status')` has count 0 and the `Your action` buttons are visible; pressing the first with Enter shows a
  grade. When the clock resumes and cards 1–5 are answered and continued with Enter, Then Learn shows "Facing a raise
  completed" and `readStoredAnswers` returns 5 records, all `timedOut: false`. When the learner goes Back to Home and
  opens "Basic drill", Then `getByRole('timer')` shows "3 s left".
- Verification: acceptance `e2e/lesson-untimed.spec.ts::with a 3 s timer a lesson 5 card left 5 s is still answerable and the next Basic drill counts down`

### SPEC-04: Quality gates; no screen, request or doc changes
- Verifies: DoD#1, DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#7, DoD#8
- Behaviour: Unit/acceptance suites pass with coverage (pure ≥ 90% lines, overall ≥ 70%); lint (0 warnings),
  Prettier and typecheck pass; the new e2e passes. No product file changes, so no screen, control, request origin or
  user-visible behaviour changes: the existing layout sweep and privacy check pass unchanged and README needs no edit.
- Verification: command `npm test && npm run lint && npm run typecheck && npm run build && npx playwright test e2e/lesson-untimed.spec.ts e2e/layout-sweep.spec.ts e2e/privacy.spec.ts && test -z "$(git diff --name-only main -- src README.md ':!src/ui/lesson-untimed.acceptance.test.tsx')"`

## 7. Edge cases
- Answering exactly at 3 s or later: SPEC-01, SPEC-02, SPEC-03 all wait 5 s first.
- Lesson then deck: SPEC-03 (AC#4). Deck then lesson: lesson never reads settings (§3), so N/A.
- Timer Off: unchanged behaviour, covered by existing lesson tests. Other timer values (5 s, 10 s): same path, N/A.
- Concurrency, storage failure, permissions: no new code path, N/A.

## 8. Security considerations
N/A — tests only; no new input, storage format, network request, dependency or randomness.

## 9. Non-functional
The e2e journey should run in under ~10 s (page clock, keyboard only); the jsdom file under 30 s.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`. Settings → 3 s → Learn → 5 Facing a raise → Start practice: no countdown, wait 5 s, answer;
  finish → Home → Basic drill: "3 s left".
- New tests: `src/ui/lesson-untimed.acceptance.test.tsx` → SPEC-01, SPEC-02; `e2e/lesson-untimed.spec.ts` → SPEC-03.
- Locked tests touched: none.
- End-to-end scenario for the Judge: `npx playwright test e2e/lesson-untimed.spec.ts`, then the manual Run command.

## 11. Open questions
None.

## 12. Clarifications log
See `doit/TASK-3.11/qa.md`.
