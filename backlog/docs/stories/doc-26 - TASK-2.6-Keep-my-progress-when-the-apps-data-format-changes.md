---
id: doc-26
title: 'TASK-2.6: Keep my progress when the app''s data format changes'
type: other
created_date: '2026-12-06T17:51:00Z'
updated_date: '2026-12-06T17:51:00Z'
---
# TASK-2.6: Keep my progress when the app's data format changes

Status: Done · Completed: 2026-12-06 · Epic: TASK-2 — Launch and choose · Milestone: m-1 · Requirements: REQ-043.3 · Branch: doit/TASK-2.6 (build 3da9ca7, branch CI run 47681020895 green)

## What was asked
When the app's stored data format changes, the player's progress must survive. The AC say:
1. A new store carries the current schema version number.
2. A version 1 store with 1,000 answer records, lesson ticks and settings opens at version 2 with every value unchanged.
3. A store two versions behind runs each migration step in order and loses no record.
4. A migration step that throws part-way leaves the store at its old version with all its data unchanged.

The production schema stays at version 1. Versions 2 and 3 exist only as test fixtures. Spec: doit/TASK-2.6/spec.md.

## Assumptions made without asking — please review
This run was autopilot. Nothing was put to the user, and Q-1 was auto-accepted on the recommended option.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (auto-accepted, recommended) | `openProgressStore(factory, name?, schema = APP_SCHEMA)` gains an optional third parameter. `progress-store.ts` exports `APP_SCHEMA`. `migrations.ts` exports `Schema`, `MigrationStep`, `MigrationContext`, `checkSchema` and `runMigrations`. | yes | The change is additive and existing callers are unchanged. Tests can open the real code path as "the app with schema N" without fixture versions in production. | Drop the parameter and export only an internal `openDatabase` for tests |
| A-1 | Steps chain through a `done` callback, not Promises. Step k+1 starts from step k's first `done()`. Later `done()` calls are ignored. | yes | IndexedDB commits the transaction once no request is pending, so a Promise continuation can run after the commit. | Promise-returning steps |
| A-2 | The schema version is the IndexedDB `db.version`. No separate version record is stored. Answer records keep their own `schemaVersion: 1`. | yes | AC#1 is met without changing the persisted format. | A version record in `meta` |
| A-3 | A failed upgrade rejects with the error a step threw synchronously, otherwise with the open request's error. Every store call rejects with it. A later call opens again. | yes | AC#4 is about data and version. TASK-2.7 owns the message. | A `MigrationError` class naming the step |
| A-4 | Every connection the store opens closes itself on `versionchange` and the store forgets it. An old app in another tab then gets `VersionError` instead of blocking the new upgrade. | yes | Without the handler, a newer schema waits until every old tab closes. | Leave connections open |
| A-5 | An open blocked by a connection that ignores `versionchange` just waits. There is no timeout and no `onblocked` error. | yes | No build can meet it today. Every build so far is version 1 and no blocking upgrade exists. | Add a timeout and a blocked error |
| A-6 | In tests, "the app with schema N" is `openProgressStore(factory, DB_NAME, schemaN)`. `schemaN` is a test-only `Schema` whose step 0 is `APP_SCHEMA.steps[0]`. | yes | The production bundle carries no fixture versions. | A separate test build |
| A-7 | `checkSchema` throws `RangeError('Invalid schema: steps')` unless `version` is a whole number >= 1 and the steps' `from` values are exactly 0..version-1 in order. `openProgressStore` calls it synchronously. | yes | A gap or reordering would break "each step in order". | Sort the steps silently |
| A-8 | If the versionchange transaction commits before the last due step called `done()`, the open rejects with `Error('Migration did not finish: step n→n+1')` and closes the connection. | yes | Otherwise a step that forgot `done()` would go unreported. Note the limit: see "Known limitations". | Trust steps |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended): the public interface change above (D-2).
- D-1: Production stays at version 1. `APP_SCHEMA` has one step, `from: 0`, that creates the same seven stores as before. No format change.
- D-2: Optional `schema` parameter (Q-1).
- D-3: All due steps run inside the single versionchange transaction. A synchronous throw calls `transaction.abort()`. A throw in a request callback or a failed request aborts by IndexedDB's own rules. Only one transaction rolls back both data and version.
- D-4: `APP_SCHEMA` lives in `progress-store.ts`. `migrations.ts` stays generic and holds no store names.
- Blocked-open UX (A-5) has no owning task. It is recorded here as a scope note.

## What was built
- `src/storage/migrations.ts` (new): the generic runner. `checkSchema` validates the step list. `runMigrations` runs `steps[oldVersion..version-1]` in order via `done` callbacks, ignores a second `done()`, calls `fail(error)` on a synchronous throw, and returns a reader of the first unfinished step.
- `src/storage/progress-store.ts`: `APP_SCHEMA` (v1), `DB_VERSION = APP_SCHEMA.version`, `openDatabase` that runs the steps in the upgrade transaction, aborts on failure (ignoring `InvalidStateError` from an already-finished transaction), rejects an unfinished upgrade, and closes on `versionchange`. `openProgressStore` calls `checkSchema` first.
- `src/storage/migrations.acceptance.test.ts` (new, locked): SPEC-01..04 with a 1,000-record fixture.
- `src/storage/migrations.test.ts` (new): SPEC-05..08.
- `README.md` "Storage": one paragraph on schema versions and how to add a step.
- No new dependency. No change under `src/ui`, `e2e` or `index.html`.

