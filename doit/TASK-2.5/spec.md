# Spec: TASK-2.5 — Keep my progress on this device across restarts

Status: READY (approved 2026-12-06)
Task: TASK-2.5 · Parent/epic: TASK-2 · Requirements: REQ-042.3, REQ-043.1, REQ-043.2, REQ-043.6 · Dream: limit-flash

## 1. Summary
This story adds the app's on-device store: a small IndexedDB module in `src/storage/` behind a `ProgressStore`
interface. It holds answer records (the TASK-1.9 shape), schedules, levels, the highest rank, lesson ticks, settings
and the unfinished deck. It also creates the object store E07 will use for deck records. On launch the app asks
`navigator.storage.persist()` once, records the answer in the store, and never asks again. It works whether the
browser grants or refuses. Unit tests use fake-indexeddb. One e2e journey writes fixture records through the
interface, restarts the browser on the same profile, reads them back and checks that no request leaves the
origin. No screen changes, and no drill writes records yet: E07-S16 (TASK-7.15) does that.

## 2. Scope
- In scope:
  - `src/storage/progress-store.ts` (new): the database schema (v1), `ProgressStore` interface,
    `openProgressStore(factory)` and `sharedProgressStore()`.
  - `src/storage/persistent-storage.ts` (new): a port of TLH's `requestPersistenceOnce` and `browserPersist`.
  - `src/main.tsx`: one import line and one call after `render`.
  - `tests/tooling/support/sandbox.ts`: add `'src/storage'` to `SANDBOX_DIRS`, because `main.tsx` now imports it.
  - `package.json` / `package-lock.json`: `fake-indexeddb` 6.2.8 devDependency, exact pin (Q-2).
  - Tests: three unit test files in `src/storage/`, one e2e journey (`e2e/storage-restart.spec.ts`) and two e2e
    support files (the browser-side harness and its bundler).
  - `README.md`: a "Storage" section.
