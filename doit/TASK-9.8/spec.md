# Spec: TASK-9.8 — Keep my best rank when my current rank drops

Status: READY (approved 2026-12-07)
Task: TASK-9.8 · Parent/epic: TASK-9 (Track mastery and rank) · Requirements: REQ-031.6, REQ-010.2 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The app keeps the highest rank the learner has ever reached and shows it beside the current rank on Progress and
Home. The best rank goes in the existing `progress/highestRank` slot, so the database version does not change and
no migration runs. Every stored answer writes the best in the same IndexedDB transaction as its answer record, so
a crash cannot leave the two out of step. The stored best never goes down. A learner who already has history sees
their current rank as their best from the first launch after this change.

## 2. Scope
- In scope:
  - `rank.ts`: `higherRank` and `parseRankId` (pure).
  - `ProgressStore.addAnswer(record, highestRank?)`: one transaction over `answers` and `progress`, which never
    lowers the stored best. The IndexedDB store and the in-memory store both get it. `storeAnswer` passes it through.
  - `StoredProgressProvider` holds the session's best (`best`, `bestAfter`). StorageGate passes it the loaded slot.
    The deck run and lesson practice write the best with each answer.
  - Home and Progress show the best beside the current rank (wording per Q-2).
  - Tests, one new sweep state plus additive sweep checks, the `App.test.tsx` re-pin, and the README.
- Not doing:
  - Progress reset UI [TASK-9.12]. `clearProgress` already clears the `progress` store
    (`src/storage/progress-store.ts:68-74,250-255`), so it already clears the best.
  - Next-rank conditions [TASK-9.9]. No change to `RANK_RULES`, `evaluateRank` or `rankOf`.
  - No DB version bump, no new store, no migration step, and no write at launch.
  - No replay of the history to find a best rank reached before this change (Q-1 alternative d).
  - No rename of `data-part="rank"`. No edit to any locked file other than the additive sweep lines.
  - No new e2e file (Lean CI). No vertical-fit claim for Home or Progress.
- Scope budget: files=18, lines=800

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | AC#2's "closed and launched again" is a `page.reload()` on the same browser profile, inside one new layout-sweep state. | yes | A reload ends the page and runs StorageGate's IndexedDB load again, which is exactly what a launch does. The sweep already uses seed-then-reload for stored history (`e2e/layout-sweep.spec.ts:1536-1558`). `e2e/storage-restart.spec.ts` (locked, TASK-2.5) already proves that the `limitflash` database, including the `progress` store, survives a real browser restart. | Add a third persistent-context launch to `e2e/storage-restart.spec.ts`. |
| A-2 | Lesson-practice answers also write the best through `storeAnswer`. | yes | "After every answer" (REQ-031.6). A lesson record is never counted (`src/core/record/counted-answers.ts:9-11`), so it can only carry the best forward. | Only drill answers write the best. |
| A-3 | When an answer's write fails, the session best does not change. | yes | Callers skip `recordAnswer` on failure (`src/ui/deck-run.ts:210-219`, `src/ui/LessonPractice.tsx:81-84`), so the screen matches what is stored. | Raise the session best anyway. |
| A-4 | The best shown is `higherRank(context best, current rank)`, so it is never below the current rank. This holds even outside a provider, where the default best is `novice`. | yes | Several tests render Home or Progress with only `StoredAnswersContext` (`src/ui/Progress.rank.acceptance.test.tsx:23`). | Show the context best as is. |
| A-5 | An invalid stored slot is logged once at launch (`console.error('Stored best rank is invalid; ignoring', value)`), treated as absent, and overwritten by the next answer. | yes | Same as an invalid schedule (`src/storage/store-answer.ts:29-33`) and an invalid deck slot (README "an invalid slot is ignored, logged once"). | Treat the load as unreadable (Q-1 alternative e). |

## 3. Current system
- Stack: React 19, Vite, TypeScript. Vitest runs with happy-dom set per file, with fake-indexeddb for storage
  tests. Playwright runs the e2e tests in chromium and webkit at 5 widths (`package.json` scripts).
- Rank: `RankId`, `RANKS` (ascending), `RANK_NAMES` and `rankOf` (`src/core/rank/rank.ts:9-24,211-213`).
  `rankOf` counts only counted answers (`:166`).