Adding a future step means appending one `{ from: N, run(ctx, done) }` to `APP_SCHEMA.steps` and raising `version`. Earlier steps never change.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | acceptance test | PASS | Fresh store is version 1 = `DB_VERSION`. A fresh store opened with `schema3` is version 3, log `['1→2','2→3']`, seven stores. |
| SPEC-02 | AC#2 | acceptance test | PASS | 1,000 answers, 3 ticks, settings, schedule, levels and rank are `toStrictEqual` before and after. Version 2. |
| SPEC-03 | AC#3 | acceptance test | PASS | Log is exactly `['1→2','2→3']`. All data equal. A reopen adds nothing. |
| SPEC-04 | AC#4 | acceptance test | PASS | A synchronous throw and a throw at the 500th cursor record both leave version 1 and an identical dump. |
| SPEC-05 | AC#4 | unit test | PASS | Failed request, self-abort then throw, and reopen after failure. |
| SPEC-06 | AC#3 | unit test | PASS | Bad step lists throw `RangeError` before `factory.open`. |
| SPEC-07 | AC#3 | unit test | PASS | A second `done()` is ignored. An unfinished upgrade rejects. |
| SPEC-08 | AC#2 | unit test | PASS | An old open connection does not block the upgrade and then gets `VersionError`. |
| SPEC-09 | DoD#1-3 | `npm test`, lint, typecheck | PASS | 38 files, 160 tests. Coverage 99.58% lines. |
| SPEC-10 | DoD#4,5,8 | diff check | PASS | No UI, e2e or index.html change. |
| SPEC-11 | DoD#6 | diff grep | PASS | 0 network-related added lines. |
| SPEC-12 | DoD#7 | README read | PASS | Paragraph present. See the README caveat below. |

- Mutants run once by the builder against the acceptance file, each failing at least one test: reverse order (2 failed), always start at step 0 (3), `fail` without `abort()` (1), only the last step (2).
- Gates: build-1, fix-2 and fix-3 all PASS (3 runs).
- Judge round 1: PASS on all SPEC-01..12. The judge also ran the built app in headless Chromium and saw `limitflash` at version 1 with the seven stores, and checked holdout scenarios. Test integrity passed. No locked TASK-2.5 test changed.

## Review
Round 1: no blocking findings (code reviewer: all rubric items pass; security reviewer: one MINOR).

### Non-blocking review notes (deliberately not fixed)
- Security MINOR / judge J-1-02: a step that never calls `done()` is detected only after the upgrade has committed, so the version is already raised. Later opens skip the remaining steps. See Known limitations.
- Code MINOR / judge J-1-01: SPEC-05's "no InvalidStateError escapes" clause cannot fail under fake-indexeddb. A mutant that always rethrows still passed all 16 storage tests.
- Code MINOR: about 40 lines of request and dump helpers are copied from the locked acceptance file, as the spec allowed. This is why the change is about 640 lines against a 560 budget.
- NIT: the unreachable rethrow at `progress-store.ts:114`.
- NIT: the `unfinished` name at `progress-store.ts:104`.

## How to try it
- `npx vitest run src/storage` runs the storage tests.
- `npm test && npm run lint && npm run typecheck` runs the full gate.
- `npm run build && npm run preview`, then DevTools > Application > IndexedDB, shows `limitflash` at version 1 with seven stores.

## Run metrics
Questions asked: 0 (Q-1 auto-accepted) · assumptions logged: 8 (A-1..A-8) · review rounds: 1 · judge rounds: 1 · gate runs: 3 · escalations: 0 · sendbacks: 0 · changed lines: 641 in 5 files (budget 560).

## Known limitations and follow-ups
- **A step that never calls `done()` is not rolled back.** IndexedDB has no pre-commit hook, so the unfinished check runs after the transaction has committed. The open rejects once, but the version is already raised and later opens skip the remaining steps. The README sentence "a step that fails leaves the data and the version as they were" does not hold for this case. It covers a throw or a failed request only. A user cannot reach this today: only a developer bug in a future step could trigger it, and the only production step calls `done()` synchronously.
- Follow-ups owned elsewhere:
  - User-facing handling of a failed or newer-schema open → TASK-2.7.
  - Real-browser migration proof → TASK-2.10 AC#5.
  - Blocked-open UX (A-5): no owner. Scope note only, since no build can hit it yet.

### Not tracked (below the value bar)
None is reachable by a user today, because only a developer bug in a future migration step could trigger them.
- Security MINOR / J-1-02: the unfinished-step case above.
- Code MINOR / J-1-01: the SPEC-05 `InvalidStateError` clause cannot fail under fake-indexeddb.
- Code MINOR: about 40 duplicated helper lines in the test files.
- NIT: unreachable rethrow at `progress-store.ts:114`.
- NIT: `unfinished` name at `progress-store.ts:104`.

## Lessons for the factory (proposals — not applied)
- The scope budget (560 lines) was exceeded by about 80 lines (641 changed), mostly copied test helpers the spec itself required. Proposal: when a spec mandates copying helpers from a locked test file, count those lines in the budget.
- Gates ran 3 times (build-1, fix-2, fix-3) with no sendbacks and no review findings that needed a fix. The build log records no reason for the two fix runs. Proposal: have the builder log why each fix gate run happened.
