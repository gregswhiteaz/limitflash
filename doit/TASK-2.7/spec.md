# Spec: TASK-2.7 — Keep drilling when my stored progress cannot be loaded or saved

Status: READY (approved 2026-12-06)
Task: TASK-2.7 · Parent/epic: TASK-2 · Requirements: REQ-043.4, REQ-043.5, REQ-043.7 (REQ-043) · Dream: limit-flash

## 1. Summary
On launch the app now loads the stored progress before it shows Home. Every answer record read back is validated
by a pure `isAnswerRecord` check. If IndexedDB is missing or cannot be opened, the app shows "Progress won't be saved
on this device" and runs on an in-memory store with the same `ProgressStore` interface, so drilling still works. If
the store opens but a value cannot be read or fails validation, the app shows "Your progress couldn't be loaded" with
Retry and Reset. Reset deletes progress only after a confirmation that names what will be deleted. Settings that can
be read are kept; otherwise they return to their defaults (deck size 20, timer Off). If only the settings are
unreadable and the progress reads fine, the app silently uses the default settings and shows Home (A-3).

## 2. Scope
- In scope:
  - `src/core/record/answer-record.ts`: add the pure `isAnswerRecord(value: unknown)` check (AC#9).
  - `src/core/settings/settings.ts` (new, pure): `Settings`, `DEFAULT_SETTINGS`, `parseSettings`, and only what AC#5
    and AC#6 need (Q-3, D-7).
  - `src/storage/progress-store.ts`: two additive interface methods, `ready()` and `clearProgress(keepSettings)`
    (A-10).
  - `src/storage/memory-store.ts` (new): the in-memory `ProgressStore` (REQ-043.5).
  - `src/storage/app-storage.ts` (new): `loadProgress`, `createAppStorage`, `appStorage()`. This is the launch load,
    the switch to the in-memory store, Retry and the confirmed Reset.
  - `src/ui/StorageGate.tsx` (new): the loading, message, confirmation and notice states around `<App />`.
  - `src/main.tsx`: render `<StorageGate><App /></StorageGate>`.
  - `src/ui/app.css`: styles for the notice, the message and the confirmation.
  - Tests: two acceptance files and three unit files (see §10), one e2e journey, one e2e support file, and an
    **append-only** edit to the locked `e2e/layout-sweep.spec.ts`. That edit adds one import line and four new
    `SWEEP_STATES` entries at the end of the array and changes no existing line. **The orchestrator must unlock it.**
  - `README.md`: the "Storage" section gains one paragraph.
- Not doing:
  - No change to `src/ui/App.tsx`, `src/ui/Home.tsx`, `src/ui/routes.ts` or `src/ui/BasicDrill.tsx`. The Basic drill
    saves nothing today (`src/ui/BasicDrill.tsx:1-65` imports no storage code). It keeps working unchanged on the
    in-memory fallback. TASK-7.15 will make drills save through `appStorage().current()`.
  - No handling of a write failure after a successful launch (for example quota exceeded mid-deck). Drills don't write
    yet, so TASK-7.15 owns it.
  - No Reset when IndexedDB cannot be opened. That covers a newer-schema `VersionError`, a failed migration and a
    missing `indexedDB`. AC#7 classes an open failure as "unavailable" (D-2). Unavailable mode offers no Reset and
    never calls `deleteDatabase`.
  - No Settings screen and no settings writer (TASK-10.2, TASK-10.3). No Settings "Reset progress" (TASK-9.12).
  - No typed shapes or validation for schedules, lesson ticks, levels, highest rank or the unfinished deck. They stay
    opaque `StoredValue`s (TASK-2.5 A-1; A-4 here).
  - No consumer of the loaded progress. Accuracy, mastery and rank screens don't exist yet. `loadProgress` returns the
    validated snapshot for later stories.
  - No change to `playwright.config.ts`, `vite.config.ts`, `eslint.config.js`, CI workflows, `package.json` or any
    locked test other than the append-only sweep edit. No new dependency.
  - No slow test. The largest load in a test (about 10 records) is instant.
- Scope budget: files=17, lines=1550   (answer-record.ts +50, is-answer-record.test.ts ~120, settings.ts ~35,
  settings.test.ts ~45, progress-store.ts +35, memory-store.ts ~80, app-storage.ts ~130,
  app-storage.acceptance.test.ts ~260, app-storage.test.ts ~170, StorageGate.tsx ~130, StorageGate.test.tsx ~280,
  main.tsx +4, app.css +35, e2e/support/storage-faults.ts ~50, e2e/storage-failure.spec.ts ~70,
  layout-sweep.spec.ts +45, README +12)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | While the launch load runs, the gate renders nothing (no spinner or "Loading" text) | yes | The load is a few IndexedDB reads that take milliseconds. Any loading text would be new user-visible copy | A "Loading…" line |
| A-2 | The "couldn't be loaded" view is the fixed message as its `<h1>` plus the Retry and Reset buttons, with no other text | yes | REQ-043.4 fixes the message, and extra copy would be new user-visible text | An explanatory paragraph |
| A-3 | When every progress read (answers, schedules, lessonTicks, progress slots) succeeds and every answer passes `isAnswerRecord`, but the settings value is unreadable (its read rejects or `parseSettings` returns `null`), the load is `loaded` with `DEFAULT_SETTINGS`. No message is shown, nothing is deleted and nothing is written (the raw settings value stays as stored). The "couldn't be loaded" message appears only when progress data can't be read or an answer record fails validation. (Orchestrator decision replacing the draft A-3, recorded in qa.md) | yes | The draft rule (message for unreadable settings alone) left Reset as the only way forward, and with unreadable settings Reset would also delete readable progress. Matches the TASK-10.2 note "If settings cannot be read, defaults apply" | Show the message for unreadable settings alone (the draft A-3) |
| A-4 | Schedules, lesson ticks, levels, highest rank and the unfinished deck count as readable when their read resolves. No shape is checked | yes | Their shapes belong to later stories (TASK-2.5 A-1) | Placeholder validators now |
| A-5 | Once the store is found unavailable, the app stays on the in-memory store until it closes and never tries IndexedDB again in that session. Memory data is lost when the app closes | yes | Matches AC#8 "readable until the app closes". Switching stores mid-session could split one session's answers | Re-probe IndexedDB on each screen change |
| A-6 | A confirmed Reset clears `answers`, `decks`, `schedules`, `lessonTicks` and `progress`, plus `settings` only when settings were unreadable, in one `readwrite` transaction. The `meta` store (the persist record) is kept | yes | Same single-transaction rule as TASK-9.12's note. `meta` is not progress or settings, and clearing it would only re-ask `persist()` | Also clear `meta`; delete the whole database |
| A-7 | If the confirmed Reset's clear rejects, the app switches to unavailable mode (notice plus in-memory store) and shows Home | yes | Otherwise the learner could loop forever between the message and a failing Reset. REQ-043.5's mode keeps them drilling | Show the message again |
| A-8 | Retry, Reset, Cancel and the confirm button are disabled while a load or clear runs. The launch load ignores a stale result (React StrictMode runs effects twice) | yes | Prevents a double Reset or overlapping loads | Debounce |
| A-9 | When the message or the confirmation appears, focus moves to its `<h1>` (`tabIndex={-1}`) | yes | Keyboard and screen-reader users start at the new content. `tabindex="-1"` is outside the sweep's touch-target selector (`e2e/support/layout.ts:21`) | Focus the first button |
| A-10 | `ProgressStore` gains `ready(): Promise<void>` (resolves once the database is open, rejects as every other method does when it can't open) and `clearProgress(keepSettings: boolean): Promise<void>`. Both are additive, and the in-memory store implements them too | yes | The loader must tell "cannot open" (unavailable, AC#7) from "opened but cannot read" (unreadable, AC#1). The store methods reject in both cases today (`src/storage/progress-store.ts:161-173`) | Classify errors by name (fragile) |
| A-11 | `isAnswerRecord` checks the exact key set and each field's type or allowed values. It does not check cross-field consistency (for example `timedOut` against `answer`, or the grade against the chart) | yes | AC#9 lists per-field checks. Re-grading on read would couple loading to chart versions | Full re-grade through `buildAnswerRecord` |
| A-12 | The in-memory store copies values with `structuredClone` on write and on read | yes | It then behaves like IndexedDB, where a caller mutating a returned record cannot change the stored one | Store references |
| A-13 | `main.tsx` keeps `requestPersistenceOnce(sharedProgressStore(), …)` unchanged. In unavailable mode that call already logs and returns `null` (`src/storage/persistent-storage.ts:39-44`) | yes | Nothing user-visible changes | Skip the call in unavailable mode |

## 3. Current system
- Stack: React 19 + Vite 8 + TypeScript 6 strict, Vitest 5 (node by default, happy-dom per file via
  `// @vitest-environment happy-dom`), Playwright 1.65 with axe, fake-indexeddb 6.2.8 (`package.json:24-46`). Base
  path `/limitflash/` (`vite.config.ts:30`). Coverage: 70% overall, 90% for `src/core/**` (`vite.config.ts:41-44`).
- Storage: `src/storage/progress-store.ts:33-48` defines `ProgressStore`. `openProgressStore(factory)` opens lazily.
  With no factory every call rejects (`:162`), and a failed open rejects every call and is not cached (`:163-172`).
  A newer stored version gives `VersionError` from `factory.open` (`:143`). A failed migration rejects
  (`:131-135`, `:143`). `readAnswers` casts without validation (`:186-187`). `sharedProgressStore()` uses
  `globalThis.indexedDB` (`:222-225`). Store names are at `:12-21`, and the `settings` slot lives in `SETTINGS_STORE`
  under `SETTINGS_KEY` (`:147-149`).
- Launch: `src/main.tsx:13-19` renders `<App />` in StrictMode, then calls `requestPersistenceOnce`.
- `src/ui/App.tsx:14-36` renders `<main id="app-root">` with Home or a routed screen. It is synchronous, and the locked
  `src/ui/App.routing.test.tsx:33-41` (TASK-2.1) renders `<App />` and expects Home at once, so the gate must sit
  outside `App` (D-1).
- Record: `src/core/record/answer-record.ts:37-53` gives the 14 `AnswerRecord` keys. Constants are
  `ANSWER_RECORD_VERSION` (`:18`), `RECORD_MODES` (`:11`) and `TIME_OUT_ANSWER` (`:14`). `GradeLevel` is a type only
  (`src/core/grade/grade.ts:7`). Allowed values: `TIERS` (`src/core/tier/tier.ts:8`), `ANSWERS`
  (`src/core/answer/answer.ts:7`), `HAND_CLASSES` (`src/core/chart/hand-class.ts:15`), `SEATS` and `SITUATIONS`
  (`src/core/chart/chart.ts:38-40`). `src/core/record/answer-record.test.ts` is locked (TASK-1.9), so the new checks
  get a new test file.
- Settings: no settings module exists (`grep -ri settings src` finds only storage keys). The locked e2e harness
  already writes settings as `{ deckSize: 30, timer: '5s' }` (`e2e/support/storage-harness.ts:96`). The locked
  `e2e/storage-restart.spec.ts:51-53,58-62` relaunches with that value and expects Home, so that shape must parse as
  readable (Q-3).
- Pure boundary: `src/core/**` must not import React, DOM or storage (`eslint.config.js:9,33-47`).
- e2e: `e2e/layout-sweep.spec.ts:27-73` holds `SWEEP_STATES` and is locked by TASK-2.1, 2.9, 4.1 and 6.1.
  `e2e/smoke.spec.ts:40-48` (locked) requires Home to have exactly one interactive control when storage works. Every
  non-matrix spec runs only in the two 375×667 projects (`playwright.config.ts:3-33`). Specs see a fresh browser
  context, so IndexedDB starts empty.
- Existing code to reuse:
  - `src/storage/progress-store.ts` → `openProgressStore`, `sharedProgressStore`, the store-name constants and the
    `completed()` helper for the clear transaction (`:58-65`).
  - `src/core/record/answer-record.ts` → `buildAnswerRecord` for valid test fixtures, plus the record constants.
  - `src/storage/progress-store.test.ts:17-28` → the `withDb` and `request` pattern for raw fake-indexeddb seeding in
    tests (copy it; don't import from a test file).
  - `e2e/support/axe.ts` and `e2e/support/layout.ts` through the sweep, with no new layout helpers.
  - `src/ui/App.routing.test.tsx:21-46` → the happy-dom render, `act` and `settle` pattern.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | A `StorageGate` component wraps `<App />` in `main.tsx`. `App` is unchanged | Load inside `App` | `App` must stay synchronous for the locked `App.routing.test.tsx` and `App.test.tsx` | no | n/a |
| D-2 | "Unavailable" means `ready()` rejects: `indexedDB` is missing, `open` throws or errors, `VersionError`, or a migration fails. "Unreadable" means the store opened but a read rejects or a value fails validation | Treat `VersionError` as unreadable and offer Reset | AC#7 says "missing, or opening it fails". A Reset on a newer-schema database would destroy data a newer app version can read | no | n/a (AC#7) |
| D-3 | Reset is reachable only through the gate's confirm button, and `confirmReset()` throws unless the last load result was `unreadable` | UI guard only | Two independent guards make deletion without confirmation impossible | no | n/a |
| D-4 | `isAnswerRecord` lives next to `buildAnswerRecord` in `src/core/record/answer-record.ts` | `src/storage` validator | Task implementation note; pure and lint-bounded (REQ-048.1) | no | n/a |
| D-5 | The confirmation replaces the message on the same screen (no modal): `h1` "Reset progress?", body "This deletes your answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck on this device." followed by "Your settings are kept." (settings readable) or "Your settings can't be read and will return to their defaults." (settings unreadable); buttons `Cancel` and `Reset`. Reset also clears the (empty) `decks` store | Keep deck records; confirm label "Delete progress"; a modal `<dialog>` | User-visible text and data deletion; labels match TASK-9.12 | yes | Q-1 (auto-accepted, recommended) |
| D-6 | The "Progress won't be saved on this device" notice is a one-line `<header>` banner above every screen (Home and drills) for the whole session, with no dismiss control | Home only; dismissible banner; one-time message to accept | User-visible UX; no extra control | yes | Q-2 (auto-accepted, recommended) |
| D-7 | Stored settings format `{ deckSize: 10\|20\|30\|50, timer: 'off'\|'3s'\|'5s'\|'10s' }`. No value stored means defaults; any other value is unreadable; an unreadable-settings Reset deletes the value instead of writing defaults | Keep settings opaque | Persisted data format; matches the locked TASK-2.5 harness (`e2e/support/storage-harness.ts:96`). Flagged for user review | yes | Q-3 (auto-accepted, recommended) |

## 5. Design

### Files to create / modify
- `src/core/record/answer-record.ts` — add `isAnswerRecord` and the `GRADE_LEVELS` constant.
- `src/core/record/is-answer-record.test.ts` — unit tests for `isAnswerRecord` (new).
- `src/core/settings/settings.ts` — `Settings`, `DEFAULT_SETTINGS`, `parseSettings` (new).
- `src/core/settings/settings.test.ts` — unit tests (new).
- `src/storage/progress-store.ts` — `ready()` and `clearProgress()` on the interface and the IndexedDB store.
- `src/storage/memory-store.ts` — `createMemoryProgressStore()` (new).
- `src/storage/app-storage.ts` — `loadProgress`, `createAppStorage`, `appStorage` (new).
- `src/storage/app-storage.acceptance.test.ts` — acceptance tests at the storage level (new).
- `src/storage/app-storage.test.ts` — unit tests for the memory store, `ready`/`clearProgress` and the loader's edges
  (new).
- `src/ui/StorageGate.tsx` — the gate component (new).
- `src/ui/StorageGate.test.tsx` — acceptance component tests, happy-dom with fake-indexeddb (new).
- `src/main.tsx` — wrap `<App />` in `<StorageGate>`.
- `src/ui/app.css` — `.storage-notice`, `.storage-actions` styles.
- `e2e/support/storage-faults.ts` — e2e helpers `withoutIndexedDB(page)` and `seedUnreadableProgress(page, settings?)`
  (new).
- `e2e/storage-failure.spec.ts` — the one e2e journey (new).
- `e2e/layout-sweep.spec.ts` — append-only: one import line, four `SWEEP_STATES` entries (locked; needs unlock).
- `README.md` — "Storage" section paragraph.

### Components, interfaces and data
- `src/core/record/answer-record.ts`:
  - `export const GRADE_LEVELS: readonly GradeLevel[] = ['correct', 'acceptable', 'wrong'];`
  - `export const ANSWER_RECORD_KEYS: readonly (keyof AnswerRecord)[]` lists the 14 keys of `AnswerRecord`
    (`schemaVersion, answeredAt, mode, hand, cards, spot, answer, grade, major, answerMs, timedOut, chartVersion,
    deckId, lessonId`).
  - `export function isAnswerRecord(value: unknown): value is AnswerRecord`. Pure, never throws, and returns true
    only when every rule in "Rules" holds.
- `src/core/settings/settings.ts` (D-7, Q-3):
  - `export type DeckSize = 10 | 20 | 30 | 50; export type AnswerTimer = 'off' | '3s' | '5s' | '10s';`
  - `export interface Settings { readonly deckSize: DeckSize; readonly timer: AnswerTimer }`
  - `export const DEFAULT_SETTINGS: Settings = { deckSize: 20, timer: 'off' };`
  - `export function parseSettings(value: unknown): Settings | null` returns `DEFAULT_SETTINGS` for `undefined` (none
    stored). For a plain object with exactly the keys `deckSize` and `timer` and allowed values it returns a new
    `{ deckSize, timer }`. For anything else it returns `null` (unreadable).
- `src/storage/progress-store.ts`: `ProgressStore` gains
  - `ready(): Promise<void>` resolves once the connection is open (`await db()`) and rejects with the open error
    otherwise.
  - `clearProgress(keepSettings: boolean): Promise<void>` runs one `readwrite` transaction (strict durability) over
    `[ANSWERS_STORE, DECKS_STORE, SCHEDULES_STORE, LESSON_TICKS_STORE, PROGRESS_STORE]`, plus `SETTINGS_STORE` when
    `keepSettings` is false. It calls `clear()` on each and resolves on `complete`. `META_STORE` is never cleared.
- `src/storage/memory-store.ts`: `export function createMemoryProgressStore(): ProgressStore`. It keeps Maps per
  store and an answers array, and `structuredClone`s on write and read (A-12). `readEntries` returns keys in
  ascending order. `ready` resolves. `readPersistentStorage` resolves `null` until written. `close` is a no-op. No
  method rejects.
- `src/storage/app-storage.ts`:
  ```ts
  export interface LoadedProgress {
    readonly answers: readonly AnswerRecord[];
    readonly schedules: ReadonlyMap<string, StoredValue>;
    readonly lessonTicks: ReadonlyMap<string, StoredValue>;
    readonly levels: StoredValue | undefined;
    readonly highestRank: StoredValue | undefined;
    readonly unfinishedDeck: StoredValue | undefined;
    readonly settings: Settings;
  }
  export type StorageState =
    | { readonly kind: 'loaded'; readonly progress: LoadedProgress }
    | { readonly kind: 'unreadable'; readonly settingsReadable: boolean }
    | { readonly kind: 'unavailable'; readonly progress: LoadedProgress }; // progress = empty memory-store load
  /** Never rejects. */
  export function loadProgress(store: ProgressStore): Promise<StorageState>;
  export interface AppStorage {
    /** The store drills use: the IndexedDB store, or the in-memory store after 'unavailable'. */
    current(): ProgressStore;
    /** Closes the IndexedDB connection (so the next call reopens) and loads; never rejects. */
    load(): Promise<StorageState>;
    /** Clears progress (keeping settings iff the last load found them readable), then loads. Throws
     *  Error('Reset needs an unreadable load first') unless the last load was 'unreadable' (D-3). Never rejects
     *  otherwise: a failed clear switches to the in-memory store and resolves 'unavailable' (A-7). */
    confirmReset(): Promise<StorageState>;
  }
  export function createAppStorage(
    primary: ProgressStore,
    makeFallback: () => ProgressStore = createMemoryProgressStore,
  ): AppStorage;
  /** The page's one AppStorage over sharedProgressStore(). */
  export function appStorage(): AppStorage;
  ```
  An `unreadable` state carries no records, so unvalidated data cannot reach accuracy, mastery or rank (AC#9).
- `src/ui/StorageGate.tsx`:
  `export function StorageGate({ storage = appStorage(), children }: { storage?: AppStorage; children: ReactNode })`.
  It runs `storage.load()` in an effect and renders by state:
  - loading: `null` (A-1).
  - `loaded`: `children`.
  - `unavailable`: the notice, then `children` (D-6, Q-2):
    `<header className="storage-notice"><p role="status">Progress won't be saved on this device</p></header>`
    before `children`. The notice has no control.
  - `unreadable`: `<main id="app-root"><h1 tabIndex={-1}>Your progress couldn't be loaded</h1>
    <div className="storage-actions"><button type="button">Retry</button><button type="button">Reset</button></div></main>`.
  - confirm (local UI state after Reset), D-5 (Q-1): `<main id="app-root"><h1 tabIndex={-1}>Reset progress?</h1>
    <p>This deletes your answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck on
    this device.</p><p>{settingsReadable ? "Your settings are kept." : "Your settings can't be read and will return
    to their defaults."}</p><div className="storage-actions"><button type="button">Cancel</button>
    <button type="button">Reset</button></div></main>`. "The confirm button" below means this view's `Reset`.
  - Retry calls `storage.load()`. Reset shows the confirmation and touches no storage. Cancel returns to the message
    and touches no storage. Confirm calls `storage.confirmReset()` and renders the resulting state.
  - Message texts use the ASCII apostrophe exactly as REQ-043.4/043.5 print them: `couldn't`, `won't`.

### Rules and algorithms
- `isAnswerRecord(v)` is true iff all of these hold:
  1. `typeof v === 'object' && v !== null && !Array.isArray(v)`.
  2. `Object.keys(v)` sorted equals `ANSWER_RECORD_KEYS` sorted. No missing key and no extra key.
  3. `schemaVersion === ANSWER_RECORD_VERSION` (1).
  4. `answeredAt` is a safe integer >= 0. `answerMs` is a finite number >= 0.
  5. `mode` is in `RECORD_MODES`, and `hand` is in `HAND_CLASSES`.
  6. `cards` is an array of exactly 2 strings.
  7. `spot` is `null` or an object with exactly the keys `seat` (in `SEATS`) and `situation` (in `SITUATIONS`).
  8. `answer` is in `TIERS`, in `ANSWERS`, or equal to `TIME_OUT_ANSWER`.
  9. `grade` is in `GRADE_LEVELS`. `major` and `timedOut` are booleans.
  10. `chartVersion` is a safe integer >= 1. `deckId` and `lessonId` are each a string or `null`.
  Examples: any `buildAnswerRecord(...)` result → true. `{...r, extra: 1}` → false. `r` without `lessonId` → false.
  `{...r, schemaVersion: 2}`, `{...r, mode: 'speed'}`, `{...r, grade: 'great'}`, `{...r, answer: 'shove'}`,
  `{...r, timedOut: 'false'}`, `null`, `[]` and `42` → false.
- `parseSettings`: `undefined` → `{deckSize: 20, timer: 'off'}`. `{deckSize: 30, timer: '5s'}` → the same.
  `{deckSize: 25, timer: 'off'}`, `{deckSize: 20}`, `{deckSize: 20, timer: 'off', x: 1}`, `'20'` and `null` → `null`.
- `loadProgress(store)`:
  1. `await store.ready()`. If it rejects → `unavailable` (the caller supplies the fallback load; see `AppStorage`).
  2. Run in parallel: `readAnswers()`, `readEntries('schedules')`, `readEntries('lessonTicks')`, `readSlot('levels')`,
     `readSlot('highestRank')`, `readSlot('unfinishedDeck')` and `readSlot('settings')`, each settled separately.
  3. `progressOk` = all six non-settings reads fulfilled and every answer passes `isAnswerRecord`.
     `settings` = `parseSettings(value)` if the settings read fulfilled, else `null`.
  4. If `progressOk` → `loaded` with the values and `settings ?? DEFAULT_SETTINGS` (A-3: unreadable settings alone
     never show the message and are never deleted or rewritten). Otherwise → `unreadable` with
     `settingsReadable: settings !== null`.
  5. It never rejects. An unexpected throw → `unreadable` with `settingsReadable: false`.
- `AppStorage.load()`: if already switched to the fallback → `loadProgress(fallback)` mapped to `unavailable`.
  Otherwise call `primary.close()`, then `loadProgress(primary)`. On `unavailable`, create the fallback once, switch
  `current()` to it and return `{kind: 'unavailable', progress}` from `loadProgress(fallback)`.
- `AppStorage.confirmReset()`: guard (D-3), then `primary.clearProgress(last.settingsReadable)`, then `load()`. If the
  clear rejects → switch to the fallback → `unavailable` (A-7).
- Worked example (AC#5): the stored data is 3 valid records, 1 record `{bad: true}` and settings
  `{deckSize: 30, timer: '5s'}`. Load → `unreadable`, `settingsReadable: true`. The confirmed Reset runs
  `clearProgress(true)`. The next load → `loaded` with `answers: []`, empty Maps, `undefined` slots and
  `settings: {deckSize: 30, timer: '5s'}`. The raw `settings` value is unchanged.
- Worked example (AC#6): the same data but settings `{deckSize: 'twenty'}` → `settingsReadable: false`. The confirmed
  Reset runs `clearProgress(false)`. The next load → `loaded`, `settings` equals `DEFAULT_SETTINGS`, and the raw
  settings slot is `undefined`. Absence means defaults; no defaults value is written (Q-3).
- Worked example (A-3): 3 valid records and settings `{deckSize: 'twenty'}` → `loaded` with the 3 records and
  `settings: DEFAULT_SETTINGS`. The raw settings slot still holds `{deckSize: 'twenty'}`.

### Error handling and configuration
- No error reaches React rendering or the global handlers. `loadProgress` and `AppStorage.load` never reject. The gate
  calls `confirmReset` only from the confirmation state, and a failed clear resolves `unavailable`.
- Failures are logged with `console.error('Progress could not be loaded', error)` once per failed read or open. An
  unreadable settings value with readable progress logs `console.error('Settings could not be read; using defaults')`
  (plus the read error if the read rejected). Logs never include record or settings contents (§8).
- Defaults: `DEFAULT_SETTINGS = { deckSize: 20, timer: 'off' }` (REQ-033.1, REQ-033.2).

## 6. Behaviour specification

### SPEC-01: Unreadable stored progress shows the message with Retry and Reset and raises no error
- Verifies: AC#1, DoD#1
- Behaviour: Given a fake-indexeddb `limitflash` v1 database holding 3 valid records and one `answers` value
  `{ bad: true }`, When `<StorageGate storage={createAppStorage(openProgressStore(factory))}><App /></StorageGate>`
  renders in happy-dom (StrictMode) and settles, Then the only `h1` is `Your progress couldn't be loaded`. The only
  buttons are `Retry` and `Reset`, in that order. No `LimitFlash` heading or Activities nav appears. `console.error`
  was never called with a React error, and no unhandled rejection or `error` event fired on `window`. The same
  outcome holds when a wrapped store's `readEntries('schedules')` rejects (a read failure, not a validation failure).
- Verification: acceptance `src/ui/StorageGate.test.tsx::unreadable progress shows the message with Retry and Reset and raises no error`

### SPEC-02: Retry loads data that can now be read and shows Home
- Verifies: AC#2
- Behaviour: Given SPEC-01's message, When the test deletes the `{ bad: true }` value with a raw IndexedDB
  transaction and clicks `Retry`, Then Home is shown (`h1` `LimitFlash`, Activities nav with `Basic drill`) and no
  "couldn't be loaded" text remains. At the storage level, `createAppStorage(...).load()` then resolves
  `{kind: 'loaded'}` with `answers` `toStrictEqual` the 3 valid records in order.
- Verification: acceptance `src/ui/StorageGate.test.tsx::Retry shows Home once the stored data can be read`

### SPEC-03: Retry on still-unreadable data shows the same message again
- Verifies: AC#3
- Behaviour: Given SPEC-01's message and the bad record still stored, When `Retry` is clicked (twice in a row,
  settling each time), Then after each click the `h1` is `Your progress couldn't be loaded`, the buttons are `Retry`
  and `Reset`, Home is not shown, and the stored data is unchanged (the raw dump before equals the raw dump after).
- Verification: acceptance `src/ui/StorageGate.test.tsx::Retry on still-unreadable data shows the same message again`

### SPEC-04: Reset asks for confirmation naming what will be deleted; Cancel deletes nothing
- Verifies: AC#4
- Behaviour: Given SPEC-01's message, When `Reset` is clicked, Then a confirmation replaces the message, and nothing
  in storage has changed yet. The confirmation's text names answers, schedules, levels, ranks, lesson ticks and any
  unfinished deck (each word asserted case-insensitively), its `h1` is `Reset progress?`, it includes
  `Your settings are kept.`, and it has exactly two buttons, `Cancel` and `Reset` (D-5). When `Cancel` is clicked, Then the message with `Retry` and `Reset`
  is back, and the raw dump of all seven object stores is identical to the dump taken before `Reset`.
- Verification: acceptance `src/ui/StorageGate.test.tsx::Reset asks for confirmation naming what will be deleted and Cancel deletes nothing`

### SPEC-05: Confirmed Reset clears progress, keeps readable settings and shows empty Home
- Verifies: AC#5
- Behaviour: Given the §5 AC#5 worked example, plus a schedule entry `basic:AKs`, a lesson tick `lesson-1`, a `levels`
  value and an `unfinishedDeck` value, When Reset and then the confirm button are clicked, Then Home is shown.
  Raw reads give `answers` = `[]`, `decks`, `schedules`, `lessonTicks` and `progress` empty, `settings` value
  `toStrictEqual({ deckSize: 30, timer: '5s' })`, and the `meta` entry unchanged. `appStorage.load()` resolves
  `loaded` with `progress.answers` `[]` and `progress.settings` `{deckSize: 30, timer: '5s'}`.
- Verification: acceptance `src/ui/StorageGate.test.tsx::confirmed Reset clears progress, keeps readable settings and shows Home`

### SPEC-06: Confirmed Reset with unreadable settings clears everything and restores default settings
- Verifies: AC#6
- Behaviour: Given SPEC-05's data but settings `{ deckSize: 'twenty' }`, When Reset and confirm are clicked, Then Home
  is shown. Before confirming, the confirmation includes `Your settings can't be read and will return to their
  defaults.` After it, every store except `meta` is empty, the raw settings slot is `undefined`, and the next load gives
  `progress.settings` `toStrictEqual({ deckSize: 20, timer: 'off' })`. The same holds when the settings read itself
  rejects (wrapped store), with `clearProgress` called with `false`.
- Verification: acceptance `src/storage/app-storage.acceptance.test.ts::confirmed Reset with unreadable settings clears all stored data and settings return to deck size 20 and timer Off`

### SPEC-07: Unavailable IndexedDB shows "Progress won't be saved on this device" and Home
- Verifies: AC#7
- Behaviour: Given each of these three cases: (a) `openProgressStore(undefined)` (missing), (b) a factory whose
  `open` request fires `error`, and (c) fake-indexeddb with `limitflash` already at version 2 (`VersionError`).
  When the gate renders and settles, Then the text `Progress won't be saved on this device` is shown, Home (`h1`
  `LimitFlash`) is shown below it, there is no Retry or Reset button, and no error escapes as in SPEC-01.
- Verification: acceptance `src/ui/StorageGate.test.tsx::unavailable IndexedDB shows the won't-be-saved notice and Home`

### SPEC-08: With IndexedDB unavailable, saved answers are readable through the storage interface until close
- Verifies: AC#8
- Behaviour: Given `const s = createAppStorage(openProgressStore(undefined))` and `await s.load()` →
  `{kind: 'unavailable'}`, When a drill saves three `buildAnswerRecord` records with `s.current().addAnswer` and
  reads `s.current().readAnswers()`, Then every `addAnswer` resolves, the read `toStrictEqual`s the three records in
  order, a second `load()` still returns `unavailable` with the same three records readable, and mutating a returned
  record does not change the next read. With `globalThis.indexedDB` undefined (the node test environment),
  `appStorage().load()` resolves `unavailable` too.
- Verification: acceptance `src/storage/app-storage.acceptance.test.ts::with IndexedDB unavailable a drill saves and reads answers through the storage interface until the app closes`

### SPEC-09: A stored record that fails validation is unreadable and never loaded
- Verifies: AC#9
- Behaviour: Given 3 valid records plus one variant of a valid record `r` stored raw, for each variant in
  `[{...r, extra: 1}, r without 'lessonId', {...r, schemaVersion: 2}, {...r, mode: 'speed'}, {...r, grade: 'great'},
  {...r, answer: 'shove'}, {...r, timedOut: 'false'}]`, When `createAppStorage(openProgressStore(factory)).load()`
  runs, Then it resolves `{ kind: 'unreadable', settingsReadable: true }`, which has no `progress` field. No
  `LoadedProgress` containing any of the 4 records is produced. With only the 3 valid records it resolves `loaded`
  with exactly those 3.
- Verification: acceptance `src/storage/app-storage.acceptance.test.ts::a stored answer record that fails validation makes progress unreadable and no record is loaded`

### SPEC-10: isAnswerRecord accepts every built record and rejects each rule break
- Verifies: AC#9, DoD#3
- Behaviour: Given records from `buildAnswerRecord` covering all four modes, a timed-out card and an Advanced spot,
  Then `isAnswerRecord` is true for each. For each §5 rule (1–10) at least one break gives false, including `null`,
  `[]`, `42`, a missing key, an extra key, `cards` of length 1, `cards: [1, 2]`, `spot: {seat: 'XX', situation:
  'unopened'}`, `answeredAt: -1`, `answerMs: NaN`, `chartVersion: 0`, `deckId: 7` and `major: 1`.
- Verification: unit `src/core/record/is-answer-record.test.ts::isAnswerRecord accepts built records and rejects every rule break`

### SPEC-11: parseSettings returns defaults for nothing stored, the value when valid, and null otherwise
- Verifies: AC#5, AC#6, DoD#3
- Behaviour: as the §5 `parseSettings` examples, plus every one of the 4 × 4 allowed `{deckSize, timer}`
  combinations round-trips, and the result is a new object (not the input).
- Verification: unit `src/core/settings/settings.test.ts::parseSettings defaults, accepts allowed values and rejects the rest`

### SPEC-12: ready, clearProgress and the memory store behave like the IndexedDB store
- Verifies: AC#5, AC#6, AC#8
- Behaviour: (a) Over fake-indexeddb, `ready()` resolves, and with `undefined` or a failing factory it rejects.
  (b) `clearProgress(true)` empties the five progress stores in one transaction and leaves `settings` and `meta`
  untouched. `clearProgress(false)` also empties `settings`. (c) `createMemoryProgressStore()` round-trips every
  `ProgressStore` method like SPEC-02 of TASK-2.5 (answers in order, entries in ascending key order, slots,
  persistent-storage record), and `clearProgress` behaves as in (b).
- Verification: unit `src/storage/app-storage.test.ts::ready, clearProgress and the memory store behave like the IndexedDB store`

### SPEC-13: Reset cannot delete anything without the confirmation
- Verifies: AC#4
- Behaviour: Given a fresh `createAppStorage` whose last load was `loaded` (or `unavailable`, or none), When
  `confirmReset()` is called, Then it rejects with `Error('Reset needs an unreadable load first')` and
  `clearProgress` is never called (spy on the store). In the gate, clicking `Reset` alone never calls
  `clearProgress`. Retry, Reset, Cancel and the confirm button are disabled while a load or clear is pending, so a
  double click calls `clearProgress` once (A-8).
- Verification: unit `src/storage/app-storage.test.ts::confirmReset refuses without an unreadable load and the gate clears only once on confirm`

### SPEC-14: A failed clear falls back to the in-memory store instead of looping
- Verifies: AC#5, AC#7
- Behaviour: Given an unreadable load and a wrapped store whose `clearProgress` rejects, When the confirm button is
  clicked, Then the notice `Progress won't be saved on this device` and Home are shown, `current()` is the memory
  store, and nothing escapes as an error.
- Verification: unit `src/storage/app-storage.test.ts::a failed Reset clear switches to the in-memory store and shows the notice`

### SPEC-15: E2E journey: corrupt progress, Retry, Cancel, confirmed Reset, relaunch
- Verifies: AC#1, AC#3, AC#4, AC#5, DoD#1, DoD#6
- Behaviour: In Chromium and WebKit at 375×667, with a `pageerror` collector and a request-origin recorder, the test
  opens `/limitflash/` and waits for Home. `seedUnreadableProgress(page, {deckSize: 30, timer: '5s'})` writes one
  `{ bad: true }` answer and that settings value through raw IndexedDB in the page, then the page reloads.
  Then `Your progress couldn't be loaded` with `Retry` and `Reset` shows. `Retry` shows the same message.
  `Reset` shows the confirmation, and `Cancel` returns to the message with the raw `answers` count still 1. `Reset`
  then the confirm button shows Home, after which the raw `answers` count is 0 and settings are
  `{deckSize: 30, timer: '5s'}`. A reload shows Home. `pageerror` events are `[]`, and every request is to the app's
  own origin.
- Verification: acceptance `e2e/storage-failure.spec.ts::unreadable progress offers Retry and a confirmed Reset that keeps settings, with no page error`

### SPEC-16: The new screen states pass the shared layout sweep
- Verifies: DoD#4, DoD#5, DoD#8, DoD#6
- Behaviour: `e2e/layout-sweep.spec.ts` gains these `SWEEP_STATES` entries, appended after the last existing one:
  `Progress couldn't be loaded` (seed, reload, wait for the `h1`). `Reset progress confirmation` (the same, then click
  `Reset` and wait for the confirm button). `Home, progress won't be saved` (`withoutIndexedDB(page)` before `goto`,
  wait for the notice and the `LimitFlash` heading). `Basic drill graded, progress won't be saved` (`drillCard: true`,
  the same as the existing "Basic drill graded" open after `withoutIndexedDB`). Each passes axe with zero violations,
  shows no horizontal scroll at every sweep width, has every control at least 44 × 44 CSS px, makes same-origin
  requests only, and (the drill state) fits 375 × 667. No existing line in the file changes.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Progress couldn't be loaded passes the layout sweep`

### SPEC-17: Lint, typecheck, Prettier, suites and coverage pass; no new origin
- Verifies: DoD#1, DoD#2, DoD#3, DoD#6
- Behaviour: `npm run lint`, `npm run typecheck`, `npm test` (coverage thresholds 70% overall and 90% for
  `src/core/**` met), `npm run e2e` and `npm run test:tooling` all exit 0. `git diff` adds no URL with a host other than
  `localhost`, no `fetch(`, `XMLHttpRequest` or `<link`/`<script src` to another origin, and no new dependency in
  `package.json`.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling`

### SPEC-18: README describes the two storage messages, Retry and Reset
- Verifies: DoD#7
- Behaviour: The README "Storage" section has a paragraph that quotes `Your progress couldn't be loaded` and
  `Progress won't be saved on this device`. It says when each appears (open failure vs unreadable or invalid data),
  that Retry loads again, that Reset asks for confirmation and keeps readable settings (otherwise deck size 20 and
  timer Off), that settings which can't be read while progress can are replaced by the defaults without a message,
  and that the in-memory store keeps answers only until the app closes.
- Verification: manual `README.md` "Storage" section read by the Judge against this list

### SPEC-19: Unreadable settings alone use the defaults silently and delete nothing
- Verifies: AC#1, AC#5, AC#6
- Behaviour: Given a fake-indexeddb `limitflash` v1 database holding 3 valid records, a schedule entry `basic:AKs`
  and the settings value `{ deckSize: 'twenty' }`, When the gate renders `<App />` and settles, Then Home is shown
  (`h1` `LimitFlash`, Activities nav with `Basic drill`), the texts `couldn't be loaded` and `won't be saved` are
  absent, and there is no Retry or Reset button. `storage.load()` resolves `{kind: 'loaded'}` with the 3 records in
  order and `progress.settings` `toStrictEqual({ deckSize: 20, timer: 'off' })`. The raw dump of all seven object
  stores (settings slot still `{ deckSize: 'twenty' }`) equals the dump taken before launch, and `clearProgress` was
  never called (spy). The same holds when a wrapped store's `readSlot('settings')` rejects while every other read
  resolves.
- Verification: acceptance `src/ui/StorageGate.test.tsx::unreadable settings alone show Home with default settings and delete nothing`

## 7. Edge cases
- Empty database (first launch): every read resolves empty and settings are absent, which parses to defaults →
  `loaded`. Covered by the locked smoke and storage-restart specs plus SPEC-05's post-reset load.
- Settings unreadable while progress is readable → Home with default settings, no message, nothing deleted or
  rewritten (A-3). Covered by SPEC-19 (invalid value and rejecting read).
- Settings and progress both unreadable → message; the confirmation says the settings return to defaults. SPEC-06.
- Newer-schema database (`VersionError`) and failed migration → unavailable, never Reset (D-2). Covered by SPEC-07(c).
- Duplicate actions (double-clicking confirm, StrictMode double effect) → SPEC-13 (A-8).
- Clear failure → SPEC-14.
- Interruption: the app closing mid-Reset leaves either all or none of the stores cleared (one transaction, A-6). The
  next launch loads normally or shows the message again. Covered by the single-transaction assertion in SPEC-12(b).
- Concurrency with `requestPersistenceOnce`: it reads and writes `meta` on the same shared store. `clearProgress`
  never touches `meta`, as asserted in SPEC-05.
- A huge history: N/A for this story. Loading is linear, and no scale target applies until drills write (slow-test
  rule).
- Write failure after a successful launch: N/A, see Not doing.

## 8. Security considerations
- Trust boundary: values read from IndexedDB can be edited by anyone with device access, or corrupted. Answer
  records are validated by `isAnswerRecord` (exact keys, allowed values), and settings by `parseSettings`. Values
  that fail never reach later logic (SPEC-09). Opaque slots are not interpreted in this story (A-4).
- Destructive action: Reset deletes user data only after an explicit confirmation (D-3, SPEC-13). Readable settings
  are kept, and `meta` is always kept.
- Logs: `console.error` logs the error object only, never record contents.
- Injection: all texts are React text nodes; no `dangerouslySetInnerHTML`.
- No new dependency, no network and no new origin (SPEC-17). Randomness: N/A. Authn/authz and secrets: N/A
  (single-user, on-device).

## 9. Non-functional
- Accessibility: zero axe violations on the four new states, and controls at least 44 × 44 CSS px (SPEC-16).
- Layout: no horizontal scroll at 320–1440 px. The Basic drill graded card fits 375 × 667 with the notice shown
  (SPEC-16).
- Coverage: `src/core/**` stays at or above 90% lines and overall at or above 70% (SPEC-17).
- Launch: the gate adds only the load reads before Home. No timing target is set (A-1).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`. For the message, in
  DevTools > Application > IndexedDB > `limitflash` > `answers`, add the value `{"bad": true}` from the console
  (see the e2e helper), then reload. For the notice, run in a private window that blocks storage, or in the console
  before reload: `Object.defineProperty(window, 'indexedDB', { get: () => undefined })` through a snippet run on load.
- New tests (path → SPEC ids):
  - `src/ui/StorageGate.test.tsx` → SPEC-01, 02, 03, 04, 05, 07, 19 (acceptance, happy-dom plus fake-indexeddb)
  - `src/storage/app-storage.acceptance.test.ts` → SPEC-06, 08, 09 (acceptance)
  - `src/storage/app-storage.test.ts` → SPEC-12, 13, 14 (unit)
  - `src/core/record/is-answer-record.test.ts` → SPEC-10 (unit)
  - `src/core/settings/settings.test.ts` → SPEC-11 (unit)
  - `e2e/storage-failure.spec.ts` → SPEC-15 (the one e2e journey; 375×667 Chromium and WebKit)
  - `e2e/layout-sweep.spec.ts` → SPEC-16 (four appended states)
  - Every locked test stays green unchanged, notably `src/ui/App.routing.test.tsx`, `e2e/smoke.spec.ts`,
    `e2e/storage-restart.spec.ts` (its `{deckSize: 30, timer: '5s'}` settings must load as readable) and
    `e2e/pages-base-path.spec.ts`.
- `e2e/support/storage-faults.ts`:
  - `withoutIndexedDB(page)` is `page.addInitScript(() => Object.defineProperty(globalThis, 'indexedDB',
    { configurable: true, get: () => undefined }))`. If WebKit ignores the override, make `indexedDB.open` throw
    instead; that is still "opening it fails".
  - `seedUnreadableProgress(page, settings?)` runs `page.evaluate`: open `limitflash` without a version, `add({bad:
    true})` to `answers`, optionally `put(settings, 'settings')` in `settings`, wait for `complete`, then close.
- The builder runs `npm run test:tooling` once before pushing (the sandbox copies `src/core`, `src/storage`, `src/ui`
  and `e2e/support`).
- End-to-end scenario for the Judge:
  1. All five commands in SPEC-17 are green.
  2. Run the app as in the Run command. Seed `{bad: true}`, reload: see the message. Retry: the same message.
     Reset: the confirmation names the deleted data. Cancel: back to the message. Reset, then confirm: Home. Check in
     DevTools that `answers` is empty and `settings` is kept.
  3. With `indexedDB` hidden: the notice and Home appear. Open Basic drill, pick a tier: the feedback works and the
     card fits at 375 × 667.
  4. Mutations (each must fail at least one listed test, then revert):
     - drop the `isAnswerRecord` filter (SPEC-09);
     - make `clearProgress` always clear `settings` (SPEC-05);
     - make Reset call `confirmReset` directly (SPEC-04/13);
     - classify a `ready()` rejection as unreadable (SPEC-07);
     - make the memory store's `addAnswer` a no-op (SPEC-08);
     - return `unreadable` when only the settings are unreadable (SPEC-19).
- Orchestrator-only steps (not for the builder): before the build, unlock `e2e/layout-sweep.spec.ts` with the reason
  "TASK-2.7 appends four SWEEP_STATES entries and one import; no existing line changes". Re-lock after the first green
  build.

## 11. Open questions
None. Resolved:
- Q-1 (auto-accepted, recommended): in-place confirmation, wording and `Cancel`/`Reset` buttons as in D-5; Reset
  also clears the `decks` store.
- Q-2 (auto-accepted, recommended): one-line banner above every screen, no dismiss control (D-6).
- Q-3 (auto-accepted, recommended): settings stored as `{ deckSize, timer }` (D-7). Flagged for user review:
  persisted format.

## 12. Clarifications log
See `doit/TASK-2.7/qa.md`.
- Q-1 → D-5 approved (confirmation text, `Cancel`/`Reset`, `decks` cleared).
- Q-2 → D-6 approved (session banner on every screen, no dismiss).
- Q-3 → D-7 approved (`{ deckSize, timer }`; absence = defaults; anything else unreadable).
- A-3 replaced by orchestrator decision (qa.md "Detective override of A-3"): unreadable settings with readable
  progress → defaults silently, no message, nothing deleted; new SPEC-19. Flagged for user review.
- Locked-file edit approved: append-only change to `e2e/layout-sweep.spec.ts` (one import, four `SWEEP_STATES`
  entries); the orchestrator unlocks it before the build.
- A-1, A-2, A-4..A-13 accepted as listed.