- The slot already exists. `PROGRESS_STORE` holds the out-of-line keys `'levels' | 'highestRank' |
  'unfinishedDeck'` (`src/storage/progress-store.ts:17,30`). `readSlot`/`writeSlot` reach it
  (`:240-247`). `loadProgress` already reads it as a raw `StoredValue` into `LoadedProgress.highestRank`
  (`src/storage/app-storage.ts:14,64,110`). Nothing in `src/ui` reads it yet. The tests store opaque strings in it
  (`progress-store.test.ts:128-143`, `app-storage.test.ts:67`, locked `progress-store.acceptance.test.ts:71,82`,
  locked `migrations.acceptance.test.ts:71`). These are round-trip tests only, and stay untouched because
  `LoadedProgress` keeps the raw value.
- DB version 2 (`APP_SCHEMA`, `progress-store.ts:85-135`). The 1→2 step (TASK-7.5) only rewrites answers.
- Writes: `write()` opens a one-store `readwrite` transaction with `durability: 'strict'` (`:216-220`), and
  `completed()` rejects with the request's error or the transaction's error (`:76-83`).
  - Deck answers go on the screen's serial chain: `store.addAnswer(answered)`, then `recordAnswer`, the feedback,
    the schedule and the slot (`src/ui/deck-run.ts:190-221`). The feedback waits for the add (REQ-028.1).
  - Lesson answers go through `storeAnswer` on their own serial `saves` chain (`src/ui/LessonPractice.tsx:77-84`).
- StorageGate: `storage.load()` → `StoredProgressProvider` with `answers`, `schedules`, `unfinished` and `decks`.
  This happens in both the `loaded` and the `unavailable` branch (`src/ui/StorageGate.tsx:76-103`). The provider
  reads its props once into state (`src/ui/stored-progress.tsx:59-70`).
- Display: Home `<p className="home-rank">Current rank: <strong data-part="rank">…` (`src/ui/Home.tsx:22-24`).
  Progress shows the same line under `<h2>Rank</h2>` (`src/ui/Progress.tsx:33-36`). Both use
  `useMemo(() => rankOf(answers))`.
- Tests that wrap `addAnswer` as `async (record) => memory.addAnswer(record)` drop the second argument
  (`src/ui/deck-drill.test.tsx:219,342,946`, `level-unlocked.test.tsx:200,226`). That is type-safe and harmless.
  The write-order test `deck-drill.test.tsx:981` stays green because the best rides on `addAnswer`, which adds no
  separate write.
- Existing code to reuse:
  - `src/core/rank/rank.ts` → `RANKS` order for `higherRank`, and `rankOf`.
  - `src/storage/progress-store.ts` → `completed()`, `db()`, `PROGRESS_STORE`, `ANSWERS_STORE`.
  - `src/ui/Home.rank.acceptance.test.tsx:61-117` → `settle`, `seedsOf`, `routesWith`, `cardsOf`, `record`,
    `basicCorrect`, `advanced`, `times`. Copy these, because that file is locked. The TASK-9.7 "Regular falling to
    80.0%" history is at `:201-212`.
  - `src/ui/AdvancedDrill.levels.test.tsx:71,155` → seeding a fake-indexeddb store and mounting through StorageGate.
  - `e2e/support/seed-answers.ts` → the `seedAnswers` pattern for a new `seedProgressSlot`.
  - `e2e/support/layout.ts` → `expectInView`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Persisted format: the existing `progress/highestRank` slot holds a `RankId` string. No version bump. Validation and seeding are as Q-1 recommends. | See Q-1. | A persisted data format needs the user's approval. | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Atomic write: `addAnswer(record, highestRank?)`. When `highestRank` is given, one `readwrite` transaction (strict durability) over `[answers, progress]` does three things. It calls `add(record)`. It calls `get('highestRank')`. On that get's success, it calls `put(higherRank(parseRankId(existing) ?? 'novice', highestRank), 'highestRank')`. The promise resolves on `complete`. If `add` throws synchronously, for example with a DataCloneError, the store calls `transaction.abort()` and rejects. Any request error aborts the whole transaction, so the record and the best are written together or not at all. | (a) Read every answer inside the transaction and compute `rankOf` there. (b) A separate `writeSlot` after the add. | (a) adds a `getAll` to the path the feedback waits for (REQ-044.2, 100 ms p95). (b) is not atomic and breaks the locked write order at `deck-drill.test.tsx:981`. Doing the max inside the transaction keeps the stored best monotonic, even across tabs or chains that interleave. | no | n/a |
