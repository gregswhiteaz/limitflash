# Spec: TASK-7.15 — Keep my deck and each answer stored as I play

Status: READY (approved 2026-12-07)
Task: TASK-7.15 · Parent/epic: TASK-7 (Review the deck) · Requirements: REQ-028.1, REQ-042.4, REQ-057.1, REQ-019.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Starting Basic drill or Advanced drill from Home now plays a 20-card deck built by TASK-7.2's builders
(`src/core/deck/deck.ts`) from the session's schedules (and, for Advanced, its unlocked levels). It no longer
deals an endless one-card stream. Each deck start stores a deck record in the existing `decks` store and the
deck's card list and position in the existing `unfinishedDeck` slot. Each answer record carries the deck id and
is written before its feedback renders. After that, the card's schedule and the slot position are written in the
background. The stored answers and schedules that StorageGate loaded at launch become session state, refreshed
after each stored answer, so a level unlocked mid-session applies to the next deck built (AC#4). Stored
schedules are validated with `isCardSchedule` on load.

## 2. Scope
- In scope:
  - Deck mode for the `#/basic` and `#/advanced` routes. `BasicDrill` / `AdvancedDrill` with no test-hook props
    build a deck of `DEFAULT_SETTINGS.deckSize` (20) cards and deal it in order through the existing card views
    and feedback.
  - Deck record and unfinished-deck slot formats (Q-1, Q-2). Writing them at deck start, and the slot after
    each stored answer.
  - Answer records with the deck id, saved before feedback (REQ-028.1), then the schedule update (TASK-7.1)
    through the shared writer from TASK-3.2, split so the feedback waits only for the record.
  - Session state provider: stored answers (refreshed after each stored answer, AC#4) and validated schedules
    (refreshed likewise).
  - What Continue does after the last card until TASK-7.3 lands (Q-3).
  - `ProgressStore.putDeck` / `readDecks` over the `decks` store, which already exists in schema v1.
  - Re-pinning 4 locked e2e specs whose expected cards came from the one-card stream (§10).
  - One new e2e journey and a README update.
- Not doing (owner in brackets):
  - Progress count "n / 20" and ending the deck after the 20th card [TASK-7.3 / E07-S03]. Here the deck
    rolls over (Q-3).
  - Deck summary, and setting status `finished` + `endedAt` [TASK-7.4 / E07-S04].
  - Retry cards, the retry flag on answer records, and the entry format of the slot's `retries` list, which
    is always `[]` here [TASK-7.5 / E07-S06]. The "retry skip" in TASK-3.2's note belongs to TASK-7.5.
  - Reading the slot, "Resume deck" on Home, and validating the slot/deck records on read [TASK-7.6 / E07-S08].
  - End deck early [TASK-7.7 / E07-S05]. Level-unlocked notice [TASK-7.8 / E07-S07].
  - "Discard the unfinished deck?" and status `discarded` [TASK-7.9 / E07-S09]. Here, starting a drill
    while a deck is unfinished just starts a new deck and replaces the slot (A-9).
  - App-update handling mid-deck [TASK-7.10 / E07-S10]. Edge mix [TASK-7.11 / E07-S13].
  - Focus decks and the deck record's Focus filter field [TASK-7.12 / E07-S12].
  - Deck size from Settings [TASK-7.13 / E07-S11]. Here it is fixed at 20 (A-1).
  - p95 speed measurement [TASK-7.14 / E07-S14]. Timer snapshot [TASK-7.16 / E07-S15].
  - Refreshing session state after lesson practice answers (`LessonPractice.tsx`): see scope concern SC-1.
  - A single-key schedule read (`readEntry`). The schedule write is off the feedback path now, so the
    whole-store read in `storeAnswer` (`src/storage/store-answer.ts:19`) does not delay feedback.
  - Any change to the answer record or schedule format, the schema version, the layout, the tap guards or the
    test-hook (stream) behaviour of the drill components.
  - No `*.slow.*` tests. No new dependency, npm script, CI job or layout-sweep entry (no new screen state).
- Scope budget: files=22, lines=1600   (src ~520: deck-record 80, deck-run 160, stored-progress 70, drills +130,
  storage +45, schedule +12, StorageGate +10; tests ~900: acceptance 320, deck-drill 300, deck-record 100,
  decks 70, schedules-from 40, store-answer +25, e2e journey 110; e2e re-pins ~50; README ~25)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Deck size is `DEFAULT_SETTINGS.deckSize` (20, `src/core/settings/settings.ts:11`). Settings are not read | yes | AC#1 says size 20. Reading Settings is TASK-7.13 | Read `LoadedProgress.settings.deckSize` now |
| A-2 | If the answer record write rejects: `console.error('Answer could not be saved', error)`, the feedback still shows, and that answer's schedule/slot writes and session refresh are skipped. No new on-screen text. A rejected deck-record or slot or schedule write logs `console.error('Deck progress could not be saved', error)` and play goes on | yes | Same as lesson practice (`src/ui/LessonPractice.tsx:76-81`). The drill stays usable. A load-time failure already shows the REQ-043.4/.5 messages (`src/ui/StorageGate.tsx:59-89`) | Block the feedback with an error message (new user-visible text) |
| A-3 | Stored schedules failing `isCardSchedule` are dropped silently when the session state is built. Keys are not checked here because the deck builders already ignore unreadable keys (TASK-7.2 A-4) | yes | Same as `lessonTicksFrom` (`src/core/lesson/tick.ts:27-33`). Locked `StorageGate.test.tsx` seeds an invalid schedule (`:394`) and fails on any unexpected `console.error` (`:188-191`) | Log each dropped key |
| A-4 | The feedback waits only for `addAnswer`. The schedule write (`storeSchedule`) and the slot write follow on the same serial chain in the background. A later answer's record write queues behind them | yes | REQ-028.1 needs only the record before feedback. TASK-7.14's note: "keep storage writes off the paint path except the REQ-028.1 save" | Await `storeAnswer` (record + schedule) before feedback |
| A-5 | The session schedule for the answered card is computed in memory with `scheduleAnswer(session.get(key), grade, answeredAt)` when the record is stored. The persisted value comes from `storeSchedule`'s read-modify-write | yes | A deck built right after the last answer (rollover) must see it even if the background write is still pending. Both use the same rule (`src/core/schedule/schedule.ts:70-79`) | Update the session only when `storeSchedule` resolves |
| A-6 | While a card's record is being saved, further answers to that card (tap, click, Enter, Space) are ignored. Nothing changes visually during the save | yes | Stops a double tap from storing two records. The save is a single IndexedDB commit (ms) | Mark the buttons `aria-disabled` while saving |
| A-7 | Outside a StorageGate (no provider: unit tests mounting `<App/>` or a drill directly), deck mode stores nothing and the feedback shows at once | yes | Same default as `StoredAnswersContext` ("[] outside a StorageGate", `src/ui/stored-answers.ts:4`) and `LessonTicksContext` (`src/ui/lesson-ticks.tsx:11-15`). Production always wraps App in StorageGate (`src/main.tsx:15-19`) | Default to `appStorage().current()` like LessonPractice |
| A-8 | Each deck's seed comes from a `seeds` test hook, default `nextAppSeed` (`src/core/random/random.ts:110-111`), called once per deck | yes | Same hook shape as Learn (`src/ui/Learn.tsx:18,26`). Under a fixed page clock the first deck's seed is `clockSeed(T)` and the next `clockSeed(T + 1)` (`random.ts:101-107`), so e2e stays deterministic | `clockSeed()` per deck (repeats within the same ms) |
| A-9 | Leaving a deck (Back to Home) and opening a drill again starts a new deck: a new record, and the slot is replaced. The old record stays `in-progress` | yes | Resume and discard are TASK-7.6 / TASK-7.9 | Reuse the unfinished deck |
| A-10 | The slot is written at deck start (`position: 0`) and after each stored answer (`position` = cards answered). It is never cleared here | yes | TASK-7.6 needs the card list and the position. Clearing on finish or discard belongs to TASK-7.4 / TASK-7.9 | Write the position only on Continue |
| A-11 | The e2e "page is closed" step is `page.close()` followed by a new page in the same browser context, reading IndexedDB raw | yes | IndexedDB lives per context. A full browser restart is already covered by `e2e/storage-restart.spec.ts` | Persistent-context relaunch |

## 3. Current system
- Storage (E02-S04, TASK-2.5/2.6/2.7):
  - `decks` store: keyPath `'id'`, created empty in schema v1 for REQ-057 (`src/storage/progress-store.ts:14,89`).
    No `ProgressStore` method reads or writes it yet (`:33-53`). `clearProgress` already clears it (`:56-62`).
  - `unfinishedDeck` slot: a `ProgressSlot` in the `progress` store (`:17,31`), read at launch as raw
    `StoredValue` (`src/storage/app-storage.ts:15,54`). Nothing writes it yet. Its format is unset; tests only
    put placeholders (`src/storage/app-storage.test.ts:67`).
  - In-memory fallback `createMemoryProgressStore` (`src/storage/memory-store.ts:7-48`) copies on read and
    write.
  - `storeAnswer(store, record)` appends, then read-modify-writes `cardKey`'s schedule
    (`src/storage/store-answer.ts:13-29`). Used by lesson practice through a serial promise chain whose
    failures are logged (`src/ui/LessonPractice.tsx:65-91`).
- Session state: StorageGate passes `view.progress.answers` (a launch snapshot) to `StoredAnswersContext`
  (`src/ui/StorageGate.tsx:55-67`, `src/ui/stored-answers.ts:5`). Schedules are loaded raw
  (`app-storage.ts:11,86`) and never passed down. `LessonTicksProvider` is the existing pattern: state seeded
  once from the load, plus an updater (`src/ui/lesson-ticks.tsx:18-34`).
- Drills: `BasicDrill` deals `dealRandomBasicCard` from one stream seeded `seed ?? clockSeed()`
  (`src/ui/BasicDrill.tsx:19-33`), builds no record and stores nothing. `AdvancedDrill` deals `dealLevelCard`
  with `unlockedLevels(answers)` (`src/ui/AdvancedDrill.tsx:124-175`). It builds a record with
  `deckId: advanced-<seed>` and hands it to `onAnswered`, but stores nothing (`:146-166`). Card views
  `BasicCardView` / `AdvancedCardView` / `AdvancedFeedback` are exported and reused by lesson practice. Tap
  guards: `useTapGuard` / `isGuardedTap` (`src/ui/tap-guard.ts`) and Feedback's 500 ms guard
  (`src/ui/Feedback.tsx:34,95-124`).
- Deck builders: `buildBasicDeck({size, schedules, now, seed})`, `buildAdvancedDeck({…, unlocked})` → cards
  with `key` and `origin` (`src/core/deck/deck.ts:104-140`, doc-57).
- Schedules: `cardKey` (`src/core/schedule/schedule.ts:38-40`), `scheduleAnswer` (`:70-79`),
  `isCardSchedule` (`:106-117`).
- Levels: `unlockedLevels(history)` replays answers (`src/core/level/level.ts:47-64`).
- Answer record: basic/advanced records need a non-empty `deckId` (`src/core/record/answer-record.ts:102-108`).
- Seeds: `clockSeed` is the low 32 bits of the ms clock, so it wraps every 2^32 ms ≈ 49.7 days
  (`src/core/random/random.ts:96-98`). `nextAppSeed` is strictly increasing per app load (`:100-111`).
- StrictMode wraps the app (`src/main.tsx:15`), so dev mount effects run twice. The e2e suite runs the
  production build (`playwright.config.ts` webServer), where they run once.
- Tests: Vitest (`npm test`, coverage thresholds in `vite.config.ts`), happy-dom per file, `fake-indexeddb`.
  Playwright e2e at 375 × 667 for ordinary specs; answers use `press('Enter')`.
- Existing code to reuse:
  - `src/core/deck/deck.ts` → `buildBasicDeck`, `buildAdvancedDeck` (the deck)
  - `src/storage/store-answer.ts` → the schedule half of `storeAnswer`, split out as `storeSchedule`
  - `src/core/schedule/schedule.ts` → `isCardSchedule`, `scheduleAnswer`, `cardKey`
  - `src/core/level/level.ts` → `unlockedLevels`
  - `src/core/record/answer-record.ts` → `buildAnswerRecord`
  - `src/core/random/random.ts` → `nextAppSeed`
  - `src/core/cards/cards.ts` → `formatCard`
  - `src/core/settings/settings.ts` → `DEFAULT_SETTINGS.deckSize`
  - `src/ui/lesson-ticks.tsx` → provider pattern. `src/ui/LessonPractice.tsx:65-91` → serial save chain pattern
  - `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx` → `BasicCardView`, `AdvancedCardView`, `AdvancedFeedback` unchanged

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Deck record format, written with `putDeck` into `decks` | see Q-1 | Persisted data format | yes | Approved by Q-1 (auto-accepted, recommended) |
| D-2 | Unfinished-deck slot format | see Q-2 | Persisted data format read by TASK-7.6 | yes | Approved by Q-2 (auto-accepted, recommended) |
| D-3 | After the last card's Continue, a new deck of the same mode starts at once (rollover) | see Q-3 | User-visible until TASK-7.3 | yes | Approved by Q-3 (auto-accepted, recommended) |
| D-4 | AC#4's "next Advanced card dealt with level 2 unlocked" means the first card of the next deck built in the same session (no reload). The current deck's cards never change | see Q-4 | Story contradiction with E07-S07 "Unlocks take effect from the next deck built" and TASK-7.6 deterministic resume | yes | Approved by Q-4 (auto-accepted, recommended) |
| D-5 | Two modes in each drill component. With any test hook (`BasicDrill` `seed`/`hands`; `AdvancedDrill` `seed`/`card`), the existing seeded one-card stream runs unchanged and stores nothing. With none (the routes), deck mode runs. The new hook `seeds` applies to deck mode | Deck mode everywhere, re-pinning 14 locked UI test files (BasicDrill, BasicDrill.feedback/.reason, continue-tap-guard, Feedback.double-tap/.grades, AdvancedDrill, .levels/.feedback/.reason/.actions/.answers, LessonPractice, practice-start-guard) and adding async feedback to all of them | Those files test the shared card views, feedback, reasons and tap guards, which deck mode reuses unchanged. Keeping the stream reachable leaves every locked UI assertion valid. Deck mode gets its own tests (§6). The routes, and so all e2e, use deck mode | no | n/a |
| D-6 | `ProgressStore` gains `putDeck(record: DeckRecord): Promise<void>` (put, replaces the same id) and `readDecks(): Promise<StoredValue[]>` (all records, key order) on both stores | Generic `putEntry` over `decks` (out-of-line key API mismatch: `decks` has keyPath `id`) | The store exists since v1, so no migration. Tests build stores by spreading (`{...memory, …}`), so the wider interface still compiles | no | n/a |
| D-7 | `storeAnswer` is split: `storeSchedule(store, record)` (the schedule read-modify-write, unchanged logic) is exported, and `storeAnswer` = `addAnswer` then `storeSchedule` (unchanged behaviour for lesson practice) | Duplicate the schedule code in the drill | Reuse, as TASK-3.2's note asks. Lets the feedback wait for the record only (A-4) | no | n/a |
| D-8 | New `StoredProgressProvider` (`src/ui/stored-progress.tsx`) replaces StorageGate's bare `StoredAnswersContext.Provider`. It holds the answers (still provided through the unchanged `StoredAnswersContext`) and `schedulesFrom(raw)`, plus `StoredProgressContext` `{ store, schedules, recordAnswer }` | Change `StoredAnswersContext`'s value type | Locked tests provide `StoredAnswersContext` with a bare array (`Learn.*.test.tsx`, `AdvancedDrill.levels.test.tsx:108`). Its type must not change | no | n/a |
| D-9 | Deck id is `deck-<startedAt>-<seed>` (part of Q-1) | `advanced-<seed>` (today's placeholder, `AdvancedDrill.tsx:160`); `crypto.randomUUID()` | `clockSeed` wraps every ~49.7 days, so a seed-only id would collide and `put` would overwrite an old deck record. Start ms + seed is unique on the device, and `nextAppSeed` never repeats within a load. No random API, in keeping with REQ-048.3's lint rule | yes | Approved by Q-1 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/deck/deck-record.ts` — new, pure: `DeckMode`, `DeckStatus`, `DeckRecord`, `UnfinishedDeck`, `SlotCard`, `DECK_RECORD_VERSION`, `deckId`, `startDeckRecord`, `unfinishedDeckOf`
- `src/core/deck/deck-record.test.ts` — new, unit
- `src/core/schedule/schedule.ts` — add `schedulesFrom`
- `src/core/schedule/schedules-from.test.ts` — new, unit
- `src/storage/progress-store.ts` — `putDeck`, `readDecks` on the interface and the IndexedDB store
- `src/storage/memory-store.ts` — `putDeck`, `readDecks`, and `clearProgress` clears decks
- `src/storage/store-answer.ts` — export `storeSchedule`; `storeAnswer` calls it
- `src/storage/store-answer.test.ts` — `storeSchedule` cases
- `src/storage/decks.test.ts` — new, unit: deck round trips on both stores
- `src/ui/stored-progress.tsx` — new: `StoredProgressContext`, `StoredProgressProvider`
- `src/ui/StorageGate.tsx` — use `StoredProgressProvider` in the loaded and unavailable views
- `src/ui/deck-run.ts` — new: `useDeckRun` hook (deck state, write chain, rollover)
- `src/ui/BasicDrill.tsx` — dispatch to stream (unchanged body) or deck mode
- `src/ui/AdvancedDrill.tsx` — dispatch to stream (unchanged body) or deck mode
- `src/ui/deck-drill.acceptance.test.tsx` — new, acceptance (AC#1–AC#4)
- `src/ui/deck-drill.test.tsx` — new, unit
- `e2e/deck-storage.spec.ts` — new, the one e2e journey
- `e2e/basic-drill-seed.spec.ts` — re-pin (locked, owner TASK-4.2)
- `e2e/feedback-double-tap.spec.ts` — re-pin (locked, owner TASK-6.10)
- `e2e/continue-double-tap.spec.ts` — re-pin (locked, owner TASK-6.11)
- `e2e/hole-cards.spec.ts` — re-pin (locked, owner TASK-4.3)
- `README.md` — drill and storage paragraphs

### Components, interfaces and data
- `src/core/deck/deck-record.ts` (pure; may import core only):
  ```ts
  export const DECK_RECORD_VERSION = 1;
  export type DeckMode = 'basic' | 'advanced';            // 'focus' added by TASK-7.12
  export type DeckStatus = 'in-progress' | 'finished' | 'discarded';
  export interface DeckRecord {                            // Q-1 Recommended
    readonly schemaVersion: 1; readonly id: string; readonly mode: DeckMode; readonly size: number;
    readonly startedAt: number; readonly endedAt: number | null; readonly status: DeckStatus;
  }
  export interface SlotCard { readonly key: string; readonly cards: readonly [string, string];
    readonly prior: readonly { readonly seat: Seat; readonly kind: ActionKind }[]; }
  export interface UnfinishedDeck {                        // Q-2 Recommended
    readonly schemaVersion: 1; readonly deckId: string; readonly mode: DeckMode;
    readonly cards: readonly SlotCard[]; readonly position: number; readonly retries: readonly never[];
  }
  export function deckId(startedAt: number, seed: number): string;          // `deck-${startedAt}-${seed}`
  export function startDeckRecord(mode: DeckMode, size: number, startedAt: number, seed: number): DeckRecord;
  //   → { schemaVersion: 1, id: deckId(startedAt, seed), mode, size, startedAt, endedAt: null, status: 'in-progress' }
  export function unfinishedDeckOf(record: DeckRecord,
    cards: readonly (BasicDeckCard | AdvancedDeckCard)[], position: number): UnfinishedDeck;
  //   cards[i] → { key, cards: card.cards.map(formatCard), prior: 'prior' in card ? card.prior.map(({seat, kind}) => ({seat, kind})) : [] }
  //   RangeError('Invalid position <n>') unless 0 <= position <= cards.length (integer).
  ```
  Records are plain JSON (`StoredValue`-compatible), built fresh. The functions never mutate their inputs.
- `schedulesFrom(entries: ReadonlyMap<string, unknown>): Map<string, CardSchedule>` in `schedule.ts`: keeps
  exactly the entries whose value passes `isCardSchedule`, in input order, as new `{box, dueAt, answeredAt}`
  objects. Never throws.
- `ProgressStore` (D-6): `putDeck(record: DeckRecord): Promise<void>` resolves once its `readwrite` (`strict`)
  transaction commits (reuse `write(DECKS_STORE, record)` with no out-of-line key).
  `readDecks(): Promise<StoredValue[]>` returns every value in key order. Memory store: a `Map<string, DeckRecord>`
  keyed by `id`, with `structuredClone` on write and read, sorted by id on read, and cleared by `clearProgress`.
- `storeSchedule(store, record): Promise<CardSchedule>` is lines 18-28 of today's `storeAnswer`, moved.
  `storeAnswer` = `await store.addAnswer(record); return storeSchedule(store, record);`.
- `src/ui/stored-progress.tsx`:
  ```ts
  export interface StoredProgressValue {
    readonly store: ProgressStore | null;                       // null outside a StorageGate: nothing is saved (A-7)
    readonly schedules: ReadonlyMap<string, CardSchedule>;      // validated at load, refreshed per stored answer
    readonly recordAnswer: (record: AnswerRecord, schedule: CardSchedule) => void;
  }
  export const StoredProgressContext;   // default { store: null, schedules: new Map(), recordAnswer: no-op }
  export function StoredProgressProvider(props: { store: ProgressStore; answers: readonly AnswerRecord[];
    schedules: ReadonlyMap<string, StoredValue>; children: ReactNode }): JSX.Element;
  ```
  It holds `answers` and `schedulesFrom(props.schedules)` in state, both read once on mount. `recordAnswer`
  appends the record and sets `schedules[cardKey(record.hand, record.spot)] = schedule`, each time as a new
  array or Map. It provides `StoredAnswersContext` (the answers array) and `StoredProgressContext`.
  StorageGate renders `<StoredProgressProvider store={storage.current()} answers={…} schedules={view.progress.schedules}>`
  around `LessonTicksProvider` in both the `loaded` and the `unavailable` branch, with no other markup change.
- `useDeckRun` (`src/ui/deck-run.ts`), used by both drills' deck modes:
  ```ts
  function useDeckRun<C extends BasicDeckCard | AdvancedDeckCard, P>(options: {
    readonly mode: DeckMode;
    readonly build: (seed: number, now: number) => readonly C[];  // closes over the current session state
    readonly seeds: () => number;
  }): {
    readonly record: DeckRecord; readonly card: C; readonly pick: P | undefined;
    readonly answer: (pick: P, record: AnswerRecord) => void;   // caller builds the record with deckId = record.id
    readonly next: () => void;
  };
  ```
- Drill props (additions only; existing props and docs unchanged):
  `BasicDrillProps.seeds?: () => number` and `AdvancedDrillProps.seeds?: () => number`. "Test hook for deck mode:
  called once per deck; default nextAppSeed." `onAnswered` keeps its contract in both modes. In deck mode it is
  called when the feedback is shown.

### Rules and algorithms
- R1 Mode selection (D-5). `BasicDrill`: stream iff `seed !== undefined || hands !== undefined`.
  `AdvancedDrill`: stream iff `seed !== undefined || card !== undefined`. Otherwise deck mode. The stream path
  is today's component body, moved unchanged into an inner component. It never touches `StoredProgressContext`
  for writing.
- R2 Deck start (once per deck, in the `useState` initialiser on mount and in the Continue handler on rollover,
  never in a state updater): `seed = seeds()`, `now = Date.now()`.
  Basic: `buildBasicDeck({ size: 20, schedules: session.schedules, now, seed })`.
  Advanced: `buildAdvancedDeck({ size: 20, schedules: session.schedules, unlocked: unlockedLevels(answers), now, seed })`,
  where `answers` is the current `StoredAnswersContext`.
  `record = startDeckRecord(mode, 20, now, seed)`. Index 0 is shown at once.
- R3 Deck writes (only when `store !== null`), all on one per-screen serial promise chain:
  on each new deck (a `useEffect` keyed on the record id), `putDeck(record)` then
  `writeSlot('unfinishedDeck', unfinishedDeckOf(record, cards, 0))`. Repeating this under StrictMode writes the
  same values (idempotent).
- R4 Answer (deck mode). Ignored if `pick !== undefined` or a save is pending (A-6).
  The caller builds the record with `deckId: record.id` (mode `basic`/`advanced`, as today's Advanced record).
  - `store === null`: show feedback at once (set pick, call `onAnswered`). Nothing else.
  - otherwise: `saved = chain.then(() => store.addAnswer(answerRecord))`.
    When `saved` resolves: `recordAnswer(answerRecord, scheduleAnswer(session.schedules.get(key), grade, answeredAt))`,
    then set pick (feedback renders) and call `onAnswered`, in the same handler so React batches them.
    Then on the chain: `storeSchedule(store, answerRecord)`, then
    `writeSlot('unfinishedDeck', unfinishedDeckOf(record, cards, index + 1))`. A rejection here is logged (A-2).
    When `saved` rejects: log `'Answer could not be saved'`, set pick (feedback renders), call `onAnswered`. No
    session refresh, schedule or slot write for this answer.
  - The feedback never renders before `addAnswer` settles (REQ-028.1).
- R5 Continue (deck mode): if `index + 1 < cards.length`, show card `index + 1` and clear pick. Otherwise
  (Q-3 Recommended) run R2 for a new deck of the same mode. It reads the refreshed session schedules and answers,
  so cards answered Wrong are due first and new unlocks apply (AC#4). R3 then writes the new record and replaces
  the slot. The finished deck's record is not touched (TASK-7.4).
  Tap-guard flags (`continued` / `guardAnswers`) behave exactly as in stream mode.
- R6 Answer time and clock: `answerMs` from `performance.now()` since the card was shown, and
  `answeredAt = Date.now()`, as today (`AdvancedDrill.tsx:141-149`).
- Worked example (Basic, e2e clock fixed at T = 1767225600000): deck 1 seed `clockSeed(T)` = 1994041344, id
  `deck-1767225600000-1994041344`. Answer card 0 Wrong: record `{…, deckId: 'deck-1767225600000-1994041344'}` is
  committed, then feedback shows, then `basic:<hand>` → `{box: 1, dueAt: T, answeredAt: T}` and the slot
  `position: 1`. After card 19's Continue, deck 2 has seed `clockSeed(T + 1)`, id `deck-1767225600000-1994041345`,
  and its first cards are deck 1's box-1 cards ordered by key (all due at T), up to 12.

### Error handling and configuration
- Write failures: A-2. Log messages are exactly `'Answer could not be saved'` and `'Deck progress could not be saved'`
  (first argument), then the error. No new user-visible text.
- `unfinishedDeckOf` throws `RangeError('Invalid position <n>')` for a position outside `0..cards.length`. This
  cannot happen from the drill (programming error).
- Config: deck size 20 (A-1). No settings, flags or env vars.

## 6. Behaviour specification

### SPEC-01: An Advanced deck start stores its deck record
- Verifies: AC#1
- Behaviour: Given a memory store in a `StoredProgressProvider` with no answers, `Date.now()` = 1767225600000 and
  `seeds` returning 4242, When `<AdvancedDrill seeds={…}/>` mounts and the queue settles, Then `readDecks()` is
  exactly `[{ schemaVersion: 1, id: 'deck-1767225600000-4242', mode: 'advanced', size: 20, startedAt: 1767225600000, endedAt: null, status: 'in-progress' }]`.
  The same holds for `<BasicDrill seeds={…}/>` with `mode: 'basic'`.
- Verification: acceptance `src/ui/deck-drill.acceptance.test.tsx::starting an Advanced or a Basic drill stores a deck record with its id, mode, size 20, start time, no end time and status in-progress`

### SPEC-02: Each answer is stored with the deck id before its feedback renders
- Verifies: AC#2
- Behaviour: Given a deck in progress whose store's `addAnswer` is held on a deferred promise, When the learner
  answers card 1, Then no `[role="status"]` exists and `readAnswers()` is `[]` while it is held. When it is
  released, the feedback renders, and the event log is exactly `['answer stored', 'feedback rendered']`
  (a MutationObserver logs the status node). `readAnswers()` then holds one record whose `deckId` equals the
  stored deck record's `id`. Shown for both Basic and Advanced.
- Verification: acceptance `src/ui/deck-drill.acceptance.test.tsx::an answer record holding the deck id is stored before its feedback renders`

### SPEC-03: Three answers stay stored with the deck id after closing
- Verifies: AC#3
- Behaviour: Given `<StorageGate storage={createAppStorage(openProgressStore(factory))}><BasicDrill seeds={…}/></StorageGate>`
  over a fake-indexeddb factory, When 3 cards are answered (each feedback shown, Continue between), the tree is
  unmounted, and a new store is opened on the same factory, Then `readAnswers()` has exactly 3 records. Each has
  `deckId` equal to the one record in `readDecks()`, and their hands equal deck cards 0–2 in order.
- Verification: acceptance `src/ui/deck-drill.acceptance.test.tsx::three answered cards are still stored with the deck id after the page closes`

### SPEC-04: e2e journey: deck record, save-before-feedback, answers survive closing
- Verifies: AC#1, AC#2, AC#3, DoD#6
- Behaviour: Given the page clock fixed at T = `Date.UTC(2026, 0, 1)`, When the learner opens Home → Basic drill
  and answers 3 cards with `press('Enter')`, Continuing with `press('Enter')`, Then the following hold:
  - Each time the feedback becomes visible, a raw IndexedDB read in the page counts exactly i answers
    (i = 1, 2, 3).
  - After `page.close()` and a new page in the same context opens the app, the raw `answers` store holds exactly
    3 records, all with `deckId` = `deck-<T>-<clockSeed(T)>`.
  - The raw `decks` store holds exactly `[{ schemaVersion: 1, id: that id, mode: 'basic', size: 20, startedAt: T, endedAt: null, status: 'in-progress' }]`.
  - Every request went to `http://localhost:4173` (`expectOnlyOrigin`).
- Verification: acceptance `e2e/deck-storage.spec.ts::a Basic deck stores its record and each answer before the feedback, and 3 answers survive closing the page`

### SPEC-05: A new level-1 Correct answer refreshes the session so the next Advanced deck has level 2
- Verifies: AC#4
- Behaviour: Given 50 stored level-1 Advanced records whose last 50 have 44 Correct (the oldest is Wrong;
  precondition `unlockedLevels(fixture)` = `[1]`), in a `StoredProgressProvider` over a memory store, When the
  learner answers the first card of an Advanced deck (level 1, seed S1) with its chart-Correct action, Then:
  - A probe consumer of `StoredAnswersContext` reads 51 answers once the feedback shows, and
    `unlockedLevels` of them is `[1, 2]`.
  - When the drill is remounted in the same provider (Back to Home → Advanced drill, no reload) with seed S2,
    the first card shown equals `buildAdvancedDeck({ size: 20, schedules: <session schedules>, unlocked: [1, 2], now, seed: S2 })[0]`.
    S2 is chosen so that card's situation is `limpers` (the test asserts this precondition on the oracle).
  - The cards already in the first deck are unchanged (D-4, Q-4).
- Verification: acceptance `src/ui/deck-drill.acceptance.test.tsx::one more Correct level-1 answer in the session unlocks level 2 for the next Advanced deck`

### SPEC-06: Deck record and slot builders
- Verifies: AC#1, AC#3
- Behaviour: `deckId(1767225600000, 4242)` = `'deck-1767225600000-4242'`. `startDeckRecord('basic', 20, T, 7)`
  equals the Q-1 shape. `unfinishedDeckOf(record, cards, 3)` gives the following:
  - `{ schemaVersion: 1, deckId: record.id, mode, cards, position: 3, retries: [] }`.
  - Basic cards map to `{ key: 'basic:AKs', cards: ['As', 'Ks'], prior: [] }`; Advanced cards keep `prior` as
    `{seat, kind}` copies.
  - The result is JSON round-trip equal (`structuredClone` equal) and leaves its inputs unmutated.
  - Positions −1, 21 and 1.5 throw `RangeError('Invalid position …')`.
- Verification: unit `src/core/deck/deck-record.test.ts`

### SPEC-07: The slot holds the deck's card list and the answered count
- Verifies: AC#3
- Behaviour: Given a Basic deck in a provider over a memory store, When it starts, Then
  `readSlot('unfinishedDeck')` equals `unfinishedDeckOf(record, deck, 0)`, with 20 cards whose keys equal
  `buildBasicDeck(...)`'s keys in order. When 2 cards are answered and the queue settles, it equals the same
  with `position: 2`.
- Verification: unit `src/ui/deck-drill.test.tsx::the unfinished-deck slot holds the 20 cards and the count answered`

### SPEC-08: Rollover after the last card
- Verifies: AC#1, AC#4
- Behaviour: Given a Basic deck (seeds 11, then 12) in a provider over a memory store, When all 20 cards are
  answered (cards 0–4 Wrong, the rest Correct) and the 20th is Continued, Then the following hold:
  - The 21st card shown equals `buildBasicDeck({ size: 20, schedules: <session after 20 answers>, now, seed: 12 })[0]`,
    and its hand is one of cards 0–4 (due first).
  - `readDecks()` holds 2 records: the first unchanged and still `in-progress`, the second with seed 12's id.
  - The slot's `deckId` is the second id with `position: 0`.
  - The test ends with `}, 30_000);`.
- Verification: unit `src/ui/deck-drill.test.tsx::Continue after the 20th card starts a new deck built from the refreshed schedules`

### SPEC-09: A failed answer write still shows the feedback
- Verifies: AC#2
- Behaviour: Given a store whose `addAnswer` rejects with `Error('disk full')`, When a card is answered, Then
  the following hold:
  - The feedback renders.
  - `console.error` was called with `('Answer could not be saved', error)`.
  - No schedule entry or slot position 1 is written, and the session answers are unchanged.
  - Continue deals the next card.
  Given instead a store whose `putDeck` rejects, Then `console.error('Deck progress could not be saved', error)`
  is logged and answering still stores the record.
- Verification: unit `src/ui/deck-drill.test.tsx::a rejected write is logged and the deck goes on`

### SPEC-10: Answers during a pending save are ignored
- Verifies: AC#2
- Behaviour: Given `addAnswer` held, When the learner clicks "Premium" and then "Trash" (and presses Enter on
  "Strong") before it is released, Then after release exactly one record is stored with answer `premium`, and
  the feedback shows "Your pick" Premium.
- Verification: unit `src/ui/deck-drill.test.tsx::a second answer while the first is saving is ignored`

### SPEC-11: Stored schedules are validated on load
- Verifies: AC#4, DoD#1
- Behaviour: `schedulesFrom(new Map([['basic:AA', {box:1,dueAt:5,answeredAt:5}], ['basic:KK', {due:5, step:2}], ['basic:QQ', 1]]))`
  equals `new Map([['basic:AA', {box:1,dueAt:5,answeredAt:5}]])` and never throws. Given a StorageGate over a
  factory seeded with the same three entries, When a Basic deck starts at `now` ≥ 5, Then the first card's hand is
  `AA` (due), no `console.error` is logged, and the deck equals `buildBasicDeck` over `schedulesFrom(...)`.
- Verification: unit `src/core/schedule/schedules-from.test.ts`; unit `src/ui/deck-drill.test.tsx::only valid stored schedules feed the deck`

### SPEC-12: Session schedules refresh after each stored answer
- Verifies: AC#4
- Behaviour: Given a Basic deck in a provider, When card 0 (hand H) is answered Wrong and the drill is remounted
  in the same provider, Then the new deck's first card's hand is H (`origin: 'due'`). The persisted
  `schedules` entry `basic:H` equals the session's `{box: 1, dueAt: answeredAt, answeredAt}`.
- Verification: unit `src/ui/deck-drill.test.tsx::a card answered Wrong is due first in the next deck of the session`

### SPEC-13: Deck storage round trips
- Verifies: AC#1
- Behaviour: On a fake-indexeddb store and on the memory store, `putDeck(a)`, `putDeck(b)` and then `putDeck(a')`
  (same id as `a`, status `finished`) make `readDecks()` equal `[a', b]` in id order. A reopened IndexedDB store
  reads the same. Memory `clearProgress(true)` empties it.
- Verification: unit `src/storage/decks.test.ts`

### SPEC-14: storeSchedule is the schedule half of storeAnswer
- Verifies: AC#2
- Behaviour: `storeSchedule(store, wrongRecord)` writes and resolves `{box: 1, dueAt: T, answeredAt: T}`
  without appending a record. It replaces an invalid stored value, logging the existing message. `storeAnswer`
  behaviour is unchanged (existing tests pass).
- Verification: unit `src/storage/store-answer.test.ts::storeSchedule moves the card's schedule without adding a record`

### SPEC-15: Test-hook drills keep the seeded stream and store nothing
- Verifies: DoD#1
- Behaviour: Given a provider over a spied memory store, When `<BasicDrill seed={1}/>` and
  `<AdvancedDrill seed={1}/>` are answered and continued twice, Then the cards shown equal today's stream
  (`dealRandomBasicCard` / `dealLevelCard` on `createRandom(1)`), the feedback shows synchronously, and no store
  method other than reads was called. Every locked UI test file passes unchanged.
- Verification: unit `src/ui/deck-drill.test.tsx::test-hook drills deal the seeded stream and write nothing`

### SPEC-16: Re-pinned e2e and tap guards unchanged
- Verifies: DoD#1
- Behaviour: The 4 re-pinned specs (§10) pass with every original assertion kept. The double-tap and
  double-Continue specs show the feedback and tap-guard behaviour unchanged under deck dealing. The hole-cards
  spec still sees As Kh fit 375 × 667.
- Verification: command `npx playwright test e2e/basic-drill-seed.spec.ts e2e/feedback-double-tap.spec.ts e2e/continue-double-tap.spec.ts e2e/hole-cards.spec.ts`

### SPEC-17: Full suites pass
- Verifies: DoD#1
- Behaviour: Every unit, acceptance and e2e test passes.
- Verification: command `npm test && npm run e2e`

### SPEC-18: Lint, typecheck and Prettier clean
- Verifies: DoD#2
- Behaviour: Zero errors or warnings.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-19: Coverage thresholds hold
- Verifies: DoD#3
- Behaviour: `src/core/**` ≥ 90% lines (`deck-record.ts` and `schedulesFrom` at 100%), overall ≥ 70%.
- Verification: command `npm test`

### SPEC-20: Changed drill screens pass the shared sweep
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: The drill screens' markup is unchanged, so the existing sweep states "Basic drill card", "Basic
  drill graded" and "Basic drill graded, progress won't be saved" now cover deck mode. They show zero axe
  violations, no horizontal scroll at the sweep widths, the drill card fitting 375 × 667, and every control
  ≥ 44 × 44. No new state or control is added. The Advanced screen is covered by its fixture state.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts`

### SPEC-21: README describes decks and what is stored
- Verifies: DoD#7
- Behaviour: README's Basic drill, Advanced drill and Storage paragraphs say the following:
  - A drill plays a 20-card deck (due cards first, then new) that starts a new deck after the last card.
  - Each answer is saved with its deck id before its feedback.
  - The deck record and the unfinished-deck slot are stored.
  - `e2e/basic-drill-seed.spec.ts` checks 30 cards across two decks.
  The "same seeded stream" sentences are updated. `tests/readme.test.ts` still passes.
- Verification: command `grep -n "unfinished-deck slot" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- Double tap / key repeat during the save: SPEC-10. During the feedback: Feedback's existing guard (SPEC-16).
- Storage write failure after a good load: SPEC-09. IndexedDB unavailable at launch: memory store, writes
  succeed in memory (the existing sweep state "Basic drill graded, progress won't be saved").
- Corrupt stored schedule: SPEC-11. Corrupt answer records still make the load unreadable (unchanged).
- Last card / deck exhausted: SPEC-08 (Q-3).
- Interruption (page closed mid-deck): SPEC-03, SPEC-04. Writes queued after the last committed record may be
  lost (schedule, slot). That is acceptable: the record is the REQ-028.1 guarantee.
- StrictMode double mount: deck writes are idempotent (R3). Production runs effects once.
- Deck id collision: needs the same start ms and the same seed. `nextAppSeed` never repeats within a load, and
  separate loads differ in start ms. Recorded under D-9.
- Advanced with every level-1 card scheduled: the builders fill (TASK-7.2 A-2/A-7). No new handling.
- No provider (unit tests): A-7. Covered by the locked route tests in `BasicDrill.test.tsx` / `AdvancedDrill.test.tsx`.
- Concurrency across tabs: N/A. Two tabs each start their own deck and the slot is last-writer-wins. Resume
  (TASK-7.6) owns any conflict policy.

## 8. Security considerations
- Trust boundaries: values read back from IndexedDB (same-origin, user-controlled device).
  - Schedules: now validated with `isCardSchedule`. Invalid ones are dropped (SPEC-11) and never reach
    `scheduleAnswer` or the deck builders. `storeSchedule` still validates the value it reads
    (`store-answer.ts:21-25`).
  - Answer records: validated at load by `isAnswerRecord` (unchanged).
  - The deck records and the slot are written only in this story, never read back. TASK-7.6 must validate them
    on read (it should add `isDeckRecord` / `isUnfinishedDeck`), so the formats are fixed here with exact keys
    and `schemaVersion`.
- Injection: no HTML is built from stored data. React escapes all text. Keys and ids are only used as IndexedDB
  keys and values.
- Data leaving the device: none. No network calls are added (REQ-043.6, REQ-049.1). The e2e journey asserts
  the same origin (SPEC-04).
- Logs: `console.error` gets the fixed message and the error object, never the record or card list.
- Integrity: one serial write chain per screen, so a deck's record precedes its answers and slot positions
  never go backwards. Ids embed start time and seed (D-9), so `put` never overwrites another deck's record.
- Randomness: deck composition uses the seeded xoshiro source (REQ-048.3). It is not security-relevant
  (training content, no fairness stakes). The deck id is not a secret and needs no CSPRNG. No
  `Math.random` / `getRandomValues` / `randomUUID`.
- Authn/authz, secrets: N/A (local single-user app, no accounts).
- New dependencies: none.
- Storage growth: one deck record (~150 B) per deck and one slot value (~2.5 KB for 20 Advanced cards),
  replaced in place. Answers grow as before.

## 9. Non-functional
- Answer-to-feedback now includes one IndexedDB `readwrite` commit (`durability: 'strict'`). That is a few ms
  in Chromium and WebKit. The REQ-044 p95 ≤ 100 ms is measured by TASK-7.14, not here. The schedule and slot
  writes are off the feedback path (A-4).
- Deck build at start/rollover: ≤ 20 cards from ≤ 47 × 169 candidates. That is sub-millisecond, as measured
  in TASK-7.2.
- Unit tests that play 20+ cards (SPEC-05, SPEC-08) end with `}, 30_000);`. No slow-tagged tests are needed.
- The e2e journey runs in the default 375 × 667 projects only (Lean CI), at well under 10 s.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, then open http://localhost:5173/limitflash/ → Basic drill. Answer a few cards and
  check DevTools → Application → IndexedDB → limitflash: `decks` has an `in-progress` record, `answers` carry its
  `deckId`, and `progress/unfinishedDeck` holds 20 cards and the position.
- E2E command: `npm run e2e`
- New tests (path → SPEC ids):
  - `src/ui/deck-drill.acceptance.test.tsx` → SPEC-01, 02, 03, 05 (acceptance, locked after first green)
  - `e2e/deck-storage.spec.ts` → SPEC-04 (acceptance, the one new e2e journey; answers and Continue use `press('Enter')`)
  - `src/ui/deck-drill.test.tsx` → SPEC-07, 08, 09, 10, 11 (drill part), 12, 15
  - `src/core/deck/deck-record.test.ts` → SPEC-06. `src/core/schedule/schedules-from.test.ts` → SPEC-11
  - `src/storage/decks.test.ts` → SPEC-13. `src/storage/store-answer.test.ts` (added case) → SPEC-14
- Locked tests re-pinned (owner from `doit/<owner>/state.json` `locked_tests`). Only expected values change;
  no assertion is removed or weakened:
  - `e2e/basic-drill-seed.spec.ts` [TASK-4.2]: `expectedCodes()` becomes deck dealing. Deck 1 is
    `buildBasicDeck({size: 20, schedules: new Map(), now: FIXED, seed: clockSeed(FIXED)})` (20 cards). Deck 2's
    first 10 cards come from `buildBasicDeck({size: 20, schedules: S, now: FIXED, seed: clockSeed(FIXED + 1)})`,
    where S applies `scheduleAnswer(prev, gradeBasic(hand, TIERS[i % 5]).grade, FIXED)` for i = 0..19.
    `CARD_COUNT` stays 30, and every assertion and the title stay. The header comment is updated.
  - `e2e/feedback-double-tap.spec.ts` [TASK-6.10]: `deal1..deal3` become cards 0–2 of
    `buildBasicDeck({size: 20, schedules: new Map(), now: FIXED_TIME_MS, seed: clockSeed(FIXED_TIME_MS)})`.
  - `e2e/continue-double-tap.spec.ts` [TASK-6.11]: `deal1..deal2` become cards 0–1 of the same deck.
  - `e2e/hole-cards.spec.ts` [TASK-4.3]: `FIXED_TIME_MS` offset `+ 735` becomes the smallest offset k ≥ 0
    whose deck card 0 is As Kh. The precondition `expect(...)` uses `buildBasicDeck(...)[0].cards`, and the
    comment's seed is updated.
  - No locked unit test needs a re-pin, thanks to D-5. Checked and unaffected:
    - `e2e/storage-restart.spec.ts` [TASK-2.5]: its invalid `{due, step}` schedule is dropped (A-3).
    - `e2e/offline.spec.ts` [TASK-2.4], `e2e/pages-base-path.spec.ts` [TASK-6.1] and `e2e/layout-sweep.spec.ts`
      [TASK-6.6]: they do not depend on card order.
    - `src/ui/StorageGate.test.tsx` [TASK-2.7]: there is no new log.
- End-to-end scenario for the Judge: `npm run build && npm run preview -- --port 4173`, then open
  http://localhost:4173/limitflash/ → Basic drill. Answer 3 cards with the keyboard, close the tab, and reopen the
  app. In DevTools IndexedDB, check 3 answers with one `deckId` and one `decks` record (`mode: 'basic'`,
  `size: 20`, `endedAt: null`, `status: 'in-progress'`). Back on Home → Advanced drill, answer a card, and check
  a second deck record with `mode: 'advanced'`. Play a Basic deck to card 20 and Continue: a new deck starts, led
  by the cards answered Wrong.

## 11. Open questions
- None. Q-1..Q-4 auto-accepted (recommended) — see qa.md. AC#4 reworded under Q-4.
  `{ schemaVersion: 1, id: 'deck-<startedAt>-<seed>', mode: 'basic'|'advanced', size: 20, startedAt: <epoch ms>, endedAt: null, status: 'in-progress' }`.
  Status values are `'in-progress' | 'finished' | 'discarded'` (later stories set the last two and `endedAt`).
  The Focus filter is added as an extra key by TASK-7.12. Alternatives: (b) no `schemaVersion`, relying on the
  DB version only; (c) id `<mode>-<seed>` as today's placeholder, which collides after ~49.7 days and makes
  `put` overwrite an old deck; (d) camel-case `inProgress` status.]
  `{ schemaVersion: 1, deckId, mode, cards: [{ key: 'basic:AKs' | 'adv:<seat>:<situation>:<hand>', cards: ['As','Ks'], prior: [{ seat, kind }] }], position: <cards answered>, retries: [] }`.
  It is written at deck start and after each stored answer, replaced by the next deck, and not cleared here.
  Cards use the answer record's string codes. Basic `prior` is `[]`. TASK-7.5 defines `retries` entries.
  Alternatives: (b) numeric card codes (0–51) instead of strings; (c) store only seed + start time and rebuild
  on resume (not deterministic: schedules change during the deck, and code changes with app updates, as in
  TASK-7.10); (d) keep the position in the deck record instead of the slot.]
  Recommended (a): start a new deck of the same mode at once. It is built from the refreshed schedules and
  levels, stores a new deck record and replaces the slot. The old record is left `in-progress` (TASK-7.4 sets
  `finished`). The drill stays endless as today, and the seeded e2e keeps playing 30 cards. Alternatives:
  (b) as (a), but also set the old record `finished` + `endedAt` (takes TASK-7.4 AC#7 early); (c) go back to
  Home; (d) deal nothing (the drill gets stuck).]
  cards are fixed when it starts. E07-S07 says "Unlocks take effect from the next deck built", and TASK-7.6
  needs a deterministic resume. Recommended (a): the session's answers refresh at once after each stored
  answer, and the unlock applies to the next deck built in the same session (rollover, or Home → Advanced drill
  again, with no reload). The current deck's remaining cards are unchanged. The test checks the next deck's
  first card is dealt from levels 1–2 (a limpers card). Alternative: (b) rebuild the rest of the current deck
  after an unlock, so the very next card may be level 2 (breaks E07-S07 and TASK-7.6 determinism).]

## 12. Clarifications log
See `doit/TASK-7.15/qa.md`.
