# Spec: TASK-2.6 — Keep my progress when the app's data format changes

Status: READY (approved 2026-12-06)
Task: TASK-2.6 · Parent/epic: TASK-2 · Requirements: REQ-043.3 · Dream: limit-flash

## 1. Summary
This story turns the hard-coded version 1 upgrade in `src/storage/progress-store.ts` into a small migration
runner. The schema becomes an ordered list of one-version steps. When the app opens a store from an older schema,
every due step runs in order inside the single IndexedDB versionchange transaction, so a step that fails rolls
back every change and the version. The production schema stays at version 1, and nothing in the persisted format
changes. Versions 2 and 3 exist only as test fixtures that prove the 1→2 migration, the two-step 1→3 migration and
rollback (task Notes). Old connections now close when a newer app upgrades the database, so a second tab cannot
block the upgrade.

## 2. Scope
- In scope:
  - `src/storage/migrations.ts` (new). The generic runner: the `MigrationContext`, `MigrationStep` and `Schema`
    types, `checkSchema` and `runMigrations`. It holds no store names and imports nothing from
    `progress-store.ts`.
  - `src/storage/progress-store.ts`:
    - `APP_SCHEMA` (version 1, one step `from: 0` that creates exactly today's seven stores), and
      `DB_VERSION = APP_SCHEMA.version` (still 1).
    - `openDatabase` runs `runMigrations` and handles failure (§5).
    - `openProgressStore(factory, name = DB_NAME, schema = APP_SCHEMA)` gains an optional third parameter
      (Q-1).
    - Connections close on `versionchange` (A-4).
  - Tests: one Vitest acceptance file (SPEC-01..04) and one Vitest unit file (SPEC-05..08). Both use
    fake-indexeddb.
  - README "Storage" section: a short paragraph on schema versions and how to add a step (SPEC-12).
- Not doing:
  - Raising the production database version, or any new store, index, record or field. The persisted format is
    exactly TASK-2.5's (Q-1 in `doit/TASK-2.5/qa.md`).
  - What the user sees when a store is unreadable, a migration fails or the store comes from a newer schema
    (`VersionError`). That is TASK-2.7. Here every store call rejects, as any failed open does today
    (`progress-store.ts:100-110`).
  - A migration error class with step numbers (TLH `MigrationError`), `failMigration`/`migrationFailure` WeakMap,
    `rewriteRecords`, `schemaVersions()`, or a `ready()` method. No AC needs them.
  - A timeout or error for an open that stays blocked by a connection that does not close (TLH
    `UpgradeBlockedError`, `OPEN_TIMEOUT_MS`). See A-5.
  - Downgrades (opening a newer database with an older app).
  - Any e2e test, screen, CI or tooling change. Lean CI: unit tests with fake-indexeddb cover every AC, and §8
    explains why the abort mechanism holds in real browsers.
  - Validation of stored values on read (TASK-2.7 AC#9).
- Scope budget: files=5, lines=560

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | Steps chain through a `done` callback, not Promises. Step k+1 starts only from step k's first `done()` call, which happens synchronously or inside a request callback of the versionchange transaction. Further `done()` calls are ignored. | yes | IndexedDB commits a transaction automatically once no request is pending at the end of a task, so a Promise continuation can run after the commit. Request callbacks always run inside the transaction. Same as TLH `migrations.ts:99-129`. | Promise-returning steps |
| A-2 | The schema version of the store is the IndexedDB database version (`db.version`). No separate version record is persisted. Answer records keep their own `schemaVersion: 1` (`src/core/record/answer-record.ts:39`), which is the record shape and is independent of the store's version. | yes | AC#1 requires the store to carry its version, and `db.version` does that without changing the persisted format. TLH D-1 made the same choice. | A version record in `meta` |
| A-3 | When an upgrade fails, the open rejects with the error a step threw synchronously, if there was one. Otherwise it rejects with the open request's error (`AbortError`, or the failed request's error). Every store call rejects with that error. A later call opens again, as a failed open already does (`progress-store.ts:105-107`). | yes | AC#4 is about data and version, not the error. TASK-2.7 owns the message. The cause is kept for logging. | A `MigrationError` class naming the step (TLH) |
| A-4 | Every connection the store opens closes itself on `versionchange`, and the store forgets it, so the next call opens again. An old app version in another tab then sees `VersionError` (rejects) instead of blocking the new version's upgrade. | yes | The TASK-2.5 story doc left `onversionchange` to this story. Without the handler, an app with schema N+1 waits until every tab of the old app closes. | Leave connections open (the upgrade blocks) |
| A-5 | An open blocked by a connection that ignores `versionchange` just waits. The upgrade runs when that connection closes. There is no timeout and no `onblocked` error. | yes | Only builds before this story lack A-4's handler, and every build so far uses version 1, so no blocking upgrade can meet one. TLH's timeout machinery (`hand-store.ts:94-150`) is about 60 lines with no AC behind it. | TLH `UpgradeBlockedError` and timeout |
| A-6 | In the tests, "the app with schema version N" is `openProgressStore(factory, DB_NAME, schemaN)`. `schemaN` is a test-only `Schema` whose step 0 is `APP_SCHEMA.steps[0]` and whose later steps are fixtures. "Opens the store" means the first store call. | yes | The task Notes allow a test-only version 2. The production bundle carries no fixture versions. | A separate Vite test build |
| A-7 | `checkSchema` throws `RangeError('Invalid schema: steps')` unless `version` is a whole number >= 1 and the steps' `from` values are exactly 0, 1, …, version−1 in that order. `openProgressStore` calls it synchronously. | yes | A gap or a reordering would break AC#3's "each step in order". Catching it at construction keeps the runner simple (TLH A-5). | Sort the steps silently |
| A-8 | If the versionchange transaction commits before the last due step has called `done()`, the open rejects with `Error('Migration did not finish: step <from>→<from+1>')` and closes the connection. This happens when a step forgets `done()` and makes no request. | yes | Without the check, a step that forgot `done()` would leave the version bumped and later steps never run, and nothing would report it (TLH 13.6 A-4). | Trust steps |

## 3. Current system
- `src/storage/progress-store.ts`:
  - `:10-20` hold `DB_NAME='limitflash'`, `DB_VERSION=1` and the seven store names and keys.
  - `openDatabase` (`:66-87`) opens at `DB_VERSION`. Its `onupgradeneeded` returns early unless
    `event.oldVersion === 0`, then creates the seven stores. There is no `onversionchange` and no `onblocked`
    handler.
  - `openProgressStore(factory, name)` (`:94-154`) opens lazily on the first call. A failed open is not cached
    (`:105-107`). `close()` (`:145-152`) closes the connection and clears `opening`, so the next call reopens
    (TASK-2.5 A-9).
  - `sharedProgressStore()` (`:159-162`) is the app's instance.
- Tests: `npm test` runs `vitest run --coverage` (`package.json`), environment `node`. The include list is
  `src/**/*.test.{ts,tsx}` and `tests/**/*.test.{ts,tsx}`, excluding `*.slow.test.*` (`vite.config.ts:20-26`).
  Coverage thresholds are 70% of lines overall and 90% for `src/core/**` (`vite.config.ts:35-38`). Storage tests
  use `fake-indexeddb` 6.2.8 `IDBFactory`, one fresh factory per test (`src/storage/progress-store.test.ts:1,41`).
- Locked tests from TASK-2.5 (`doit/TASK-2.5/state.json`): `src/storage/progress-store.acceptance.test.ts`,
  `src/storage/persistent-storage.test.ts` and `e2e/storage-restart.spec.ts`. None pins anything this story
  changes: the database stays at version 1 with the same seven stores, and `openProgressStore(factory)` keeps
  its behaviour. No edits or unlocks are needed. The unlocked `src/storage/progress-store.test.ts:41-68` pins
  version 1 and the seven stores, and it stays green.
- fake-indexeddb behaviour this design relies on (`node_modules/fake-indexeddb/build/esm/`):
  - The versionchange transaction is `request.transaction` during `upgradeneeded`.
  - Aborting it rolls back the version (`FDBFactory.js:177-180`) and every store and record change. The open
    request then fails with `AbortError`.
  - An exception thrown from an `upgradeneeded` handler aborts the upgrade (`FDBFactory.js:191-205`). One thrown
    from a request's success handler aborts the transaction (`FDBTransaction.js:221-227`).
  - Opening at a lower version than the stored one fails with `VersionError` (`FDBFactory.js:282-284`).
  - `versionchange` events fire on other open connections before an upgrade (`FDBFactory.js:122`).
- Existing code to reuse:
  - `/Users/gregwhite/Documents/claudeworkspaces/limitholdem/src/storage/migrations.ts:16-49` → the
    `MigrationContext`/`MigrationStep`/`Schema` types and `checkSchema`, ported as they are.
  - TLH `migrations.ts:99-129` → `runMigrations` (step chaining, ignoring a second `done()`, and a
    "not yet done" reader for A-8). Its `failMigration` (`:81-92`) shrinks to one local `fail(error)` that keeps
    the first error and calls `transaction.abort()`, ignoring an `InvalidStateError` from an already-finished
    transaction. No WeakMap.
  - TLH `hand-store.ts:122-170` (`opened()`) → only the `onupgradeneeded` / `onsuccess` / `onerror` logic for
    running steps, the unfinished check and the failure cause. Leave out the blocked, timeout and settle
    handling (A-5).
  - `src/storage/progress-store.acceptance.test.ts:15-41` (`cardsOf`, `fixture`) → the 1,000-record fixture.
    Copy it into the new acceptance file. Do not import it: that file is a locked test module, and importing it
    would register its tests a second time.
  - `src/storage/progress-store.test.ts:17-37` (`withDb`, `request`) → the raw-read helpers, copied into the new
    test files as needed.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The production schema stays at version 1. `APP_SCHEMA` has one step, `from: 0`, which creates the seven stores exactly as `progress-store.ts:72-82` does today. | Ship a real v2 step | No AC needs a production format change. The task Notes say v2 may be a test-only fixture. Raising the version is a one-way change to user data. | yes (persisted format: unchanged) | n/a (no change) |
| D-2 | `openProgressStore` gains an optional third parameter, `schema: Schema = APP_SCHEMA`. `progress-store.ts` exports `APP_SCHEMA`. `migrations.ts` exports `Schema`, `MigrationStep`, `MigrationContext`, `checkSchema` and `runMigrations`. Existing callers do not change. | Export `openDatabase` for tests only; a separate test build | One open path serves the app and the fixtures (A-6). The change is additive. | yes (public storage interface) | Q-1 (auto-accepted, recommended) |
| D-3 | Every due step runs inside the one versionchange transaction (A-1). A synchronous throw from a step is caught and aborts that transaction with `transaction.abort()`. An exception thrown inside a step's request callback, or a failed request, aborts it by IndexedDB's own rules (§8). | One transaction per step | A failure must leave the old version and unchanged data (AC#4). Only a single versionchange transaction rolls back both. | no | n/a |
| D-4 | `APP_SCHEMA` lives in `progress-store.ts` next to the store constants. `migrations.ts` stays generic. | Move the constants into `migrations.ts` and re-export them (TLH) | No import cycle and no moved constants. Existing imports of `progress-store.ts` stay valid. | no | n/a |

## 5. Design

### Files to create / modify
- `src/storage/migrations.ts` — new. `MigrationContext`, `MigrationStep`, `Schema`, `checkSchema`,
  `runMigrations`.
- `src/storage/progress-store.ts` — `APP_SCHEMA`, `DB_VERSION = APP_SCHEMA.version`, `openDatabase(factory, name,
  schema, onVersionChange)` runs the steps, the failure and unfinished handling, the `versionchange` close, and
  the optional `schema` parameter on `openProgressStore`. Update the header comment at `:1`.
- `src/storage/migrations.acceptance.test.ts` — new. SPEC-01..SPEC-04 (locked after the first green build).
- `src/storage/migrations.test.ts` — new. SPEC-05..SPEC-08.
- `README.md` — the "Storage" section (`README.md:84-93`) gains one paragraph (SPEC-12).

### Components, interfaces and data
```ts
// src/storage/migrations.ts
export interface MigrationContext {
  readonly db: IDBDatabase;            // the upgrading connection
  readonly transaction: IDBTransaction; // the versionchange transaction
}
export interface MigrationStep {
  /** Upgrades stored data from version `from` to `from + 1`. */
  readonly from: number;
  /** Makes its requests in `context.transaction` and calls `done()` once they have all succeeded
   *  (synchronously when it makes none). A throw aborts the whole upgrade. */
  readonly run: (context: MigrationContext, done: () => void) => void;
}
export interface Schema { readonly version: number; readonly steps: readonly MigrationStep[] }
export function checkSchema(schema: Schema): void;              // A-7
/** Runs steps[oldVersion .. version-1] in order (A-1). A synchronous throw from a step calls `fail(error)`.
 *  Calls `onFinished()` after the last step's done(). Returns a reader of the `from` of the first step not yet
 *  done (schema.version once all are done). */
export function runMigrations(
  context: MigrationContext, schema: Schema, oldVersion: number,
  fail: (error: unknown) => void, onFinished: () => void,
): () => number;

// src/storage/progress-store.ts
export const APP_SCHEMA: Schema; // { version: 1, steps: [{ from: 0, run: creates the seven stores, done() }] }
export const DB_VERSION = APP_SCHEMA.version; // 1
export function openProgressStore(
  factory: IDBFactory | undefined, name: string = DB_NAME, schema: Schema = APP_SCHEMA,
): ProgressStore; // calls checkSchema(schema) first, synchronously
```
The `ProgressStore` interface (`progress-store.ts:32-47`) and `sharedProgressStore()` do not change.

### Rules and algorithms
- Open (`openDatabase`):
  1. `factory.open(name, schema.version)`.
  2. In `onupgradeneeded`, with `transaction = request.transaction`, call
     `runMigrations({ db, transaction }, schema, event.oldVersion, fail, onFinished)`.
  3. `fail(error)` records only the first error. It then calls `transaction.abort()` and ignores a
     `DOMException` named `InvalidStateError`, which means the transaction has already finished.
  4. `onsuccess`: if an upgrade ran and `onFinished` was not called, close the connection and reject with
     `Error('Migration did not finish: step <n>→<n+1>')`, where n is the reader's value (A-8). Otherwise set
     `db.onversionchange = () => { db.close(); onVersionChange(); }` and resolve.
  5. `onerror`: reject with the recorded `fail` error if there is one, else `request.error` (A-3).
- `openProgressStore` passes an `onVersionChange` that sets `opening = null` only when `opening` is still this
  connection's attempt. The next call then opens again (A-4).
- Worked example (AC#3): the database is at v1, and the app opens it with `schema3 = { version: 3, steps: [s0, s1,
  s2] }`. `oldVersion` is 1, so `s1` runs, then `s2` from `s1`'s `done()`, then `onFinished`. The transaction
  commits, and `success` fires with `db.version === 3`. `s0` does not run.
- Worked example (AC#4): the database is at v1, and `s1` deletes records with a cursor and throws at the 500th
  record. IndexedDB aborts the transaction, which removes the deletions and anything else `s1` created. The
  version goes back to 1, `error` fires with `AbortError`, and the store call rejects. A later open at v1 sees
  the original data.

### Error handling and configuration
- Invalid schema: `RangeError('Invalid schema: steps')`, thrown synchronously by `openProgressStore`.
- Failed step: every store call rejects (A-3). The data and the version are unchanged.
- Unfinished upgrade: `Error('Migration did not finish: step n→n+1')`.
- Newer stored schema: the existing `VersionError` rejection (TASK-2.7 owns the user-facing message).
- No configuration and no logging is added.

## 6. Behaviour specification

Shared fixtures in the test files (test-only):
- `seedV1(factory)` uses `openProgressStore(factory)` (production `APP_SCHEMA`, v1) and then closes the store. It
  writes:
  - the 1,000 `fixture(i)` answer records, added with `addAnswer` in order. This is the
    `progress-store.acceptance.test.ts:26-41` fixture: all 169 hand classes, basic and lesson modes alternating,
    every 50th record timed out.
  - lesson ticks `lesson-1` → `{ tickedAt: 1765000000000 }`, `lesson-2` → `{ tickedAt: 1765000001000 }` and
    `lesson-3` → `{ tickedAt: 1765000002000 }`.
  - settings `{ deckSize: 30, timer: '5s' }`.
  - one schedule `'advanced:UTG:unopened:AKo'` → `{ due: 1765000100000, step: 3, lapses: 1 }`.
  - `levels` `[1, 2, 3]` and `highestRank` `'Regular'`.
  - `writePersistentStorage(true)`.
- `dump(factory)` opens `DB_NAME` with no version argument. It returns `{ version, names }`, where `names` is the
  sorted store names, plus, for each store, its `getAllKeys()` and `getAll()` results. Then it closes.
- `v2step` (`from: 1`) creates index `'answeredAt'` on `answers` (keyPath `'answeredAt'`), pushes `'1→2'` to a
  log, and calls `done()`.
- `v3step` (`from: 2`) throws `Error('v2 index missing')` unless `answers` has index `'answeredAt'`. It pushes
  `'2→3'` to the log, then walks every `answers` record with a cursor, calls `cursor.update(value)` with the
  value unchanged, and calls `done()` after the last record.
- `schema2 = { version: 2, steps: [APP_SCHEMA.steps[0], v2step] }` and
  `schema3 = { version: 3, steps: [APP_SCHEMA.steps[0], v2step, v3step] }`.

### SPEC-01: A new store carries the current schema version number
- Verifies: AC#1, DoD#1
- Behaviour: Given a fresh `IDBFactory`, When `openProgressStore(factory).readSlot('levels')` runs, Then it
  resolves `undefined`, and `dump(factory).version` is `1`, which equals both `DB_VERSION` and
  `APP_SCHEMA.version`. And Given another fresh factory, When `openProgressStore(factory, DB_NAME, schema3)`
  makes its first call, Then `dump(factory).version` is `3`, the log is exactly `['1→2', '2→3']` (step 0 runs
  first and creates the seven stores), and the store names are the seven of TASK-2.5.
- Verification: acceptance `src/storage/migrations.acceptance.test.ts::a new store carries the current schema version number`

### SPEC-02: A version 1 store is migrated to version 2 with every value unchanged
- Verifies: AC#2, DoD#1
- Behaviour: Given `seedV1(factory)` and `before = dump(factory)` (`version` 1, 1,000 answers), When
  `openProgressStore(factory, DB_NAME, schema2).readAnswers()` runs, Then:
  - the result `toStrictEqual`s the 1,000 fixture records in order;
  - `readEntries('lessonTicks')` equals the three ticks, and `readSlot('settings')` equals
    `{ deckSize: 30, timer: '5s' }`;
  - `after = dump(factory)` has `version: 2`, and every store's keys and values `toStrictEqual` `before`'s;
  - the log is exactly `['1→2']`.
- Verification: acceptance `src/storage/migrations.acceptance.test.ts::a version 1 store with 1,000 answer records, lesson ticks and settings opens at version 2 with every value unchanged`

### SPEC-03: A store two versions behind runs each step once, in order, losing no record
- Verifies: AC#3, DoD#1
- Behaviour: Given `seedV1(factory)` and `before = dump(factory)`, When
  `openProgressStore(factory, DB_NAME, schema3).readAnswers()` runs, Then:
  - the log is exactly `['1→2', '2→3']` (`v3step` would throw had `v2step` not run first);
  - `dump(factory)` has `version: 3`, and every store's keys and values `toStrictEqual` `before`'s (1,000
    answers);
  - opening again with `schema3` adds nothing to the log.
- Verification: acceptance `src/storage/migrations.acceptance.test.ts::a store two versions behind runs each migration step once, in order, and loses no record`

### SPEC-04: A step that throws part-way leaves the old version and unchanged data
- Verifies: AC#4, DoD#1
- Behaviour: Given `seedV1(factory)` and `before = dump(factory)`, For each failing v2 schema
  `{ version: 2, steps: [APP_SCHEMA.steps[0], failing] }`:
  - (a) Synchronous: `failing` creates index `'answeredAt'`, deletes the settings record, puts `lesson-1` → `0`,
    creates store `'extra'`, then throws `Error('step 1→2 failed')`.
  - (b) Asynchronous: `failing` deletes the settings record, then walks `answers` with a cursor, calling
    `cursor.delete()` and `cursor.continue()`, and throws `Error('step 1→2 failed')` inside the cursor callback
    on the 500th record, after deleting 499.

  When `openProgressStore(factory, DB_NAME, failingSchema).readAnswers()` runs, Then it rejects (for (a) with
  that exact `Error`), and `dump(factory)` `toStrictEqual`s `before`: version 1, the same seven store names (no
  `'extra'`), and every key and value unchanged. Afterwards `openProgressStore(factory).readAnswers()`
  (production v1) still returns the 1,000 records.
- Verification: acceptance `src/storage/migrations.acceptance.test.ts::a migration step that throws part-way leaves the store at its old version with all its data unchanged`

### SPEC-05: Failing requests and the failure cause
- Verifies: AC#4
- Behaviour: Three failure cases.
  - Given a v1 store holding one answer (key 1), When a v2 step first puts `lesson-9` → `1`, then calls
    `answers.add(value, 1)` (a duplicate key, so the request fails with `ConstraintError`) and calls `done()` only
    on that request's success, Then the store call rejects, and `dump` shows version 1, the one answer, and no
    `lesson-9`.
  - Given a step that calls `transaction.abort()` itself and then throws, When the store opens, Then the call
    rejects with the thrown error and no `InvalidStateError` escapes.
  - Given the failure, When the same store instance is called again with a working schema instance on the same
    factory, Then it opens (a failed open is not cached).
- Verification: unit `src/storage/migrations.test.ts::a failed request or an already-aborted transaction still rolls the upgrade back`

### SPEC-06: Schemas are checked before any open
- Verifies: AC#3
- Behaviour: Given versions and `from` lists `[2,[0,2]]`, `[3,[0,1,1]]`, `[2,[1,0]]`, `[3,[0,1]]`,
  `[3,[0,1,2,3]]`, `[0,[]]` and `[1.5,[0]]`, When `checkSchema` runs, Then each throws
  `RangeError('Invalid schema: steps')`. `checkSchema(APP_SCHEMA)` and `checkSchema(schema3)` do not throw. And
  `openProgressStore(new IDBFactory(), 'bad', { version: 2, steps: [step0] })` throws that `RangeError`
  synchronously, before `factory.open` is called.
- Verification: unit `src/storage/migrations.test.ts::schemas with missing, repeated or reordered steps are rejected`

### SPEC-07: A second done() is ignored, and an unfinished upgrade rejects
- Verifies: AC#3
- Behaviour: Two step-chaining cases.
  - Given a v3 schema whose steps 1 and 2 each call `done()` twice, When the store opens new, Then step 2 runs
    exactly once.
  - Given a v3 schema whose step 1 never calls `done()` and makes no request, When a new store's first call runs,
    Then it rejects with `Error('Migration did not finish: step 1→2')`, and step 2 never ran.
- Verification: unit `src/storage/migrations.test.ts::each step runs once and an upgrade whose steps did not all finish rejects`

### SPEC-08: An older app's open connection does not block the upgrade
- Verifies: AC#2
- Behaviour: Given store `a = openProgressStore(factory)` with an open connection (after one `writeSlot('levels',
  [1])`), When `openProgressStore(factory, DB_NAME, schema2).readSlot('levels')` runs, Then it resolves `[1]`
  without `a.close()` being called (A-4), and `dump(factory).version` is 2. `a.readSlot('levels')` then rejects
  with a `DOMException` named `VersionError` (`a` reopened at v1, which is older than the stored v2). It does not
  hang and does not use the closed connection. `a.close()` does not throw.
- Verification: unit `src/storage/migrations.test.ts::an open connection closes on versionchange so a newer schema can upgrade`

### SPEC-09: Suite, coverage, lint, typecheck and format pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the change, When the commands run, Then `npm test` passes with the coverage thresholds met
  (`vite.config.ts:35-38`), and `npm run lint` (ESLint `--max-warnings 0` plus `prettier --check`) and
  `npm run typecheck` exit 0.
- Verification: command `npm test && npm run lint && npm run typecheck`

### SPEC-10: No screen or control changes
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given the diff from the base commit, When the changed file list is checked, Then no file under
  `src/ui/`, `e2e/` or `index.html` changed. No new screen, screen state or control exists, so there is no
  axe scan, layout sweep or target-size entry to add.
- Verification: command `git diff --name-only d9ae67d -- src/ui e2e index.html | wc -l` prints `0`

### SPEC-11: No new request to another origin
- Verifies: DoD#6
- Behaviour: Given the diff, When the added lines are searched, Then none contains `fetch(`, `XMLHttpRequest`,
  `sendBeacon`, `WebSocket`, `EventSource` or `http`.
- Verification: command `git diff d9ae67d -- src | grep '^+' | grep -cE 'fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|https?://'` prints `0`

### SPEC-12: README documents schema versions
- Verifies: DoD#7
- Behaviour: Given `README.md` "Storage", When read, Then it says that the database version is the schema
  version (now 1), that each new version appends one step to `APP_SCHEMA` in `src/storage/progress-store.ts`
  and that earlier steps never change, that every due step runs in one upgrade transaction so a failing step
  leaves the data and version as they were, and that each new step needs a fake-indexeddb fixture test like
  `src/storage/migrations.acceptance.test.ts`.
- Verification: manual read `README.md` "Storage" section; `npm run lint` (Prettier) passes on it

## 7. Edge cases
- Empty store (new install, oldVersion 0): step 0 runs, then any later steps (SPEC-01).
- Already at the current version: no `upgradeneeded`, so no step runs (SPEC-03, reopen).
- 1,000 records: SPEC-02..04. The test runs in seconds, so it stays in the normal suite.
- A step throws synchronously, or inside a request callback (SPEC-04). A request inside a step fails (SPEC-05).
  A step aborts the transaction itself (SPEC-05).
- A step calls `done()` twice, or never (SPEC-07).
- Malformed schema (SPEC-06).
- Concurrency: another tab with the old version open (SPEC-08). Two opens from the same new version: IndexedDB
  serialises them, and the second sees no upgrade. A connection that ignores `versionchange`: A-5, not covered.
- A stored schema newer than the app: existing `VersionError`, shown in SPEC-08. The user-facing handling is
  TASK-2.7.
- Interruption (tab closed mid-upgrade): IndexedDB aborts the uncommitted versionchange transaction, the same
  rollback as SPEC-04. This cannot be simulated in fake-indexeddb, and no test is added.
- IndexedDB missing: unchanged (`progress-store.ts:101`).

## 8. Security considerations
- Trust boundaries: there is no new input. Stored data is untrusted on read, which is TASK-2.7 AC#9. Migration
  steps in this story touch no record values in production (there is only step 0).
- Abort mechanism, for both fake-indexeddb and real browsers. This is the correctness concern behind AC#4.
  - A synchronous throw from a step is caught by `runMigrations`, which calls `fail` → `transaction.abort()` on
    the versionchange transaction. The W3C IndexedDB spec ("abort a transaction" / "abort an upgrade
    transaction") rolls back every change, sets the connection's version to the previous version (0 for a new
    database), and fails the open request with `AbortError`. Chromium, Firefox and WebKit implement this, and
    fake-indexeddb does at `FDBFactory.js:177-180`. The explicit `abort()` does not rely on how a browser handles
    an uncaught exception in `upgradeneeded`.
  - A throw inside a step's request callback is not caught by the runner. The spec's "fire a success event" step
    says that if the handler threw, the transaction is aborted. All three engines do this (WPT
    `IndexedDB/fire-success-event-exception.html`), as does fake-indexeddb at `FDBTransaction.js:221-227`.
  - A failed request whose error is not prevented aborts the transaction by default ("fire an error event").
  - Explicit `abort()` after the transaction has finished throws `InvalidStateError`, which `fail` ignores.
- authn/authz, secrets, injection, logging, randomness: N/A. No new dependency, and no network.

## 9. Non-functional
- `src/storage/migrations.acceptance.test.ts` should finish in under 10 s on a developer machine. TLH needed about
  2 s for four 1,000-record upgrades with rollbacks (TLH `tests/storage/migrations.test.ts:75-76`). If needed, set
  a per-test timeout of 30 s. This is a correctness check, so it is not moved to the slow group.
- The production bundle grows only by the runner, about 1 KB.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: N/A — there is no user-visible behaviour. The production schema is unchanged at v1, and only
  fixture schemas exercise migration (`npx vitest run src/storage` runs the storage tests).
- New tests (path → SPEC ids):
  - `src/storage/migrations.acceptance.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04
  - `src/storage/migrations.test.ts` → SPEC-05, SPEC-06, SPEC-07, SPEC-08
- Mutants the builder should run once against the acceptance tests (not committed). Each must fail at least one
  test:
  - `runMigrations` running the steps in reverse;
  - starting at step 0 every time;
  - `fail` not calling `abort()`;
  - `openDatabase` ignoring `oldVersion` and running only the last step.
- Judge's end-to-end scenario: run `npx vitest run src/storage` (all storage tests pass, including TASK-2.5's
  locked ones). Read `src/storage/migrations.acceptance.test.ts` to confirm that the fixture schemas are test-only
  and that `DB_VERSION` is still 1. Then run `npm run build && npm run preview`, open the app in Chrome, and check
  in DevTools > Application > IndexedDB that `limitflash` is version 1 with the seven stores.

## 11. Open questions
None. Resolved:
- Q-1 (auto-accepted, recommended): `openProgressStore(factory, name?, schema = APP_SCHEMA)`; `progress-store.ts`
  exports `APP_SCHEMA`; `migrations.ts` exports `Schema`, `MigrationStep`, `MigrationContext`, `checkSchema` and
  `runMigrations`. Additive; existing callers unchanged. See D-2.

## 12. Clarifications log
See `doit/TASK-2.6/qa.md`.
- Q-1 → D-2 approved (optional `schema` parameter, default `APP_SCHEMA`; listed exports).
- A-1..A-8 accepted as listed.