| D-3 | The best is computed in memory. The provider keeps a ref `{answers, best}` that `recordAnswer` updates synchronously. `bestAfter(record) = higherRank(ref.best, rankOf([...ref.answers, record]))`. Callers call it inside their chain step, just before the write. | Compute at click time. | The chains are serial, and `recordAnswer` runs inside the previous step (`deck-run.ts:196`, `LessonPractice.tsx:82`). The ref therefore already holds every earlier stored answer, including lesson answers saved in the background. | no | n/a |
| D-4 | The markup wraps each half in a `<span>`: `<span>Current rank: <strong data-part="rank">X</strong></span><span aria-hidden="true"> · </span><span>Best: <strong data-part="best-rank">Y</strong></span>`. Exact text per Q-2. | One flat text run. | The locked `rank.parentElement.textContent === 'Current rank: Novice'` assertions stay true unchanged (`Home.rank.acceptance.test.tsx:153` [TASK-9.7], `Progress.rank.acceptance.test.tsx:137` [TASK-9.2]). The separator is hidden from screen readers. | no | n/a |
| D-5 | AC#2 goes in one new sweep state. That state's `check` also opens Progress. Other changed screens get additive checks in existing states. | A new e2e journey file. | Lean CI. DoD#5 needs the changed Home and Progress in the sweep anyway. | no | n/a |

## 5. Design

### Files to create / modify
- `src/core/rank/rank.ts` — `higherRank`, `parseRankId`.
- `src/core/rank/rank.test.ts` — unit tests for both.
- `src/storage/progress-store.ts` — `addAnswer(record, highestRank?)` per D-2. Interface doc.
- `src/storage/memory-store.ts` — the same semantics.
- `src/storage/store-answer.ts` — `storeAnswer(store, record, highestRank?)` passes it to `addAnswer`.
- `src/storage/store-best-rank.test.ts` — new. SPEC-07 against both stores.
- `src/ui/stored-progress.tsx` — `highestRank?: StoredValue` prop, plus `best` and `bestAfter` in context.
- `src/ui/StorageGate.tsx` — passes `highestRank={view.progress.highestRank}` in both provider branches.
- `src/ui/deck-run.ts` — `store.addAnswer(answered, bestAfter(answered))` inside the chain step.
- `src/ui/LessonPractice.tsx` — `storeAnswer(store…, record, bestAfter(record))` inside the chain step.
- `src/ui/Home.tsx`, `src/ui/Progress.tsx` — the best-rank markup (D-4).
- `src/ui/best-rank.acceptance.test.tsx` — new. SPEC-01 to SPEC-05.
- `src/ui/best-rank.test.tsx` — new. SPEC-08 (provider seeding and validation).
- `src/ui/App.test.tsx` — re-pin (§10).
- `e2e/support/seed-answers.ts` — `seedProgressSlot(page, key, value)`.
- `e2e/layout-sweep.spec.ts` — one new state and additive checks (SPEC-06).
- `README.md` — the Home and Progress rank paragraphs, and Storage.

### Components, interfaces and data
- `higherRank(a: RankId, b: RankId): RankId` returns whichever of the two comes later in `RANKS`.
- `parseRankId(value: unknown): RankId | null` returns `value` if it is one of the 5 `RANKS` strings, else `null`.
  It is case-sensitive, so `'Regular'` gives `null`.
- `ProgressStore.addAnswer(record: AnswerRecord, highestRank?: RankId): Promise<void>`. Without `highestRank` it
  behaves exactly as today. With it, see D-2. The memory store clones the record first, so an uncloneable record
  rejects with nothing changed. It then pushes the record and sets the slot to
  `higherRank(parseRankId(slot) ?? 'novice', highestRank)`.
- `StoredProgressValue` gains two members:
  - `best: RankId`, the session's best.
  - `bestAfter(record: AnswerRecord): RankId`.

  In the default context `best` is `'novice'` and `bestAfter` returns `'novice'`. The provider takes a new optional
  prop `highestRank?: StoredValue`, read once. Its initial best is
  `higherRank(parseRankId(highestRank) ?? 'novice', rankOf(answers))`, which seeds an existing learner. A value that
  is defined but invalid is logged (A-5). `recordAnswer(record, schedule)` sets the best to `bestAfter(record)` and
  appends the record, and updates the ref synchronously.
