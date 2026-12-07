# Spec: TASK-3.4 — Replay a lesson at any time

Status: READY (approved 2026-12-06)
Task: TASK-3.4 · Parent/epic: TASK-3 · Requirements: REQ-012, REQ-014 · Dream: limit-flash

## 1. Summary
Replaying a lesson already works: Learn always opens a lesson at page 1, each Start practice mounts a fresh `LessonPractice`, records carry the lesson id, and `storeLessonTick` keeps the first completion. This task proves that end to end with one new acceptance test file, and closes the single real gap, the seed provenance for AC#5. Today each practice seed is `clockSeed()` (`Date.now() >>> 0`), so two practices opened in the same millisecond (or under a frozen clock) get the same seed. A small seed source makes each draw strictly differ from the previous one, and Learn draws one seed per Start practice.

## 2. Scope
- In scope: `createSeedSource` and the app-wide `nextAppSeed` in `src/core/random/random.ts`. Learn draws the practice seed from it on each Start practice click (new `seeds` test hook). One unit test file for the seed source. One acceptance test file for replay (AC#1–5). One README sentence.
- Not doing: changing `BasicDrill`/`AdvancedDrill` seeding; any visual, text, control or layout change; resuming a lesson mid-way (AC#4 requires page 1); changing tick or record storage; editing locked tests (`Learn.ticks.test.tsx`, `Learn.practice.test.tsx`, `LessonPractice.test.tsx`, `practice-start-guard.test.tsx`, `e2e/lesson-tick.spec.ts`, `e2e/layout-sweep.spec.ts`); a new e2e journey (no AC needs a real browser; `e2e/lesson-tick.spec.ts` already proves completion in a real browser).
- Scope budget: files=5, lines=300   (random.ts ~+15, Learn.tsx ~+8, seed-source test ~50, Learn.replay test ~220, README ~+3)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | "A new seed from the seeded random source" means a new seed drawn from the app's seed source (`clockSeed` time base) per practice open, which `createRandom` then expands into the deal. The source makes consecutive seeds strictly differ: `t = max(now(), lastT + 1)`, seed = `clockSeed(t)` | yes | `clockSeed` is already the app's only seed origin (`src/core/random/random.ts:95-98`, used by `BasicDrill.tsx:22`, `AdvancedDrill.tsx:95`, `LessonPractice.tsx:39`). The `max` rule removes the same-millisecond collision, and seeds stay distinct for 2^32 consecutive draws. The deal stays uniform for any seed | Session seed stream `createRandom(clockSeed()).nextUint32()` per replay (collision chance 2^-32, never zero); keep `clockSeed()` as it is (collides within 1 ms) |
| A-2 | The seed is drawn in Learn's Start practice click handler, stored in Learn's `open` state, and passed as `LessonPractice seed`. `LessonPractice` is unchanged | yes | An event handler runs once per click (StrictMode-safe). A seed in state makes it visible to the test hook | Draw inside `LessonPractice`'s `useState` initialiser via `nextAppSeed()` (StrictMode dev double-invoke would burn a seed) |
| A-3 | Learn's existing `seed?: number` hook keeps its meaning: when given, every practice uses that fixed seed. A new `seeds?: () => number` hook (default `nextAppSeed`) is called once per Start practice only when `seed` is absent | yes | Locked `Learn.ticks.test.tsx:112,128` and `practice-start-guard.test.tsx:66` rely on `seed` dealing `dealBasicPractice(createRandom(seed))` | Change `seed` to a sequence (would break locked tests) |
| A-4 | `nextAppSeed` is module-level state (one source per app load), not per Learn mount | yes | Learn unmounts on every trip Home (`Learn.ticks.test.tsx:171-173`), and a per-mount source would lose the last seed | Per-mount `useRef` source |

## 3. Current system
- `src/ui/Learn.tsx:49` — a lesson button always sets `{ page: 0, practice: false }`. `:129` All lessons sets `open` to null. Leaving the route unmounts Learn (route table `src/ui/routes.ts:18`). So every open starts at page 1 (AC#1, AC#4 already hold).
- `src/ui/Learn.tsx:121-127` — Start practice sets `practice: true`, and `:83-95` renders `LessonPractice seed={seed}`, which is the same fixed prop for every practice. `src/ui/LessonPractice.tsx:39` deals once per mount from `createRandom(seed ?? clockSeed())`.
- `src/ui/LessonPractice.tsx:57-67` — each answer is recorded with `mode: 'lesson'` and `lessonId: lesson.id`. `:76-83` stores the tick after the 5th answer.
- `src/storage/store-lesson-tick.ts:12-13` keeps an existing valid tick (first completion), proven by `src/storage/store-lesson-tick.test.ts:9` ("the first completion is stored and kept on a replay"). `src/ui/lesson-ticks.tsx:29-31` keeps the first tick in the session.
- `src/core/random/random.ts:95-98` `clockSeed(nowMs) = nowMs >>> 0`: the same value within one millisecond. Not tested for repeats (`random-rules.test.ts:79`).
- Already proven by locked tests (referenced, not re-tested): reopening after a finished practice shows page 1 and Start practice deals again (`src/ui/Learn.practice.test.tsx:98`). All lessons then reopen shows page 1 (`src/ui/Learn.test.tsx:94`). Practice records carry the lesson id and are scheduled (`src/ui/LessonPractice.test.tsx:129,161`). Same seed gives the same deal (`src/core/lesson/practice.test.ts` SPEC-03 of TASK-3.2). A real-browser completion and tick (`e2e/lesson-tick.spec.ts:18`).
- Tests: Vitest + happy-dom + fake-indexeddb, `npm test` (coverage thresholds). Heavy UI loops end with `}, 30_000);`.
- Existing code to reuse:
  - `src/core/random/random.ts` → `clockSeed`, `createRandom`, `MAX_SEED`.
  - `src/core/lesson/practice.ts` → `dealBasicPractice` (expected hands in tests).
  - `src/ui/Learn.ticks.test.tsx:40-122` → copy the mount/settle/click/`mountApp`/`itemOf` helper pattern (do not import from a locked test).
  - `src/storage/memory-store.ts` / `openProgressStore(new IDBFactory(), name)` → stores.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | `createSeedSource(now = Date.now): () => number`, with `t = max(now(), last + 1)` (first call `t = now()`), returning `clockSeed(t)`. `export const nextAppSeed = createSeedSource()` | See A-1 | Strictly different consecutive seeds, and the clock base is unchanged | no | n/a |
| D-2 | No e2e and no layout-sweep entry | New replay e2e | No new screen, state or control (lean CI rule) | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/random/random.ts` — modify: add `createSeedSource`, `nextAppSeed`.
- `src/core/random/seed-source.test.ts` — create: unit tests for the seed source (SPEC-06).
- `src/ui/Learn.tsx` — modify: `seeds` hook; draw the seed on Start practice; pass `open.seed` to `LessonPractice`.
- `src/ui/Learn.replay.test.tsx` — create: acceptance tests SPEC-01..05.
- `README.md` — modify: the Lessons section says any lesson can be replayed from page 1 at any time, each practice deals with a new seed, and a replay adds records but keeps the tick.

### Components, interfaces and data
- `export function createSeedSource(now: () => number = Date.now): () => number`. Each call reads `now()` once, sets `t = first ? now() : Math.max(now(), lastT + 1)`, stores `lastT = t`, and returns `clockSeed(t)`. Always a valid seed (`isSeed`). No errors.
- `export const nextAppSeed: () => number = createSeedSource();`
- `LearnProps` gains `readonly seeds?: () => number;` (test hook; default `nextAppSeed`; called once per Start practice when `seed` is absent).
- Learn `open` state gains `seed?: number`. Start practice: `setOpen({ ...open, practice: true, guardFirst: e.detail > 0, seed: seed ?? seeds() })`. Render `<LessonPractice seed={open.seed} …>`.

### Rules and algorithms
- Frozen clock at T = 1765000000000: draws give `clockSeed(T)=4063408640`, then 4063408641, then 4063408642.
- Clock moves forward to T+50 after a draw at T: the next draw gives `clockSeed(T+50)`.
- Clock goes back to T-1000 after a draw at T: the next draw gives `clockSeed(T+1)`.
- `t` whose low 32 bits are `0xffffffff` (t = 2^32·409 + 4294967295) and a frozen clock: draws give 4294967295, then 0.

### Error handling and configuration
- None new. Save and tick failures keep the existing handling (`LessonPractice.tsx:69-83`).

## 6. Behaviour specification

### SPEC-01: A completed lesson replays from page 1 through its practice
- Verifies: AC#1
- Behaviour: Given `<LessonTicksProvider stored={new Map()}><Learn store={store} seeds={fixed source} /></LessonTicksProvider>` and lesson 1 completed through the UI (5 answers and the 5th Continue, Learn shows the "Completed" tick), When the learner clicks "1 Hand tiers", Then the heading is "Hand tiers", the position reads `1 / 4`, Previous is absent, and the paragraphs equal page 1's. Next moves through `2 / 4` … `4 / 4`. Start practice shows "Hand tiers practice" at `1 / 5`, and 5 answers with Continue each return to the Learn list.
- Verification: acceptance `src/ui/Learn.replay.test.tsx::a completed lesson 1 opens again at page 1 and its pages and practice can be gone through again`

### SPEC-02: Finishing a replay stores 5 more lesson-1 records and keeps one tick
- Verifies: AC#2
- Behaviour: Given lesson 1 completed through the UI on an `openProgressStore(new IDBFactory(), …)` store (5 records, tick `{ lessonId: 'lesson-1', completedAt: C }`), When the learner replays it and answers all 5 practice cards, Then after the wait `readAnswers()` has 10 records, the last 5 each have `mode: 'lesson'`, `lessonId: 'lesson-1'` and `deckId: null`, and `readEntries('lessonTicks')` strictly equals `Map{ 'lesson-1' → { lessonId: 'lesson-1', completedAt: C } }`. The Learn list shows exactly one `.lesson-tick`, inside lesson 1's item, reading "Completed".
- Verification: acceptance `src/ui/Learn.replay.test.tsx::finishing a replay of completed lesson 1 stores 5 new lesson-1 records and keeps its one tick`

### SPEC-03: Leaving a replay after page 2 keeps the tick
- Verifies: AC#3
- Behaviour: Given the App (learn route Screen `() => <Learn store={store} seeds={…} />`) at `#/learn` inside `LessonTicksProvider stored={Map{'lesson-1' → { lessonId: 'lesson-1', completedAt: 1765000000000 }}}`, with the same tick in the store, When the learner opens lesson 1, clicks Next to `2 / 4` and clicks All lessons, Then lesson 1 shows its "Completed" tick. When they open it again, go to `2 / 4` and click "Back to Home", then the Learn link, Then lesson 1 still shows its tick, the store's ticks are unchanged and `readAnswers()` is empty.
- Verification: acceptance `src/ui/Learn.replay.test.tsx::leaving a replay of completed lesson 1 after page 2 keeps its tick`

### SPEC-04: An unfinished lesson left on page 3 reopens at page 1
- Verifies: AC#4
- Behaviour: Given the App at `#/learn` with no ticks, When the learner opens lesson 1, goes to `3 / 4`, clicks All lessons and opens lesson 1 again, Then it shows `1 / 4` with page 1's paragraphs and no Previous. When they go to `3 / 4` again, click "Back to Home", then Learn, then "1 Hand tiers", Then it again shows `1 / 4`. Lesson 1 shows no tick throughout.
- Verification: acceptance `src/ui/Learn.replay.test.tsx::lesson 1 left unfinished on page 3 opens again at page 1`

### SPEC-05: Each replay deals from a new seed, exactly that seed's practice deal
- Verifies: AC#5
- Behaviour: (a) Given `<Learn store={memoryStore} seeds={spy} />`, where spy wraps `createSeedSource(() => 1765000000000)` and records each returned seed, When lesson 1's practice is finished 3 times (the completion, then 2 replays, answering Trash and Continue each time), Then the spy was called exactly 3 times, the seeds are `[4063408640, 4063408641, 4063408642]` (each differs from the one before), and records 5k+1..5k+5 have `hand`s equal to `dealBasicPractice(createRandom(seeds[k])).map(c => c.hand)` for k = 0, 1, 2. (b) Given `<Learn store={memoryStore} />` with no seed hooks and `Date` frozen (`vi.useFakeTimers({ toFake: ['Date'] })`) at T = `Date.now() + 10^9`, When practice is finished twice, Then the first 5 records' hands equal the deal for `clockSeed(T)` and the next 5 equal the deal for `clockSeed(T + 1)`.
- Verification: acceptance `src/ui/Learn.replay.test.tsx::each replay of lesson 1 deals its 5 cards from a new seed from the app seed source`

### SPEC-06: The seed source never repeats the previous seed
- Verifies: AC#5
- Behaviour: Given `createSeedSource(now)` with a stubbed `now`, Then the four worked examples in §5 "Rules and algorithms" hold exactly, every returned value passes `isSeed`, and `nextAppSeed` is a function that returns a valid seed.
- Verification: unit `src/core/random/seed-source.test.ts::the seed source follows the clock and never repeats the previous seed`

### SPEC-07: Suite, lint, types and coverage stay green
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the change, When CI's commands run, Then `npm test` passes with coverage thresholds met (pure ≥ 90 % lines, overall ≥ 70 %), and `npm run lint` and `npm run typecheck` report zero warnings or errors.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-08: No screen, control or request change
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the diff, Then no file under `e2e/` or `src/ui/app.css` changes, Learn renders no new element or text (only the seed plumbing changes), and no URL or `fetch` is added. The existing axe and layout sweep (`e2e/layout-sweep.spec.ts`, which already holds the Learn list, lesson page and practice states) passes unchanged.
- Verification: command `git diff --stat main -- e2e src/ui/app.css` prints nothing, `git diff main -- src | grep -E "https?://|fetch\("` prints nothing, and `npm run e2e -- layout-sweep.spec.ts` passes.

### SPEC-09: README describes replay
- Verifies: DoD#7
- Behaviour: Given README.md's Lessons section, Then it says any lesson can be reopened and replayed at any time from page 1, each Start practice deals 5 cards from a new seed, and a replay's answers are recorded like any practice while the first tick is kept.
- Verification: manual `README.md` "## Lessons" section read by the Judge.

## 7. Edge cases
- Same-millisecond or frozen clock: SPEC-05(a), SPEC-06.
- Clock moved backwards between replays: SPEC-06.
- Seed wrap at 2^32: SPEC-06.
- Leaving mid-replay (All lessons, route change): SPEC-03, SPEC-04. Leaving mid-practice on a replay keeps the tick, because nothing writes a tick before the 5th answer (`LessonPractice.tsx:76`) and `storeLessonTick` never removes one.
- Double click on Start practice: the button is replaced at once, so one seed is drawn per practice. The tap guard is TASK-6.12's (locked).
- Tick write failure on a replay: the existing tick stays in the session (`lesson-ticks.tsx:30`). N/A for new tests.
- StrictMode double render: the seed is drawn in the click handler, not in render (A-2).

## 8. Security considerations
- No new input, storage format, dependency or network origin. Randomness: the non-CSPRNG seeded stream chooses practice cards only, and nothing depends on unpredictability. N/A otherwise.

## 9. Non-functional
- No performance-sensitive path. The replay test file's heavy UI loops use `}, 30_000);`. No slow-group tests.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173`, open `http://localhost:4173/limitflash/` → Learn → 1 Hand tiers → finish practice → open 1 Hand tiers again (page 1 / 4) → finish practice again with different cards; the "Completed" tick stays.
- New tests: `src/ui/Learn.replay.test.tsx` (SPEC-01..05), `src/core/random/seed-source.test.ts` (SPEC-06). Judge scenario: the Run command above, plus leaving a replay on page 2 via Back to Home and checking the tick.

## 11. Open questions
- none

## 12. Clarifications log
See `doit/TASK-3.4/qa.md`.