- Not doing:
  - No migration runner, `onversionchange`/blocked-open handling or schema version 2. That is TASK-2.6. This story
    creates version 1 in a single `onupgradeneeded` (from version 0).
  - No "couldn't be loaded" / "won't be saved" messages, no in-memory fallback store and no validation of records
    read back (A-2, A-3). That is TASK-2.7.
  - No reset or delete methods. That is TASK-9.12 (and TASK-2.7's Reset).
  - No deck-record methods and no deck-record shape. The `decks` object store is created empty so E07 needs no
    schema bump (Q-1). TASK-7.15 adds `putDeck`/`readDecks`.
  - No typed shapes for settings, schedules, levels, rank, lesson ticks or the unfinished deck. They are stored as
    opaque JSON-compatible values (A-1). The stories that own them add parsers.
  - No drill writes answer records. That is TASK-7.15 (the in-app restart e2e belongs there too).
  - No IndexedDB wrapper dependency (`idb`, `dexie`, `idb-keyval`) (D-1).
  - No change to `src/ui`, `src/core`, `e2e/layout-sweep.spec.ts`, `playwright.config.ts`, `vite.config.ts`,
    `eslint.config.js`, CI workflows or any existing test other than `tests/tooling/support/sandbox.ts`
    (one array entry plus its comment).
  - No second e2e journey and no slow test. AC#1's 1,000-record round-trip runs in about a second under
    fake-indexeddb, so it stays in the normal suite.
- Scope budget: files=13, lines=760   (progress-store.ts ~140, persistent-storage.ts ~55, progress-store.acceptance.test.ts
  ~120, progress-store.test.ts ~110, persistent-storage.test.ts ~120, e2e/storage-restart.spec.ts ~95,
  e2e/support/storage-harness.ts ~55, e2e/support/storage-harness-bundle.ts ~35, README ~12, main.tsx +3,
  sandbox.ts +2, package.json +1, package-lock.json ~+15)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Settings, schedules, levels, highest rank, lesson ticks and the unfinished deck are stored as opaque `StoredValue`s (JSON-compatible). This story fixes only where each lives and its key, not its shape | yes | Their shapes belong to stories not yet built (E10 settings, E07 schedules/unfinished deck, E05 levels, E09 rank, E03 lesson ticks). Fixing shapes now would guess | Typed methods with placeholder types now (rework later) |
| A-2 | `readAnswers()` returns what is stored, cast to `AnswerRecord`, without validation | yes | Validation on read is TASK-2.7 AC#9 | Validate now (duplicates TASK-2.7) |
| A-3 | When `indexedDB` is missing or the open fails, every store method rejects. `sharedProgressStore()` itself never throws. `requestPersistenceOnce` catches the rejection, so the app renders as today | yes | The user-visible fallback is TASK-2.7. This story must only not break launch (AC#4 "the app works") | Show a message now (TASK-2.7's text and UX) |
| A-4 | A refused, rejected or throwing `persist()` is recorded as `{ granted: false }` and never asked again. If writing the record fails, the next launch asks again | yes | REQ-043.2 says "on first launch", and the task notes say to record the request so later launches skip it. Same as TLH (`limitholdem/src/storage/persistent-storage.ts:31-60`) | Re-ask on every launch until granted |
| A-5 | "Answer order" is the order of `addAnswer` calls. The `answers` store uses an auto-increment key, and `readAnswers()` returns records in key order | yes | Saves happen as cards are answered, so save order is answer order. `answeredAt` is not unique (two cards can share a millisecond) | Key by `answeredAt` plus a tiebreak |
| A-6 | Every write transaction uses `{ durability: 'strict' }` | yes | A restart right after a save must not lose it (REQ-043.1). TLH does the same (`limitholdem/src/storage/hand-store.ts:196-198`) | Default (relaxed) durability |
| A-7 | `requestPersistenceOnce` runs after the first `render` in `main.tsx` and is not awaited, so it never delays Home | yes | Rendering must not wait on storage. Called outside React, so StrictMode cannot double-call it | Call from a React effect |
| A-8 | The e2e fixtures are three answer records built in the page by `buildAnswerRecord` from fixed inputs, plus one schedule entry and the settings value | yes | AC#2 and AC#6 say "fixture records through the storage interface". Building them with the real builder keeps them valid `AnswerRecord`s | Literal JSON fixtures |
| A-9 | `close()` closes the connection. The next call on the same instance opens a new one. Tests simulate a restart with a fresh `openProgressStore(sameFactory)` after `close()` | yes | Matches "the store is closed and opened again" in AC#1, AC#3 and AC#5 | `close()` makes the instance unusable |

## 3. Current system
- Stack: Vite 8.3.8, React 19.3.1, TypeScript 6.0.3 (strict, `noUncheckedIndexedAccess`), Vitest 5.1.0 with v8
  coverage, Playwright 1.65.1 (`package.json:17-49`, `tsconfig.json:6-17`). No IndexedDB code and no `src/storage/`
  directory exist yet. No IndexedDB library is installed.
- Answer record: `AnswerRecord` (`src/core/record/answer-record.ts:38-53`) is plain JSON data with
  `schemaVersion: 1` (`:18`). `buildAnswerRecord(card)` (`:81-132`) builds and validates one. It needs
  `deckId` for non-lesson modes (`:83-89`). `answeredAt` must be a safe integer ≥ 0 (`:94`).
- Pure-module boundary (REQ-048.1) is already enforced. ESLint's `pure-modules` block (`eslint.config.js:69-82`)
  forbids `**/storage`, `**/storage/**` and `fake-indexeddb`/`idb`/`dexie` imports (`:37-44`) and the `indexedDB`
  and `navigator` globals in `src/core/**`. `tests/tooling/pure-boundary.test.ts` checks the rule. Nothing to add:
  `src/storage/` imports `src/core` (type-only), never the reverse.
- App entry: `src/main.tsx:7-17` renders `<App>` and then calls `registerServiceWorker(...)`. `main.tsx` is
  excluded from coverage (`vite.config.ts:39`).
- Unit tests: `npm test` runs `src/**/*.test.{ts,tsx}` and `tests/**` (not tooling, not `*.slow.test.*`) in
  `environment: 'node'` (`vite.config.ts:22-25,33`). Coverage covers `src/**/*.{ts,tsx}` with 70% overall and 90% in
  `src/core/**` (`vite.config.ts:36-45`), so `src/storage` counts toward the overall 70%. Node 22's
  `structuredClone` is available, which fake-indexeddb needs.
- E2E: `playwright.config.ts:44` sets `use: { baseURL: 'http://localhost:4173', serviceWorkers: 'block' }`. A spec
  other than smoke/layout-sweep runs only in `chromium-375x667` and `webkit-375x667` (`:4,13-33`). The webServer
  serves the production build at `http://localhost:4173/limitflash/` (`:47-56`). `e2e/support/offline.ts:3` exports
  `APP_URL`.
  - **Restart with service workers blocked:** `browserType.launchPersistentContext(dir, options)` does not inherit
    the config's `use`. The spec passes `serviceWorkers: 'block'` and the project's `viewport` itself, and uses
    absolute URLs (`APP_URL`). Closing that context and launching a new persistent context on the same `dir` is a
    real browser restart on the same profile: new browser process, same IndexedDB on disk. No `storageState`
    copy is needed. Prototype (spec writer, Playwright 1.65.1, macOS, outside the repo): two records were written
    with strict durability, the context was closed, and a relaunch on the same dir read both back, in both
    `chromium` and `webkit`. CI runs e2e in the Linux `mcr.microsoft.com/playwright:v1.65.1-noble` container
    (`.github/workflows/ci.yml:46-64`), where persistent contexts are supported for both browsers.
  - **Calling the storage interface from e2e:** the e2e runs against the built app, whose modules are hashed and
    not reachable. TLH builds a test-only entry with Vite's `build()` as one IIFE (`lib`, `write: false`) and injects
    it with `page.addScriptTag({ content })` at the app's origin (`limitholdem/e2e/support/table-harness-bundle.ts:146-169,
    274-288`). This story uses the same approach. The harness runs at `http://localhost:4173`, so it opens the
    same `limitflash` database as the app.
- Tooling sandbox: `tests/tooling/support/sandbox.ts:47` copies `src/ui`, `src/core`, `src/pwa`, `e2e/support` and
  `tools/pwa`, plus `src/main.tsx`. Once `main.tsx` imports `./storage/...`, sandbox typecheck and build fail unless
  `src/storage` is copied too. `e2e/support/storage-harness.ts` also imports `src/storage`. `node_modules` is
  symlinked (`:84`), so fake-indexeddb resolves in the sandbox. `tests/tooling/coverage.test.ts` bounds use only
  `src/ui` + `src/core` line counts. The fully covered `src/storage` lines (~200) are negligible against its
  `11 × APP_LINES` gap functions, so the locked bound still holds (same argument as TASK-2.4 §3).
- README: `tests/readme.test.ts` checks fixed strings only. Adding a section breaks nothing.
- Existing code to reuse:
  - `limitholdem/src/storage/persistent-storage.ts:1-60` → port whole: `PersistentStorageReader/Writer`,
    `parsePersistentStorage`, `browserPersist`, `requestPersistenceOnce`. Only the header comment changes.
  - `limitholdem/src/storage/hand-store.ts:172-187` → `requested(request)` and `completed(transaction, request)`
    promise helpers, verbatim.
  - `limitholdem/src/storage/hand-store.ts:107-170` → **not** ported (migration runner, blocked/timeout handling;
    TASK-2.6). Only the plain `factory.open(name, 1)` + `onupgradeneeded` + `onsuccess`/`onerror` core.
  - `limitholdem/src/storage/migrations.ts` → not ported (TASK-2.6).
  - `limitholdem/tests/storage/persistent-storage.test.ts` → port the `requestPersistenceOnce`/`browserPersist`/
    `parsePersistentStorage` cases, with `openProgressStore(new IDBFactory())` in place of `openHandStore`.
  - `limitholdem/e2e/support/table-harness-bundle.ts:146-169` → `buildIife` (no React plugin, no `define` except
    `process.env.NODE_ENV`).
  - `limitholdem/e2e/persistent-storage.spec.ts:16-44` → the `StorageManager.prototype.persist` stub with a call
    counter in `localStorage` (which survives the restart), reduced to the `'false'` (refuse) mode.
  - `src/core/record/answer-record.ts:81` `buildAnswerRecord` → builds every fixture record (unit and e2e).
  - `e2e/support/offline.ts:3` `APP_URL`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Raw IndexedDB API with two small promise helpers. No wrapper library | `idb` (~1 kB, a new runtime dependency and an ask item) | The module needs ~10 operations. TLH proves the raw approach with the same toolchain | no | n/a |
| D-2 | Persisted format: database `limitflash` v1 with seven object stores (§5 "Schema") | One key-value store for everything except answers; leave `decks` until E07 | Separate stores per kind keep each record simple and let later stories add typed parsers per store; creating `decks` now avoids a v2 migration in E07 | yes | Q-1 (auto-accepted, recommended) |
| D-3 | Unit tests use `fake-indexeddb` 6.2.8 (exact pin) as a devDependency | A hand-written IDB fake; storage tests only in Playwright | A faithful IDB implementation for fast unit tests; same version TLH uses; dev only, never bundled | yes | Q-2 (auto-accepted, recommended) |
| D-4 | One generic interface: `addAnswer`/`readAnswers` for answers, `putEntry`/`readEntries` for keyed stores (schedules, lesson ticks), `writeSlot`/`readSlot` for single values (settings, levels, highest rank, unfinished deck), and the persist-record pair | Named typed methods per kind (`writeSettings`, `readLevels`, …) | Fewer methods to build and to mirror in TASK-2.7's in-memory store. Typed wrappers can be added by the owning stories without a format change | no | n/a |
| D-5 | AC#2, AC#6 and the e2e part of AC#4 share one journey, `e2e/storage-restart.spec.ts`. It uses a persistent context on a temp profile, closes it and relaunches it, and calls the interface through an injected harness bundle | `context.storageState({ indexedDB: true })` into a new context (a copy, not a restart); a test hook in the production bundle (`window.__…` shipped to users) | A same-profile relaunch is the closest to "close the app and launch again". A harness keeps test hooks out of the shipped app. Lean CI: one journey | no | n/a |
| D-6 | Unit tests that state the ACs go in `src/storage/progress-store.acceptance.test.ts` and `src/storage/persistent-storage.test.ts` (both locked). Detail tests go in `src/storage/progress-store.test.ts` | Everything in one file | Locked files state behaviour, so the builder can refactor internals and their unit tests | no | n/a |

## 5. Design

### Files to create / modify
- `src/storage/progress-store.ts` — new. Schema constants, `StoredValue`, `ProgressStore`, `openProgressStore`,
  `sharedProgressStore`.
- `src/storage/persistent-storage.ts` — new. Port of TLH (§3).
- `src/storage/progress-store.acceptance.test.ts` — new, acceptance (SPEC-01, SPEC-02, SPEC-03).
- `src/storage/progress-store.test.ts` — new, unit (SPEC-07, SPEC-08, SPEC-09).
- `src/storage/persistent-storage.test.ts` — new, acceptance (SPEC-05, SPEC-06).
- `src/main.tsx` — `import { sharedProgressStore } from './storage/progress-store';`,
  `import { browserPersist, requestPersistenceOnce } from './storage/persistent-storage';` and, after `render`,
  `void requestPersistenceOnce(sharedProgressStore(), browserPersist(navigator));`.
- `e2e/storage-restart.spec.ts` — new, acceptance (SPEC-04).
- `e2e/support/storage-harness.ts` — new. Browser-side harness entry (sets `window.__limitflashStorage`).
- `e2e/support/storage-harness-bundle.ts` — new. `buildStorageHarness(): Promise<string>` (Vite IIFE build).
- `tests/tooling/support/sandbox.ts` — `SANDBOX_DIRS` gains `'src/storage'`. The comment above it mentions storage.
- `package.json`, `package-lock.json` — `"fake-indexeddb": "6.2.8"` in `devDependencies` (Q-2), via
  `npm install --save-dev --save-exact fake-indexeddb@6.2.8`.
- `README.md` — new `## Storage` section after `## Pure modules` (SPEC-11).

### Components, interfaces and data
`src/storage/progress-store.ts`:
```ts
import type { AnswerRecord } from '../core/record/answer-record';

export const DB_NAME = 'limitflash';
export const DB_VERSION = 1;
export const ANSWERS_STORE = 'answers';        // autoIncrement, out-of-line keys; value AnswerRecord
export const DECKS_STORE = 'decks';            // keyPath 'id'; REQ-057 deck records (E07); created empty here
export const SCHEDULES_STORE = 'schedules';    // out-of-line string keys; value StoredValue
export const LESSON_TICKS_STORE = 'lessonTicks'; // out-of-line key = lesson id; value StoredValue
export const PROGRESS_STORE = 'progress';      // out-of-line keys 'levels' | 'highestRank' | 'unfinishedDeck'
export const SETTINGS_STORE = 'settings';      // out-of-line key 'settings'
export const META_STORE = 'meta';              // out-of-line key PERSISTENT_STORAGE_KEY
export const SETTINGS_KEY = 'settings';
export const PERSISTENT_STORAGE_KEY = 'persistentStorage'; // value { granted: boolean }

export type StoredValue =
  | null | boolean | number | string
  | readonly StoredValue[]
  | { readonly [key: string]: StoredValue };
export type KeyedStore = typeof SCHEDULES_STORE | typeof LESSON_TICKS_STORE;
export type ProgressSlot = 'settings' | 'levels' | 'highestRank' | 'unfinishedDeck';

export interface ProgressStore extends PersistentStorageReader, PersistentStorageWriter {
  /** Appends one record; resolves once its transaction has committed. */
  addAnswer(record: AnswerRecord): Promise<void>;
  /** Every stored answer record, in the order they were added. */
  readAnswers(): Promise<AnswerRecord[]>;
  /** Puts `value` under `key` in `store` (replacing any value there). */
  putEntry(store: KeyedStore, key: string, value: StoredValue): Promise<void>;
  /** Every entry of `store`, keys in ascending order. */
  readEntries(store: KeyedStore): Promise<Map<string, StoredValue>>;
  /** Replaces the single value in `slot`. */
  writeSlot(slot: ProgressSlot, value: StoredValue): Promise<void>;
  /** The value in `slot`, or undefined if none was written. */
  readSlot(slot: ProgressSlot): Promise<StoredValue | undefined>;
  /** Closes the connection; the next call opens a new one (A-9). */
  close(): void;
}

export function openProgressStore(factory: IDBFactory | undefined, name?: string): ProgressStore;
export function sharedProgressStore(): ProgressStore; // one instance per page, over globalThis.indexedDB
```
- `PersistentStorageReader/Writer` are imported from `./persistent-storage`, so `ProgressStore` can be passed
  straight to `requestPersistenceOnce`.
- `openProgressStore` opens lazily. The first method call runs `factory.open(name, DB_VERSION)` and caches the
  promise. If that promise rejects, the cache is cleared, so a later call tries again.
- Slot → store mapping: `'settings'` → `SETTINGS_STORE` under key `SETTINGS_KEY`. `'levels'`, `'highestRank'` and
  `'unfinishedDeck'` → `PROGRESS_STORE` under the slot name as key. Settings have their own store so a progress
  reset (TASK-9.12) can clear whole stores and keep settings (REQ-032.3).
- `readPersistentStorage()` = `parsePersistentStorage(meta.get(PERSISTENT_STORAGE_KEY))`.
  `writePersistentStorage(granted)` puts `{ granted }` there.

`src/storage/persistent-storage.ts` (port, signatures unchanged):
```ts
export interface PersistentStorageReader { readPersistentStorage(): Promise<boolean | null>; }
export interface PersistentStorageWriter { writePersistentStorage(granted: boolean): Promise<void>; }
export function parsePersistentStorage(value: unknown): boolean | null;
export function browserPersist(nav: Pick<Navigator, 'storage'>): (() => Promise<unknown>) | undefined;
export function requestPersistenceOnce(
  store: PersistentStorageReader & PersistentStorageWriter,
  persist: (() => Promise<unknown>) | undefined,
): Promise<boolean | null>; // never rejects
```

`e2e/support/storage-harness.ts` (browser IIFE, not shipped) sets
`window.__limitflashStorage: StorageHarness` over its own `openProgressStore(indexedDB)`:
```ts
interface Saved { answers: AnswerRecord[]; schedules: Record<string, StoredValue>; settings: StoredValue | undefined; persistent: boolean | null }
interface StorageHarness {
  /** Builds 3 records with buildAnswerRecord (fixed inputs, deckId 'e2e-deck'), adds them in order, puts
   *  schedule 'basic:AKs' = { due: 1765000000000, step: 2 } and writes slot 'settings' =
   *  { deckSize: 30, timer: '5s' }; resolves to read() afterwards. */
  saveFixtures(): Promise<Saved>;
  /** readAnswers, readEntries('schedules') as an object, readSlot('settings') and readPersistentStorage. */
  read(): Promise<Saved>;
}
```
`e2e/support/storage-harness-bundle.ts`: `buildStorageHarness()` returns the IIFE source from Vite `build()` with
`configFile: false`, `logLevel: 'silent'`, `define: { 'process.env.NODE_ENV': '"production"' }`, and
`build: { write: false, minify: false, lib: { entry, formats: ['iife'], name: 'limitflashStorageHarness' } }`.

### Rules and algorithms
- Schema, version 1. `onupgradeneeded` with `oldVersion === 0` creates exactly:
  `answers` `{ autoIncrement: true }`, `decks` `{ keyPath: 'id' }`, `schedules`, `lessonTicks`, `progress`,
  `settings`, `meta` (the last five with no options). It writes no data.
- `addAnswer` is one `readwrite` transaction with `{ durability: 'strict' }` and `answers.add(record)`. It resolves
  on `complete` and rejects on `error`/`abort` with the request's or the transaction's error (`completed()`).
  `putEntry`, `writeSlot` and `writePersistentStorage` use `put` in the same way.
- `readAnswers` is `answers.getAll()` in a `readonly` transaction, which returns key order. Example: add A, B, C →
  `[A, B, C]`. Close and reopen, add D → `[A, B, C, D]`.
- `readEntries` uses `getAllKeys()` and `getAll()` in one `readonly` transaction and zips them into a `Map` in key
  order.
- `requestPersistenceOnce(store, persist)`:
  - It reads the record. If a valid record exists → return it, with no `persist` call.
  - Otherwise → call `persist` at most once (a rejection or a throw counts as `false`; `undefined` → not called,
    `false`) → write `{ granted }` → return `granted`.
  - A read or write failure logs `console.error` and returns `null`. It never rejects.
  - Example: on the first launch the browser refuses → `persist` is called once, the store holds
    `{ granted: false }` and the call returns `false`. The second launch returns `false` with 0 calls.

### Error handling and configuration
- `openProgressStore(undefined)`: every method rejects with `Error('IndexedDB is unavailable')`. `close()` is a
  no-op.
- `sharedProgressStore()` reads `globalThis.indexedDB` (which may be `undefined`) when it is first called, never
  throws, and returns the same instance on every call.
- An open `error` rejects with `request.error`. A rejected open is not cached (retry on next call).
- No user-visible text, no settings, no environment variables.

## 6. Behaviour specification

### SPEC-01: 1,000 answer records round-trip in answer order
- Verifies: AC#1, DoD#1
- Behaviour: Given `factory = new IDBFactory()` (fake-indexeddb) and 1,000 distinct records from
  `buildAnswerRecord`:
  - The inputs cycle through all 169 `HAND_CLASSES` with valid cards.
  - Modes alternate `'basic'` (spot null, a `Tier` answer) and `'lesson'` (`lessonId 'lesson-1'`, `deckId` null).
  - `answeredAt = 1_765_000_000_000 + i`, `answerMs = 500 + i`, `deckId = 'deck-' + Math.floor(i / 20)` for basic.
  - Every 50th record has `answer: null` (timed out).
  When the records are added one by one with `addAnswer` through `openProgressStore(factory)`, the store is
  closed, and `openProgressStore(factory).readAnswers()` runs, Then the result `toStrictEqual`s the 1,000 records
  in the order added (length 1000, `result[i].answeredAt === 1_765_000_000_000 + i`).
- Verification: acceptance `src/storage/progress-store.acceptance.test.ts::1,000 answer records read back identical and in answer order after the store is closed and opened again`

### SPEC-02: Every other kind of progress round-trips
- Verifies: AC#3, DoD#1
- Behaviour: Given a fresh fake factory and a store, When these are saved, the store is closed and a new
  `openProgressStore(factory)` reads them, Then each reads back `toStrictEqual` to what was saved:
  - `writeSlot('settings', { deckSize: 30, timer: '5s' })`
  - `putEntry('lessonTicks', 'lesson-1', { tickedAt: 1765000000000 })`
  - `putEntry('schedules', 'advanced:UTG:unopened:AKo', { due: 1765000100000, step: 3, lapses: 1 })`
  - `writeSlot('levels', [1, 2, 3])`
  - `writeSlot('highestRank', 'Regular')`
  - `writeSlot('unfinishedDeck', { deckId: 'deck-7', cards: ['AKs', '72o'], position: 1, retry: [] })`
  `readEntries` returns a `Map` with exactly that one key.
- Verification: acceptance `src/storage/progress-store.acceptance.test.ts::settings, a lesson tick, a schedule, levels, the highest rank and an unfinished deck read back unchanged after reopening`

### SPEC-03: Records are kept across launches and new ones are only appended
- Verifies: AC#5, DoD#1
- Behaviour: Given 10 fixture records added through a store on a fake factory, When 3 launches are simulated
  (each opens a new `openProgressStore(factory)`, runs
  `requestPersistenceOnce(store, async () => true)` and `readAnswers()`, then `close()`), and then 5 more records
  are added through a new store, Then `readAnswers()` has length 15. Its first 10 entries `toStrictEqual` the
  original 10 in order and its last 5 the new ones in order. Every launch's `readAnswers()` returned exactly the
  first 10.
- Verification: acceptance `src/storage/progress-store.acceptance.test.ts::10 records survive 3 launches and 5 more are added without removing or changing any`

### SPEC-04: E2E: saved progress survives a browser restart and stays on the origin
- Verifies: AC#2, AC#4, AC#6, DoD#1, DoD#6
- Behaviour: Given a temp profile dir:
  - `browserType.launchPersistentContext(dir, { viewport: <project viewport>, serviceWorkers: 'block' })`.
  - `context.addInitScript` with a `StorageManager.prototype.persist` stub that adds 1 to
    `localStorage['lfPersistCalls']` and resolves `false` (refused).
  - `context.on('request')` records every request's URL and `postDataBuffer()` in both launches.
  When:
  1. It opens `APP_URL` and sees the `h1` "LimitFlash".
  2. It polls until `lfPersistCalls` is `'1'`.
  3. It injects `buildStorageHarness()` with `addScriptTag({ content })` and calls `saveFixtures()`.
  4. It closes the context, launches a new persistent context on the same `dir` (same options and init
     script), opens `APP_URL`, sees "LimitFlash", injects the harness again and calls `read()`.
  Then:
  - The second `read()` `toStrictEqual`s the first `saveFixtures()` result: 3 answer records in the same order,
    schedule `basic:AKs`, settings `{ deckSize: 30, timer: '5s' }` and `persistent: false`.
  - `lfPersistCalls` is still `'1'` after the relaunch (refused, not asked again; AC#4).
  - The "Basic drill" link still opens a card after the refusal (the app works).
  - Of the recorded requests: at least one exists, every URL's origin is `http://localhost:4173`, and every
    `postDataBuffer()` is `null` (no request carries a body, so none carries stored progress).
  The test runs in `chromium-375x667` and `webkit-375x667` and removes `dir` in `finally`.
- Verification: acceptance `e2e/storage-restart.spec.ts::progress saved through the storage interface survives a browser restart and no request leaves the origin`

### SPEC-05: Persistent storage is requested exactly once, on first launch
- Verifies: AC#4, DoD#1
- Behaviour: Given a fake factory and `persist = vi.fn(async () => true)`:
  - When `requestPersistenceOnce(openProgressStore(factory), persist)` runs on launch 1, Then it resolves `true`,
    `persist` has 1 call and `readPersistentStorage()` is `true`.
  - When the store is closed and launches 2 and 3 each run `requestPersistenceOnce` with a new store, Then each
    resolves `true` and `persist` still has 1 call.
  - The same with `async () => false` → `false` on every launch, 1 call in total, and the record is
    `{ granted: false }`.
- Verification: acceptance `src/storage/persistent-storage.test.ts::calls persist exactly once on the first launch and never on later launches, granted or refused`

### SPEC-06: The app keeps working whatever persist does
- Verifies: AC#4
- Behaviour: Given a fresh fake factory, When `persist` rejects, throws synchronously, resolves a non-boolean
  (`'yes'`), or is `undefined`, Then `requestPersistenceOnce` resolves `false` without rejecting and the record is
  `{ granted: false }`. With a store whose read rejects it resolves `null` and `persist` is not called. With a
  store whose write rejects it resolves `null`.

  `browserPersist({ storage: undefined })` and `browserPersist({ storage: {} })` are `undefined`. With
  `{ storage: { persist } }` it returns a function that calls `persist` with `this` set to the storage object.

  `parsePersistentStorage` returns `true`/`false` for `{ granted: true/false }` and `null` for `undefined`, `null`,
  `[]`, `'x'` and `{ granted: 'yes' }`.
- Verification: acceptance `src/storage/persistent-storage.test.ts::a refused, rejected, throwing or missing persist resolves false and never rejects`

### SPEC-07: A new database has the version 1 schema
- Verifies: AC#1, AC#3
- Behaviour: Given a fresh fake factory, When any store method is called once, Then opening `DB_NAME` directly
  shows `version === 1` and `objectStoreNames` sorted is exactly
  `['answers', 'decks', 'lessonTicks', 'meta', 'progress', 'schedules', 'settings']`. `answers` has
  `autoIncrement === true` and `keyPath === null`, `decks` has `keyPath === 'id'`, and every store is empty
  except `meta` (which holds nothing until a persist record is written). Pins Q-1.
- Verification: unit `src/storage/progress-store.test.ts::creates the limitflash database at version 1 with the seven stores`

### SPEC-08: Unavailable or failing IndexedDB rejects without throwing
- Verifies: AC#4
- Behaviour: Given IndexedDB is missing or failing, When store calls are made, Then they reject and never throw.
  - Given `openProgressStore(undefined)`, When each method is called, Then it rejects with
    `Error('IndexedDB is unavailable')`, and `close()` does not throw.
  - Given a factory whose `open` request fires `error`, When `readAnswers()` is called twice, Then both calls
    reject and `open` was called twice (a failed open is not cached).
  - `sharedProgressStore()` returns the same object on two calls and does not throw when `globalThis.indexedDB` is
    undefined (the default in Vitest's node environment).
  - `requestPersistenceOnce(openProgressStore(undefined), persist)` resolves `null` and `persist` is not called.
- Verification: unit `src/storage/progress-store.test.ts::rejects every call when IndexedDB is unavailable and retries a failed open`

### SPEC-09: Overwrites, empty reads and reopen on the same instance
- Verifies: AC#3
- Behaviour: Given a fresh store:
  - `readAnswers()` is `[]`, `readEntries('schedules')` is an empty `Map`, `readSlot('levels')` is `undefined` and
    `readPersistentStorage()` is `null`.
  - After `writeSlot('highestRank', 'Apprentice')` then `writeSlot('highestRank', 'Solid')`, it reads `'Solid'`.
  - After `putEntry('lessonTicks', 'lesson-2', 1)` then `putEntry('lessonTicks', 'lesson-2', 2)`, the map has one
    key with value `2`.
  - `writeSlot('settings', …)` lands in the `settings` store under key `'settings'`, and `writeSlot('levels', …)`
    in `progress` under `'levels'` (checked by opening the database directly).
  - After `close()`, the same instance's `readSlot('highestRank')` still returns `'Solid'` (A-9).
- Verification: unit `src/storage/progress-store.test.ts::slots and entries overwrite in place, read empty when unset, and survive close on the same instance`

### SPEC-10: Gates, coverage, boundary and no UI change
- Verifies: DoD#2, DoD#3, DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the change:
  - `npm run lint` and `npm run typecheck` exit 0 with zero warnings.
  - `npm test` exits 0 with coverage thresholds met. `src/storage/*.ts` (non-test) has ≥ 95% line coverage in its
    text report.
  - `npm run test:tooling` exits 0.
  - `npm run e2e` exits 0.
  - `grep -rnE "from '[^']*storage|indexedDB" src/core` prints nothing (REQ-048.1).
  - `git diff --stat 7ec860b -- src/ui e2e/layout-sweep.spec.ts e2e/support/layout.ts e2e/support/axe.ts
    playwright.config.ts .github` prints nothing. No screen, state or control changed, and no origin was added
    (SPEC-04 checks requests). The axe scan, layout sweep and 44 px checks need no new entry and still pass
    inside `npm run e2e`.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run test:tooling && npm run e2e && git diff --stat 7ec860b -- src/ui e2e/layout-sweep.spec.ts e2e/support/layout.ts e2e/support/axe.ts playwright.config.ts .github`

### SPEC-11: README documents on-device storage
- Verifies: DoD#7
- Behaviour: Given `README.md`, Then a `## Storage` section after `## Pure modules` says:
  - progress is stored only on this device, in the IndexedDB database `limitflash`, and is never sent anywhere;
  - on first launch the app asks the browser once to keep its storage (`navigator.storage.persist`), and works
    whether or not the browser agrees;
  - the code lives in `src/storage/` behind the `ProgressStore` interface, which `src/core/` never imports;
  - unit tests use fake-indexeddb, and `e2e/storage-restart.spec.ts` restarts the browser on the same profile.
  `tests/readme.test.ts` still passes.
- Verification: command `grep -n "## Storage" README.md && grep -n "navigator.storage.persist" README.md && grep -n "fake-indexeddb" README.md && npx vitest run tests/readme.test.ts`

## 7. Edge cases
- Empty store: SPEC-09 (empty reads), SPEC-07 (fresh schema).
- Boundary / max: 1,000 records (SPEC-01). There is no per-record size limit in this story. Browser quota
  exhaustion surfaces as a rejected write, and handling it is TASK-2.7.
- Duplicates: two answers with the same `answeredAt` are both kept, because the key is auto-increment (A-5;
  SPEC-01 uses distinct values, and the auto-increment key makes duplicates impossible to collide). Overwriting an
  entry or slot replaces it (SPEC-09).
- Invalid input: `addAnswer` takes a typed `AnswerRecord` from `buildAnswerRecord`, which already validates
  (TASK-1.9). Values that cannot be structured-cloned are excluded by the `StoredValue` type. N/A at runtime.
- Concurrency: the app's connection and the e2e harness's connection are open at the same time at version 1, with
  no versionchange (SPEC-04 exercises this). Two tabs on first launch may both call `persist`, which is harmless.
  Version upgrades with open tabs are TASK-2.6.
- Interruption: a restart right after a save (SPEC-04, strict durability A-6). Killing the process mid-write is
  E07's slow test territory. N/A here.
- Dependency failure: `indexedDB` missing, open error, read/write errors, `persist` missing/rejecting/throwing
  (SPEC-06, SPEC-08).
- Permissions: a refused persist (SPEC-04, SPEC-05, SPEC-06).

## 8. Security considerations
- Trust boundaries: data read back from IndexedDB is untrusted (it could be edited in DevTools or written by an
  older build). This story only returns it. Validation before use is TASK-2.7 AC#9 (A-2).
  `parsePersistentStorage` already rejects any malformed persist record (SPEC-06).
- Privacy (REQ-043.6, REQ-049.1): no network code is added. SPEC-04 asserts same-origin, body-less requests across
  save and restart.
- The e2e harness is test-only. It is built at test time and never in `dist/` or the precache list. No
  `window.__…` hook ships.
- Secrets, authn/authz, injection: N/A (no server, no queries built from strings; IndexedDB keys are fixed
  constants or caller strings used as keys only).
- Sensitive data in logs: `console.error` in `requestPersistenceOnce` logs only the storage error object, never
  stored values.
- New dependencies: `fake-indexeddb` (dev only, never bundled; approved by Q-2). No runtime dependency.
- Randomness: none.

## 9. Non-functional
- No timing bound is in scope. The 1,000-record round-trip should take about a second under fake-indexeddb. If
  `npm test` shows it over 5 s (Vitest's default timeout), the builder adds records in one transaction through a
  test-only path instead of raising the timeout. Speed checks are not added (slow-test rule).
- Launch: `requestPersistenceOnce` is fire-and-forget after render (A-7), so Home's render time is unchanged.
- Coverage: `src/storage/` ≥ 95% lines (SPEC-10), keeping overall ≥ 70%.

## 10. Test plan
- Test command: `npm test && npm run test:tooling && npm run e2e`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, then DevTools >
  Application > IndexedDB > `limitflash` > `meta` shows `persistentStorage: { granted: … }` after the first launch
- New tests (path → SPEC ids):
  - `src/storage/progress-store.acceptance.test.ts` → SPEC-01, SPEC-02, SPEC-03
  - `src/storage/persistent-storage.test.ts` → SPEC-05, SPEC-06
  - `src/storage/progress-store.test.ts` → SPEC-07, SPEC-08, SPEC-09
  - `e2e/storage-restart.spec.ts` → SPEC-04
- Mutants the builder should run once against the locked tests (not committed): `readAnswers` reversing the
  order, `close()` deleting the database, `requestPersistenceOnce` skipping the write, and `addAnswer` using `put`
  with key 1. Each must fail at least one acceptance test.
- Judge's end-to-end scenario: run `npx playwright test e2e/storage-restart.spec.ts` (both projects pass). Then
  run `npm run build && npm run preview`, open the app in Chrome, check IndexedDB `limitflash` holds the seven
  stores and `meta/persistentStorage`, quit and relaunch Chrome, reopen the app and check nothing was re-created
  (the same record, and no second persist call).

## 11. Open questions
None. Resolved:
- Q-1 (auto-accepted, recommended): database `limitflash` version 1 with seven object stores: `answers`
  (auto-increment key, AnswerRecord values), `decks` (keyPath `id`, empty until E07), `schedules` (string key),
  `lessonTicks` (lesson-id key), `progress` (keys `levels`, `highestRank`, `unfinishedDeck`), `settings` (key
  `settings`), `meta` (key `persistentStorage` → `{ granted }`). Flagged for user review: permanent persisted format.
- Q-2 (auto-accepted, recommended): add `fake-indexeddb` 6.2.8 as an exact-pinned devDependency for unit tests.

## 12. Clarifications log
See `doit/TASK-2.5/qa.md`.
- Q-1 → D-2 approved (format as listed in §5 "Schema").
- Q-2 → D-3 approved (`fake-indexeddb` 6.2.8, exact pin, dev only).
- A-1..A-9 accepted as listed.