- The shown best on Home and Progress is `higherRank(best, current)` (A-4).

### Rules and algorithms
- Stored-best invariant: after every successful answer write, the stored best equals
  `max(previous stored or 'novice', session best before the answer, rankOf(history + record))`. It never decreases.
- Worked examples (fixtures from `Home.rank.acceptance.test.tsx:201-212`):
  - Call the regular history R. It is 100 Basic Correct AA, then Advanced: 50 UTG unopened Correct, 50 CO limpers
    Correct, 15 BTN raise Wrong and 85 BTN raise Correct. `rankOf(R) = regular`.
  - Add 20 BTN raise Wrong → `apprentice`, with the last 100 Advanced at 80/100 = 80.0%.
  - AC#3 history H3 is R with 1 Basic Correct removed (99 Basic): `rankOf = novice`. One more Correct Basic answer
    gives `regular`. Stored `'apprentice'` becomes `'regular'`.
  - AC#4 history H4 is 85 Basic Correct, then 15 Basic Wrong (AA answered `'trash'`): `apprentice`. One Wrong Basic
    answer pushes the oldest Correct out of the window, leaving 84/100: `novice`. Stored `'solid'` stays `'solid'`.

### Error handling and configuration
- The add fails: the promise rejects, nothing is written, and the callers' existing paths log
  `Answer could not be saved` and leave the session best as it was (A-3).
- An invalid stored slot: see A-5. An unreadable slot read already makes the whole load `unreadable`
  (`app-storage.ts:92`), and that is unchanged.

## 6. Behaviour specification

### SPEC-01: Progress keeps best Regular after the current rank falls to Apprentice
- Verifies: AC#1, DoD#1
- Behaviour: Given a `StoredProgressProvider` (memory store) loaded with history R and no stored best, Progress
  shows `Regular` for both ranks. When 20 BTN raise Wrong records are recorded through the context's
  `recordAnswer`, Then `strong[data-part="rank"]` reads `Apprentice` and `strong[data-part="best-rank"]` reads
  `Regular`. The paragraph reads `Current rank: Apprentice · Best: Regular` (per Q-2). The test ends `}, 30_000);`.
- Verification: acceptance `src/ui/best-rank.acceptance.test.tsx::Progress keeps best Regular when a Regular learner's last 100 Advanced cards fall to 80.0%`

### SPEC-02: Home shows Apprentice with best Regular
- Verifies: AC#5, DoD#1
- Behaviour: Given a provider with history R plus 20 Wrong and `highestRank="regular"`, When Home renders at `/`,
  Then the rank reads `Apprentice`, the best reads `Regular`, and the `.home-rank` text is
  `Current rank: Apprentice · Best: Regular`. The test ends `}, 30_000);`.
- Verification: acceptance `src/ui/best-rank.acceptance.test.tsx::Home shows rank Apprentice with best rank Regular beside it`

### SPEC-03: Fresh install reads Novice twice
- Verifies: AC#6, DoD#1
- Behaviour: Given `StorageGate` over `createAppStorage(openProgressStore(new IDBFactory()))` with nothing stored,
  When Progress opens (`#/progress`), Then the rank and the best both read `Novice`. Home's `.home-rank` reads
  `Current rank: Novice · Best: Novice`.
- Verification: acceptance `src/ui/best-rank.acceptance.test.tsx::a fresh install shows current and best rank Novice`

### SPEC-04: The answer that reaches Regular stores best Regular at once
- Verifies: AC#3, DoD#1
- Behaviour: Given a fake-indexeddb store seeded with H3 and the slot `'apprentice'`, the test asserts
  `rankOf(H3) = novice`. It mounts `StorageGate` around `<App routes={routesWith(seedsOf(31))}>`. When the learner
  opens Basic drill and answers the first card with its tier, and the answer is graded Correct, Then once the
  feedback shows and before Continue, `store.readSlot('highestRank')` is `'regular'` and `readAnswers()` has the new
  record last. The test ends `}, 30_000);`.
- Verification: acceptance `src/ui/best-rank.acceptance.test.tsx::an answer that makes the rank Regular stores best Regular straight after it`

