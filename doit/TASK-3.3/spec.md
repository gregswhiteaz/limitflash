# Spec: TASK-3.3 — See a tick on a lesson once I finish its practice cards

Status: READY (approved 2026-12-06)
Task: TASK-3.3 · Parent/epic: TASK-3 (Learn the chart) · Requirements: REQ-012.4 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
When the learner answers the 5th practice card of a lesson, whatever the grades, the lesson is completed. A
lesson tick `{ lessonId, completedAt }` is stored under the lesson id in the existing `lessonTicks` object store.
A replay keeps the first completion time. The Learn lesson list shows a tick with the text "Completed" next to
each completed lesson. Right after the 5th card's Continue, the list also shows a short "completed" status line.
StorageGate loads the stored ticks at launch, so they survive a restart, and an in-session context updates them
at once without a reload.

## 2. Scope
- In scope:
  - `src/core/lesson/tick.ts` (pure): the `LessonTick` type, `isLessonTick`, `lessonTicksFrom` (validates the
    loaded entries).
  - `src/storage/store-lesson-tick.ts`: `storeLessonTick(store, lessonId, completedAt)`. It keeps the first
    completion and otherwise puts a new tick.
  - `src/ui/lesson-ticks.tsx`: `LessonTicksContext` and the `LessonTicksProvider` that holds the session's ticks.
  - `src/ui/StorageGate.tsx`: wrap `children` in `LessonTicksProvider` in the 'loaded' and 'unavailable'
    branches.
  - `src/ui/LessonPractice.tsx`: on the 5th card's answer, chain the tick write after that answer's save, then
    add the tick to the context.
  - `src/ui/Learn.tsx`: the tick + "Completed" next to each completed lesson, the completion status line after the
    5th Continue, and a `seed` test hook passed to the practice.
  - `src/ui/app.css`: lesson list row layout and the tick.
  - Tests: new `src/core/lesson/tick.test.ts`, `src/storage/store-lesson-tick.test.ts`,
    `src/ui/Learn.ticks.test.tsx` and one e2e journey `e2e/lesson-tick.spec.ts` (AC#1 + AC#4).
  - Locked-file edit (orchestrator unlocks under every owner, §5 "Locked files"): `e2e/layout-sweep.spec.ts`,
    additive only. One new state.
  - README "Lessons" section: completion and ticks.
- Not doing (owner in brackets):
  - Replay UI and rules beyond "the first completion time is kept" [TASK-3.4]. Replay already works today: the
    lesson can be opened again from the list (`src/ui/Learn.practice.test.tsx:111-115`).
  - The "Start here" marker [TASK-3.5]. Progress reset from Settings [TASK-9.12]. The existing unreadable-load
    Reset already clears `lessonTicks` (`src/storage/progress-store.ts:55-61`).
  - Practice for lessons 2–7 [TASK-3.6/3.7/3.8]. The tick code is lesson-agnostic, but only lesson 1 has
    practice (`src/core/lesson/practice.ts`, `hasBasicPractice`).
  - Any change to `ProgressStore`, `memory-store.ts`, `app-storage.ts` (the loaded `lessonTicks` stays a raw
    `ReadonlyMap<string, StoredValue>`), the schema/migrations, `store-answer.ts`, `BasicDrill.tsx`,
    `Feedback.tsx`, routes, Home or `StoredAnswersContext`.
  - A completion screen between the 5th Continue and the list. The locked `src/ui/Learn.practice.test.tsx:105`
    requires the list (h1 "Learn") straight after the 5th Continue.
  - A second e2e journey, a new npm script, CI job, slow test or dependency.
- Scope budget: files=13, lines=800   (tick.ts ~35; tick.test ~70; store-lesson-tick.ts ~30; store-lesson-tick.test ~100; lesson-ticks.tsx ~45; StorageGate.tsx ~+10; LessonPractice.tsx ~+20; Learn.tsx ~+35; app.css ~+20; Learn.ticks.test ~280; e2e/lesson-tick.spec ~80; layout-sweep ~+35; README ~+6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | `completedAt` is the 5th answer's `answeredAt` (the `Date.now()` read in the answer click handler, `src/ui/LessonPractice.tsx:49`) | yes | One clock reading per completion. The tick then agrees with the last answer record (same pattern as TASK-3.2 A-6) | A separate `Date.now()` at write time |
| A-2 | The tick write is chained on the practice's existing save chain (`src/ui/LessonPractice.tsx:63-68`), after the 5th answer's save, so it runs even if that save failed. A failed tick write is logged with `console.error('Lesson tick could not be saved', error)`. The session still shows the tick, from the context | yes | Same non-blocking, log-and-go-on rule as the answer saves (TASK-3.2 A-3). The learner did finish. Storage failures are rare and already logged | Show no tick when the write fails; retry the write |
| A-3 | The context gets the tick only after the write settles (success or failure), not at the click. The UI then shows a tick only once it is stored, apart from the A-2 failure case | yes | The write is a few ms and the learner reads the feedback before Continue. This makes "tick visible ⇒ stored" true, so the e2e can close the browser once the tick shows | Optimistic update at the click |
| A-4 | A stored `lessonTicks` value that fails `isLessonTick`, or whose `lessonId` differs from its key, counts as "not completed". It is ignored on load without logging. The next completion of that lesson overwrites it | yes | Low impact: the worst case is a missing tick that the next practice restores. Logging would add `console.error` calls that the locked `src/ui/StorageGate.test.tsx:190-193` allowlist does not expect (it seeds `lessonTicks` `'lesson-1' → true`, `:317`). An invalid tick must not make the whole load 'unreadable', because ticks are not answers | Treat it as an unreadable load; log it |
| A-5 | `storeLessonTick` reads the store with the existing `readEntries('lessonTicks')` (at most 7 entries) and writes with `putEntry`. Read and write are two transactions | yes | No `ProgressStore` interface change (same reasoning as TASK-3.2 A-4). Single user, single tab, and one practice's writes are chained | Add a single-key read; one readwrite transaction |
| A-6 | Learn gains a `seed?: number` test hook, passed to `LessonPractice` (which already has `seed`, `src/ui/LessonPractice.tsx:16-17`) | yes | AC#2 needs every answer to be Wrong. With a known seed the test computes the dealt hands with `dealBasicPractice(createRandom(seed))` and picks a tier 2+ steps away | Read the hand from the DOM; test `LessonPractice` alone |
| A-7 | The completion status line is local Learn state. It shows only after the practice's `onDone` and goes away when a lesson is opened or Learn unmounts. Leaving between the 5th answer and Continue gives the tick but no status line | yes | The line confirms the action the learner just took. The tick is the lasting record | Keep the line until the next completion |

## 3. Current system
- Stack: React 19 + Vite + TypeScript. `npm test` = `vitest run --coverage` (`package.json`), node environment by
  default and happy-dom per file via `// @vitest-environment happy-dom`. Coverage needs ≥ 70% lines overall and
  ≥ 90% for `src/core/**` (`vite.config.ts`). Pure-module lint: `src/core/**` may not import React, DOM, storage
  or UI (`eslint.config.js`). Playwright: every spec runs at 375×667 in Chromium and WebKit. `smoke.spec.ts` and
  `layout-sweep.spec.ts` also run at 390×844 and 1280×800 (`playwright.config.ts:3-33`).
- Storage already has a lesson ticks store: `LESSON_TICKS_STORE = 'lessonTicks'`, "Out-of-line key = lesson id;
  value StoredValue" (`src/storage/progress-store.ts:16`). It is a `KeyedStore` (`:30`) with `putEntry` /
  `readEntries` (`:39-41`), created in schema v1 (`:89-101`) and cleared by `clearProgress` (`:55-61`). The
  in-memory store implements it too (`src/storage/memory-store.ts:9-12`). **The value shape is not defined
  anywhere**: tests store `true`, numbers or strings (`src/storage/app-storage.test.ts:64,195`,
  `src/ui/StorageGate.test.tsx:317`), and nothing reads ticks in the UI.
- The launch load already reads ticks: `loadProgress` → `LoadedProgress.lessonTicks: ReadonlyMap<string,
  StoredValue>` (`src/storage/app-storage.ts:12,51,87`). A read failure makes the load 'unreadable' (`:70`).
  `StorageGate` passes only `answers` down, through `StoredAnswersContext`, in the 'loaded' and 'unavailable'
  branches (`src/ui/StorageGate.tsx:56-73`, `src/ui/stored-answers.ts:5`). It renders no children while
  'unreadable'/'confirm', so no write can happen then. `main.tsx:15-19` wraps `<App />` in `<StorageGate>`.
- The writes go to `appStorage().current()` (`src/storage/app-storage.ts:101-102`): the IndexedDB store, or the
  in-memory store once 'unavailable'. Puts use `durability: 'strict'` and resolve on `oncomplete`
  (`src/storage/progress-store.ts:176-180`).
- Practice: `LessonPractice` (`src/ui/LessonPractice.tsx`). `answer(tier)` ignores a second pick (`:48`), reads
  `answeredAt = Date.now()` (`:49`) and chains `storeAnswer` on `saves.current`, logging failures (`:63-68`).
  `next()` calls `onDone` exactly once after the 5th card's Continue (`:71-79`). `PRACTICE_CARD_COUNT = 5`
  (`src/core/lesson/practice.ts`). Learn renders `<LessonPractice lesson store onDone={() => setOpen(null)} />`
  (`src/ui/Learn.tsx:37-39`). There is no "All lessons" in practice; "Back to Home" (`src/ui/App.tsx:24-26`) is
  the way out mid-practice (TASK-3.2 A-2).
- Learn list: `<ul className="lesson-list" aria-label="Lessons">` with one `<li><button>{number} {title}</button></li>`
  per lesson (`src/ui/Learn.tsx:24-31`). CSS: `.lesson-list` column flex, `.lesson-list button` 100% wide, 44 px
  min height (`src/ui/app.css:210-225`). `.visually-hidden` exists (`app.css:65`).
- **Locked tests that constrain the design** (all must still pass unchanged):
  - `src/ui/Learn.practice.test.tsx:105-115` (TASK-3.2): straight after the 5th Continue, `h1`s are exactly
    `['Learn']`, and a button whose `textContent === '1 Hand tiers'` exists and opens the lesson. So the tick must
    be **outside** the lesson button, and no completion screen may come between.
  - `src/ui/Learn.test.tsx:53` (TASK-3.1): lesson buttons are read by `ul[aria-label="Lessons"] button` text.
  - `src/ui/LessonPractice.test.tsx` (TASK-3.2): mounts `LessonPractice` with no provider. The real
    fake-indexeddb test (`:189-235`) ends after the 5th Continue, so a tick write there is harmless.
  - `src/ui/StorageGate.test.tsx:190-193` (TASK-2.7): every `console.error` first argument must be in its
    allowlist (hence A-4).
  - `e2e/layout-sweep.spec.ts:405-413` "Learn" state: `getByRole('button', { name: '1 Hand tiers' })`.
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/storage/progress-store.ts:16,39-41` → `LESSON_TICKS_STORE`, `putEntry`, `readEntries`. No new store and
    no schema change.
  - `src/storage/app-storage.ts:12` → `LoadedProgress.lessonTicks` as the launch source of ticks.
  - `src/storage/store-answer.ts` → the pattern for `storeLessonTick` (read the entries, validate, put).
  - `src/core/schedule/schedule.ts:33-34,86-97` → the `isEpochMs` rule and the `isCardSchedule` exact-keys style
    for `isLessonTick`. Copy the 2-line `isEpochMs` rule: it is not exported, and `schedule.ts` stays unchanged.
  - `src/ui/stored-answers.ts` + `StorageGate.tsx:56-73` → the context-from-StorageGate pattern.
  - `src/ui/Feedback.tsx:22-28` → `GRADE_ICONS.correct.path` (the tick path) for the tick SVG.
  - `src/core/lesson/practice.ts` `dealBasicPractice`, `src/core/random/random.ts` `createRandom`,
    `src/core/tier/tier.ts` `TIERS`/`TIER_NAMES`/`tierOf` → in tests, to know the dealt hands and pick Wrong
    answers.
  - `src/storage/memory-store.ts`, `fake-indexeddb` `IDBFactory` + `openProgressStore`, and
    `createAppStorage` → the test stores (patterns: `src/ui/Learn.practice.test.tsx:1-52`,
    `src/ui/StorageGate.test.tsx:95-160`).
  - `e2e/storage-restart.spec.ts:44-62,89-92` → `launchPersistentContext` on a temp dir for the e2e restart.
  - `e2e/layout-sweep.spec.ts:463-482` ("Hand tiers practice card" `open`) → the steps to reach the practice in
    the new sweep state.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The lesson is completed when the 5th practice card is **answered**, not on its Continue. Leaving between the 5th answer and Continue still completes it. Leaving with 4 or fewer answered does not | Complete on the 5th Continue (`onDone`) | The task settles it. AC#2 says "When the 5th card is answered, Then lesson 1 is … marked completed", and the description says "Leaving a lesson before the 5th practice card is answered does not complete it". AC#1 is consistent: Continue is just how the learner gets back to the list | no | n/a (task text) |
| D-2 | Persisted tick value: key = lesson id (existing store layout); value = `{ lessonId: string, completedAt: number }`, where `completedAt` is epoch ms (safe integer ≥ 0) and `lessonId` equals the key. A replay keeps the stored value unchanged (approved by Q-1, auto-accepted) | (b) `completedAt` as an ISO string; (c) `true`; (d) keep the latest completion | The task Notes say "Store ticks as {lessonId, completedAt}; the first completion time is kept on replays". Epoch ms matches every other stored time (`answeredAt`, `dueAt`, `src/core/schedule/schedule.ts:33`) | yes | pending (Q-1) |
| D-3 | Tick look and label: after the lesson button, in the same `<li>`, `<span id="lesson-tick-<id>" class="lesson-tick">` holding an `aria-hidden` SVG tick (path `GRADE_ICONS.correct.path`) and the visible text "Completed". The lesson button gets `aria-describedby` pointing to it (approved by Q-2, auto-accepted) | (b) SVG tick with a visually hidden "Completed"; (c) "✓" character + "Completed"; (d) text inside the button (ruled out: it breaks the locked `Learn.practice.test.tsx:111`) | AC#5 needs a text label, not colour alone. Visible text helps everyone, and the button's accessible name stays "1 Hand tiers" | yes | pending (Q-2) |
| D-4 | After the 5th Continue, the Learn list shows `<p role="status" class="lesson-completed">{title} completed</p>` (e.g. "Hand tiers completed") between the h1 and the list (A-7) (approved by Q-3, auto-accepted) | (b) no message, the tick alone; (c) "Lesson 1 completed"; (d) a completion screen (ruled out by the locked `Learn.practice.test.tsx:105`) | The description says "After finishing, the learner sees that the lesson is completed and returns to the Learn screen". TASK-3.2 A-1 left this message to this story | yes | pending (Q-3) |
| D-5 | The session's ticks live in `LessonTicksProvider` under StorageGate, seeded from `LoadedProgress.lessonTicks`. `LessonPractice` adds to it after the write. Learn reads it | Learn re-reads the store on mount; Learn-local state | Learn unmounts when the learner goes Home, so Learn-local state would lose the tick until a reload. StorageGate already owns the loaded progress (`StorageGate.tsx:56-73`) | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/lesson/tick.ts` — create: `LessonTick`, `isLessonTick`, `lessonTicksFrom`.
- `src/core/lesson/tick.test.ts` — create: SPEC-07 (unit).
- `src/storage/store-lesson-tick.ts` — create: `storeLessonTick`.
- `src/storage/store-lesson-tick.test.ts` — create: SPEC-06 (unit).
- `src/ui/lesson-ticks.tsx` — create: `LessonTicksContext`, `LessonTicksProvider`.
- `src/ui/StorageGate.tsx` — modify: wrap children in `LessonTicksProvider` (2 branches).
- `src/ui/LessonPractice.tsx` — modify: write the tick on the 5th answer, then add it to the context.
- `src/ui/Learn.tsx` — modify: tick per completed lesson, completion status line, `seed` hook.
- `src/ui/app.css` — modify: `.lesson-list li` row, `.lesson-tick`, `.lesson-completed`.
- `src/ui/Learn.ticks.test.tsx` — create: SPEC-02, SPEC-03, SPEC-04, SPEC-05, SPEC-08 (acceptance).
- `e2e/lesson-tick.spec.ts` — create: SPEC-01 (acceptance; the one e2e journey).
- `e2e/layout-sweep.spec.ts` — modify (locked; additive): SPEC-09.
- `README.md` — modify: "Lessons" section (SPEC-11).

### Locked files
`e2e/layout-sweep.spec.ts` is in `locked_tests` of TASK-2.1, 2.7, 2.9, 3.1, 4.1, 5.8, 6.1, 6.2, 6.3, 6.5 and 6.6.
The orchestrator runs `doit.py unlock` under each owner before the build. The edit is additive: one new
`SWEEP_STATES` entry (placed after "Hand tiers practice feedback, longest reason"). No existing line changes.
`src/ui/Learn.test.tsx`, `src/ui/Learn.practice.test.tsx`, `src/ui/LessonPractice.test.tsx`,
`src/ui/StorageGate.test.tsx` and all storage tests stay unchanged and must still pass.

### Components, interfaces and data
`src/core/lesson/tick.ts` (pure):
```ts
/** A completed lesson (REQ-012.4), stored under its lessonId in the lessonTicks store (D-2). */
export interface LessonTick {
  readonly lessonId: string;   // non-empty
  readonly completedAt: number; // epoch ms, safe integer ≥ 0
}
/** True when `value` is a plain object with exactly the keys lessonId (non-empty string) and completedAt
 *  (safe integer ≥ 0). Never throws. */
export function isLessonTick(value: unknown): value is LessonTick;
/** The valid ticks among loaded entries: key → tick for each entry where isLessonTick(value) and
 *  value.lessonId === key; every other entry is dropped (A-4). Input untouched. */
export function lessonTicksFrom(entries: ReadonlyMap<string, unknown>): Map<string, LessonTick>;
```

`src/storage/store-lesson-tick.ts`:
```ts
/** Completes `lessonId` at `completedAt`. If lessonTicks already holds a valid tick for lessonId (isLessonTick and
 *  same lessonId), resolves with it and writes nothing (first completion kept). Otherwise it puts the fresh object
 *  literal { lessonId, completedAt } under key lessonId and resolves with it. Rejects with the store's error. */
export async function storeLessonTick(
  store: ProgressStore,
  lessonId: string,
  completedAt: number,
): Promise<LessonTick>;
```

`src/ui/lesson-ticks.tsx`:
```ts
export interface LessonTicksValue {
  readonly ticks: ReadonlyMap<string, LessonTick>;
  /** Adds `tick` unless a tick for its lessonId is already held (first completion kept). */
  readonly add: (tick: LessonTick) => void;
}
/** Default (no provider): no ticks, add is a no-op — the TASK-3.1/3.2 tests mount Learn without one. */
export const LessonTicksContext: React.Context<LessonTicksValue>;
export function LessonTicksProvider(props: {
  readonly stored: ReadonlyMap<string, StoredValue>; // LoadedProgress.lessonTicks; read once (useState initialiser)
  readonly children: ReactNode;
}): JSX.Element;
```
`add` uses a functional `setState` that returns the same map when the id is present, or a new `Map` with the tick
added. The context value is memoised on the map.

`src/ui/StorageGate.tsx`: in the 'loaded' and 'unavailable' branches, `children` becomes
`<LessonTicksProvider stored={view.progress.lessonTicks}>{children}</LessonTicksProvider>` inside the existing
`StoredAnswersContext.Provider`. Nothing else changes.

`src/ui/LessonPractice.tsx`: reads `const { add } = useContext(LessonTicksContext)`. In `answer`, when
`index === PRACTICE_CARD_COUNT - 1`, the chain after the answer save becomes:
```ts
saves.current = saves.current
  .then(() => storeAnswer(target, record)).then(() => undefined, logAnswerError) // unchanged
  .then(() => storeLessonTick(target, lesson.id, answeredAt))
  .then(add, (error: unknown) => {
    console.error('Lesson tick could not be saved', error);
    add({ lessonId: lesson.id, completedAt: answeredAt });
  });
```
Here `target` is `store ?? appStorage().current()` (read at the save, as today). Cards 1–4 are unchanged. The
props and `onDone` are unchanged.

`src/ui/Learn.tsx`: props gain `readonly seed?: number` (A-6), passed as `<LessonPractice seed={seed} …>`. New
state `completed: string | null` (a lesson title). `onDone` becomes `() => { setOpen(null); setCompleted(lesson.title); }`.
Opening any lesson sets `completed` to null. The list view renders:
```tsx
<h1>Learn</h1>
{completed !== null && <p role="status" className="lesson-completed">{`${completed} completed`}</p>}
<ul className="lesson-list" aria-label="Lessons">
  <li key={l.id}>
    <button type="button" aria-describedby={ticked ? `lesson-tick-${l.id}` : undefined} …>{`${l.number} ${l.title}`}</button>
    {ticked && (
      <span id={`lesson-tick-${l.id}`} className="lesson-tick">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" width="20" height="20">
          <path d={GRADE_ICONS.correct.path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Completed
      </span>
    )}
  </li>
```
Here `ticked = ticks.has(l.id)`. The button's `textContent` stays exactly `"<number> <title>"`.

`src/ui/app.css`: `.lesson-list li { display: flex; align-items: center; gap: 12px; }`,
`.lesson-list button { flex: 1 1 auto; min-width: 0; }` (keeps the 44 px min height), and
`.lesson-tick { flex: none; display: inline-flex; align-items: center; gap: 4px; }`. The text colour is inherited,
so contrast is the body text's.

### Rules and algorithms
- Completion (D-1): it happens exactly when the 5th card (index 4) gets its first pick. Its grade is not
  checked. Worked example: 5 Wrong answers → tick. 4 answers, then "Back to Home" → no `lessonTicks` write, no
  tick. 5 answers, then "Back to Home" before Continue → tick written, and shown on the next visit to Learn.
- First completion kept: stored `{ lessonId: 'lesson-1', completedAt: 1765000000000 }`, replay finishes at
  1765000900000 → the store and context still hold `completedAt: 1765000000000`.
- `isLessonTick`: `{ lessonId: 'lesson-1', completedAt: 0 }` → true. `true`, `null`, `[]`, `{ lessonId: '' , completedAt: 1 }`,
  `{ lessonId: 'lesson-1', completedAt: -1 | 1.5 | NaN | '1' }`, `{ lessonId: 'lesson-1' }`, an extra key → false.
- `lessonTicksFrom(new Map([['lesson-1', valid1], ['lesson-2', true], ['lesson-3', { lessonId: 'lesson-4', completedAt: 1 }]]))`
  → `Map { 'lesson-1' → valid1 }`.

### Error handling and configuration
- Tick write failure: `console.error('Lesson tick could not be saved', error)`, and the tick is still added to the
  session context (A-2). The practice and `onDone` are not affected.
- Invalid stored tick: ignored with no log (A-4), and overwritten by the next completion of that lesson.
- No new settings, routes, strings other than "Completed" (D-3) and "<title> completed" (D-4).

## 6. Behaviour specification

### SPEC-01: Finishing lesson 1's practice shows the tick, and it survives a real restart (e2e journey)
- Verifies: AC#1, AC#4, DoD#1
- Behaviour: Given a fresh persistent browser profile on the built app, When the learner opens Learn → "1 Hand
  tiers", clicks Next to the last page, clicks "Start practice", and 5 times clicks "Premium" then "Continue",
  Then the Learn heading shows, the status "Hand tiers completed" is visible, and the lesson list item containing
  the "1 Hand tiers" button shows the text "Completed". And When that browser context is closed and the app is
  launched again on the same profile and Learn is opened, Then the "1 Hand tiers" item still shows "Completed",
  and no status line is shown.
- Verification: acceptance `e2e/lesson-tick.spec.ts::finishing lesson 1's practice ticks it on Learn and the tick survives a restart`

### SPEC-02: All 5 answered Wrong still completes, at the 5th answer
- Verifies: AC#2
- Behaviour: Given `<LessonTicksProvider stored={new Map()}><Learn store={store} seed={7} /></LessonTicksProvider>`
  with a real fake-indexeddb `openProgressStore` store, When each of the 5 dealt hands
  (`dealBasicPractice(createRandom(7))`) is answered with a tier 2+ steps from `tierOf(hand)` (Trash when its tier
  index ≤ 2, else Premium), and each status text starts with "Wrong", Then after the 5th answer and before its
  Continue, `store.readEntries('lessonTicks')` equals `Map { 'lesson-1' → { lessonId: 'lesson-1', completedAt: n } }`,
  where n is a safe integer within the test's `Date.now()` bounds. After Continue, the "1 Hand tiers" item shows
  "Completed".
- Verification: acceptance `src/ui/Learn.ticks.test.tsx::all 5 practice cards answered Wrong still complete lesson 1 with a tick`

### SPEC-03: Leaving after 4 answers gives no tick
- Verifies: AC#3
- Behaviour: Given `<LessonTicksProvider stored={new Map()}><App routes={…} /></LessonTicksProvider>`, where the
  learn route's Screen is `() => <Learn store={store} seed={7} />` and the hash starts at `#/learn`, When the
  learner starts lesson 1's practice, answers 4 cards (with Continue after each), clicks "Back to Home" and then
  the "Learn" link, Then the "1 Hand tiers" item has no `.lesson-tick` and no "Completed" text, there is no
  `role="status"` line, and after the 4 answer saves have settled (`readAnswers()` length 4)
  `store.readEntries('lessonTicks')` is empty.
- Verification: acceptance `src/ui/Learn.ticks.test.tsx::leaving lesson 1's practice after 4 answers shows no tick`

### SPEC-04: Leaving between the 5th answer and its Continue still completes
- Verifies: AC#2
- Behaviour: Given the SPEC-03 setup, When the learner answers all 5 cards but leaves with "Back to Home" before
  the 5th Continue, then opens "Learn", Then the "1 Hand tiers" item shows "Completed" (once the write has settled)
  and no status line is shown.
- Verification: acceptance `src/ui/Learn.ticks.test.tsx::answering the 5th card completes the lesson even when the learner leaves before Continue`

### SPEC-05: Only completed lessons show the tick, labelled with text; loaded from storage
- Verifies: AC#5, AC#4
- Behaviour: Given a fake-indexeddb store where `lessonTicks` holds `'lesson-1' → { lessonId: 'lesson-1',
  completedAt: 1765000000000 }` and `'lesson-3' → true` (invalid), When `<StorageGate
  storage={createAppStorage(openProgressStore(factory))}><Learn lessons={[LESSON_1, lesson3]} /></StorageGate>`
  renders (`lesson3` = lesson 1 with id `lesson-3`, number 3, title "Folded to you"), Then exactly one
  `.lesson-tick` exists, in the "1 Hand tiers" `<li>`. Its `textContent` is "Completed" and its SVG has
  `aria-hidden="true"`. The "1 Hand tiers" button's `aria-describedby` equals the tick's id, and its
  `textContent` is still exactly "1 Hand tiers". The "3 Folded to you" item has no tick, and its button has no
  `aria-describedby`.
- Verification: acceptance `src/ui/Learn.ticks.test.tsx::only the completed lesson shows a tick, labelled Completed, loaded from storage`

### SPEC-06: Storing a tick keeps the first completion
- Verifies: AC#2, DoD#3
- Behaviour: Given a memory store, When `storeLessonTick(store, 'lesson-1', 1765000000000)` runs, Then it resolves
  `{ lessonId: 'lesson-1', completedAt: 1765000000000 }` and that value is stored under `'lesson-1'`. When it
  runs again with 1765000900000, Then it resolves the first tick and the stored value is unchanged (no put:
  spy `putEntry` called once in total). Given `'lesson-1' → true` stored, the call overwrites it with the new tick.
  Given a store whose `putEntry` rejects with `Error('disk full')`, the call rejects with that error.
- Verification: unit `src/storage/store-lesson-tick.test.ts::the first completion is stored and kept on a replay`

### SPEC-07: Tick validation
- Verifies: AC#4, DoD#3
- Behaviour: Given the values in §5 "Rules and algorithms", When `isLessonTick` and `lessonTicksFrom` run, Then
  they return exactly the results listed there. `lessonTicksFrom` leaves its input map unchanged.
- Verification: unit `src/core/lesson/tick.test.ts::isLessonTick accepts only { lessonId, completedAt } and lessonTicksFrom keeps valid ticks under their own id`

### SPEC-08: Completion status line, and a failed tick write
- Verifies: AC#1
- Behaviour: Given the SPEC-02 setup answering Trash 5 times, When the 5th Continue is clicked, Then the h1s are
  `['Learn']`, `p[role="status"].lesson-completed` has text "Hand tiers completed", and after clicking "1 Hand
  tiers" and then "All lessons" the status line is gone and the tick remains. Given a memory store whose
  `putEntry('lessonTicks', …)` rejects with `Error('disk full')`, When the 5 cards are answered and continued,
  Then `console.error` was called with `('Lesson tick could not be saved', error)` and the "1 Hand tiers" item
  still shows "Completed".
- Verification: acceptance `src/ui/Learn.ticks.test.tsx::after the 5th Continue Learn says the lesson is completed, even when the tick cannot be saved`

### SPEC-09: Learn with a completed lesson passes the shared layout sweep
- Verifies: AC#5, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the shared sweep, When the new state "Learn, lesson 1 completed" opens (`/` → Learn → "1 Hand
  tiers" → Next to the last page → "Start practice" → 5× "Premium" + "Continue", then it waits for "Hand tiers
  completed" and the "Completed" text), Then the shared checks pass at every sweep width and project: axe zero
  violations, every control ≥ 44 × 44, no horizontal scroll at 320/375/768/1024/1440, only same-origin requests.
  Its `check` applies `html { filter: grayscale(1) }` and asserts "Completed" is still visible in the "1 Hand
  tiers" item (not colour alone).
- Verification: acceptance `e2e/layout-sweep.spec.ts::Learn, lesson 1 completed passes the layout sweep`

### SPEC-10: Quality gates
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the change, When lint, typecheck, Prettier and the full unit suite with coverage run, Then all
  pass with zero warnings, `src/core/**` line coverage ≥ 90% and overall ≥ 70%, and the locked TASK-2.7/3.1/3.2
  tests pass unchanged.
- Verification: command `npm run lint && npm run typecheck && npm test`

### SPEC-11: README documents lesson completion
- Verifies: DoD#7
- Behaviour: Given README "Lessons", When read, Then it says: answering the 5th practice card completes the
  lesson whatever the grades; Learn shows a tick with "Completed" (and "<title> completed" right after the 5th
  Continue); the tick is stored as `{ lessonId, completedAt }` under the lesson id in `lessonTicks`, keeps the
  first completion on replays, survives restarts, and is cleared only by a progress reset.
- Verification: manual README.md "Lessons" section review

## 7. Edge cases
- Empty / boundary: 4 answers → no tick (SPEC-03). 5th answer without Continue → tick (SPEC-04). All Wrong
  (SPEC-02).
- Duplicates / replays: a second completion keeps the first `completedAt`, in the store (SPEC-06) and in the
  context (`add` keeps the existing tick, SPEC-06/D-5).
- Invalid input: malformed stored values are ignored (SPEC-05, SPEC-07, A-4).
- Concurrency: double-click on the 5th answer is ignored by the existing `pick` guard (`LessonPractice.tsx:48`),
  so there is one tick write. Writes are chained (A-5).
- Interruption: leaving mid-practice (SPEC-03/04). Browser closed between the 5th answer and the commit: the
  tick may be lost, the same as the answer itself (A-3).
- Dependency failure: a failed tick write is logged and the session tick is kept (SPEC-08). IndexedDB
  unavailable: the in-memory store holds the tick for the session (existing 'unavailable' path; StorageGate
  provides ticks in that branch too).
- Permissions: N/A — no permission prompts.

## 8. Security considerations
- Trust boundary: values read from IndexedDB (`lessonTicks`) can be malformed. They are validated by
  `isLessonTick` + key match before use (SPEC-05/07). Stored values are never rendered: the UI renders lesson
  numbers and titles from the bundled `LESSONS`, and only uses stored ticks for `has(lesson.id)`.
- Writes: only `{ lessonId: lesson.id, completedAt: Date.now() }` from bundled lesson data. No user-typed input.
- Injection: none. React escapes text, and the tick id is built from the bundled lesson id.
- authn/authz, secrets, sensitive data in logs: N/A. The log carries only the storage error object.
- New dependencies: none. Network: no new request (SPEC-09 origin check, DoD#6).
- Randomness: the existing seeded deal only. Nothing here depends on fairness.

## 9. Non-functional
- The tick write adds one `readEntries` (≤ 7 entries) and one `put` per completion. No measurable cost; no
  speed test (none is needed, and speed tests would be opt-in under SLOW_TESTS anyway).
- Layout/a11y targets via SPEC-09: 44 × 44 controls, no horizontal scroll at 320–1440 px, axe zero violations.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview -- --port 4173` then open `http://localhost:4173/limitflash/`, Learn → 1 Hand tiers → Start practice, answer 5 cards
- New tests (path → SPEC ids):
  - `e2e/lesson-tick.spec.ts` → SPEC-01 (run: `npx playwright test e2e/lesson-tick.spec.ts`; 375×667 Chromium + WebKit)
  - `src/ui/Learn.ticks.test.tsx` → SPEC-02, SPEC-03, SPEC-04, SPEC-05, SPEC-08
  - `src/storage/store-lesson-tick.test.ts` → SPEC-06
  - `src/core/lesson/tick.test.ts` → SPEC-07
  - `e2e/layout-sweep.spec.ts` (new state) → SPEC-09 (run: `npx playwright test e2e/layout-sweep.spec.ts -g "lesson 1 completed"`)
- End-to-end scenario for the Judge: run the app as above in a normal browser profile. Finish lesson 1's 5
  practice cards (answer some Wrong). After the last Continue, Learn shows "Hand tiers completed" and a tick with
  "Completed" next to "1 Hand tiers". Close the tab or browser, reopen the app and open Learn: the tick is still
  there. Replay the lesson and leave after 4 answers: the tick stays. In DevTools → IndexedDB → `limitflash` →
  `lessonTicks`, `lesson-1` holds `{ lessonId: 'lesson-1', completedAt: <first completion ms> }`.

## 11. Open questions
- None. Q-1, Q-2 and Q-3 answered with the recommended options, auto-accepted — see qa.md and D-2..D-4.

## 12. Clarifications log
See `doit/TASK-3.3/qa.md`.