### SPEC-05: A drop to Novice keeps best Solid
- Verifies: AC#4, DoD#1
- Behaviour: Given a fake-indexeddb store with H4 and the slot `'solid'`, When the learner answers the first Basic
  card with a tier graded Wrong (asserted on the session record), Then `readSlot('highestRank')` is `'solid'`. On
  Progress the rank reads `Novice` and the best reads `Solid`. The test ends `}, 30_000);`.
- Verification: acceptance `src/ui/best-rank.acceptance.test.tsx::a stored best Solid stays Solid when the rank drops to Novice`

### SPEC-06: Best rank survives a relaunch, in the layout sweep
- Verifies: AC#2, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given a relaunched app with a stored best above the current rank, When the sweep runs, Then:
  - New state "Home with best rank Regular above current rank Apprentice". `open` does `goto('/')`, then seeds 100
    Basic Correct AA records with `seedAnswers` and `seedProgressSlot(page, 'highestRank', 'regular')`. It then
    relaunches with `reload()` (A-1).
  - The shared checks pass: axe, 44×44 targets, no horizontal scroll at 320…1440 px, and same origin only.
  - `check` asserts that the rank reads `Apprentice` and the best reads `Regular`. Both are `expectInView`.
  - `check` then presses the Progress link and asserts rank `Apprentice` and best `Regular` there.
  - Additive lines in the existing states:
    - "Home": best `Novice`, in view.
    - "Home with seven stub activities": best in view.
    - "Progress with seeded history": best `Novice`, in view.
- Verification: integration `e2e/layout-sweep.spec.ts::Home with best rank Regular above current rank Apprentice passes the layout sweep`

### SPEC-07: The answer and the best are written in one transaction
- Verifies: AC#3, AC#4, DoD#1, DoD#3
- Behaviour: Run against both `openProgressStore(new IDBFactory())` and `createMemoryProgressStore()`.
  - (a) `addAnswer(r, 'regular')` on an empty store leaves `readAnswers() = [r]` and the slot `'regular'`.
  - (b) The slot `'solid'` plus `addAnswer(r, 'apprentice')` leaves the slot `'solid'`.
  - (c) The slot `'Solid'` (invalid) plus `addAnswer(r, 'apprentice')` leaves the slot `'apprentice'`.
  - (d) A record holding a function rejects. The answers and the slot are unchanged.
  - (e) `addAnswer(r)` with no rank leaves the slot untouched.
  - (f) `storeAnswer(store, r, 'regular')` writes the slot.
- Verification: unit `src/storage/store-best-rank.test.ts::addAnswer writes the record and the best rank together and never lowers it`

### SPEC-08: Seeding and validation of the loaded best
- Verifies: AC#6, DoD#1, DoD#3
- Behaviour: Given a loaded slot and answers, When the provider mounts, Then its best is seeded and validated:
  - Given loaded answers at `apprentice` and an absent slot, the provider's `best` is `apprentice`, so an existing
    learner is seeded.
  - Given the slot `'regular'` and answers at `novice`, `best` is `regular`.
  - Given the slot `'Regular'`, `42` or `{}`, `best` comes from the answers, and `console.error` is called once
    with `'Stored best rank is invalid; ignoring'`.
  - `bestAfter` includes every record that `recordAnswer` has recorded so far.
  - `higherRank` covers every ordered pair. `parseRankId` accepts the 5 ids and rejects anything else.
- Verification: unit `src/ui/best-rank.test.tsx::the provider seeds the best from the stored slot and the current rank`; unit `src/core/rank/rank.test.ts::higherRank and parseRankId`

### SPEC-09: Quality gates, re-pin and README
- Verifies: DoD#2, DoD#3, DoD#7
- Behaviour: Given the `App.test.tsx` re-pin (§10), When the suite, lint, typecheck and coverage run, Then all
  pass with zero warnings. Pure-module coverage is ≥ 90% lines and overall coverage ≥ 70%. The README states the
  best rank on Home and Progress and the `progress/highestRank` slot.
- Verification: command `npm test && npm run lint && npm run typecheck`

## 7. Edge cases
- Fresh install: SPEC-03. Existing history with no slot: seeded (SPEC-08). Invalid slot: SPEC-07c, SPEC-08.
- A rise and a drop within one session: SPEC-01. A drop several ranks down: SPEC-05. Equal ranks show both
  (AC#6).
- The write fails: SPEC-07d, and A-3. A crash between the record and the best is impossible (one transaction, D-2).
- Concurrency: the serial chains (D-3), plus a max inside the transaction for other tabs (D-2).
- IndexedDB unavailable: the memory store has the same semantics (SPEC-07). Unreadable storage shows neither
  Home nor Progress.
- Retry and lesson answers: `rankOf` already ignores them; they still carry the best (A-2).
- 320 px: "Current rank: Casino-ready · Best: Casino-ready" wraps as plain text and has no `nowrap` (`app.css` has
  no `.home-rank` rule). The sweep checks it (SPEC-06).

## 8. Security considerations
- Trust boundary: the IndexedDB slot is untrusted. It is checked with `parseRankId` on load (provider) and on write
  (store). Only a `RankId` is ever written. The text shown comes from the fixed `RANK_NAMES` table and is never
  the stored string.
- No new dependency, request, origin, secret or randomness. A pure-logic story, so no security review is needed.

## 9. Non-functional
- Feedback path (REQ-044.2, 100 ms p95): it adds one `rankOf` over the session history and one `get` in the same
  transaction. The opt-in `npm run e2e:slow` speed run measures it. Nothing is added to CI.
- No vertical-fit target for Home or Progress. The horizontal checks run at 320…1440.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open `/`. Home reads "Current rank: Novice · Best: Novice". Reach Apprentice
  (100 Correct Basic cards), then answer enough Basic cards Wrong to drop: Home and Progress read
  "Current rank: Novice · Best: Apprentice". Reload: the best is still Apprentice.
- New tests:
  - `src/ui/best-rank.acceptance.test.tsx` → SPEC-01 to SPEC-05.
  - `src/storage/store-best-rank.test.ts` → SPEC-07.
  - `src/ui/best-rank.test.tsx` and `src/core/rank/rank.test.ts` → SPEC-08.
  - Sweep → SPEC-06. Run it with `npm run e2e -- e2e/layout-sweep.spec.ts -g "Home|Progress"`.
- Re-pins (owners from `doit/*/state.json` `locked_tests`):
  - `src/ui/App.test.tsx:7` [unlocked]: in the expected string, replace
    `<p class="home-rank">Current rank: <strong data-part="rank">Novice</strong></p>` with
    `<p class="home-rank"><span>Current rank: <strong data-part="rank">Novice</strong></span><span aria-hidden="true"> · </span><span>Best: <strong data-part="best-rank">Novice</strong></span></p>`.
    The exact text follows Q-2. Append "and best rank Novice" to the title. No other change.
  - `e2e/layout-sweep.spec.ts` [locked by TASK-2.1…8.4, 9.x]: additive only. It gets one new `SWEEP_STATES` entry
    and appended lines in the "Home", "Home with seven stub activities" and "Progress with seeded history" bodies.
    The new import comes in through a dynamic `import('./support/seed-answers')` inside `open`, as at `:1576`. No
    existing line is edited.
  - These stay unchanged and must still pass:
    - Locked `Home.rank.acceptance.test.tsx` [TASK-9.7] (`:153` is still `Current rank: Novice` per D-4).
    - Locked `Progress.rank.acceptance.test.tsx` [TASK-9.2], `Progress.casino-ready.acceptance.test.tsx` [TASK-9.3]
      and `Progress.acceptance.test.tsx` [TASK-9.1].
    - Locked `StorageGate.test.tsx` [TASK-2.7], `progress-store.acceptance.test.ts` [TASK-2.5],
      `migrations.acceptance.test.ts` [TASK-2.6], `answer-migration.acceptance.test.ts` [TASK-7.5] and
      `app-storage.acceptance.test.ts` [TASK-2.7].
    - Locked `e2e/storage-restart.spec.ts` [TASK-2.5], `LessonPractice.test.tsx` [TASK-3.2] and
      `tests/readme.test.ts` [TASK-2.2].
    - Unlocked `deck-drill.test.tsx` (write order `:981`), `progress-store.test.ts` and `app-storage.test.ts`.
- End-to-end scenario for the Judge: run the new sweep state in chromium-320 and webkit-375. Then run the app with
  `npm run dev`. On Home, check the separator is not read aloud (axe passes), and that "Best:" sits beside the
  current rank on both Home and Progress at 320 px with no horizontal scroll.

## 11. Open questions
None — Q-1..Q-2 auto-accepted (recommended), see qa.md.

## 12. Clarifications log
See `doit/TASK-9.8/qa.md`.
