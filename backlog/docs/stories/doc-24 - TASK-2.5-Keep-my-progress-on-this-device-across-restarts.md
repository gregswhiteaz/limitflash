---
id: doc-24
title: 'TASK-2.5: Keep my progress on this device across restarts'
type: other
created_date: '2026-12-06T16:58:00Z'
updated_date: '2026-12-06T16:58:00Z'
---
# TASK-2.5: Keep my progress on this device across restarts

Status: Done (task status left for the orchestrator) · Completed: 2026-12-06 · Epic: TASK-2 — Launch and choose · Milestone: m-1 · Requirements: REQ-042.3, REQ-043.1, REQ-043.2, REQ-043.6 · Branch: doit/TASK-2.5 (build 5473dcd)

## What was asked
Give the app an on-device store so answers, schedules, levels, highest rank, lesson ticks, settings and the unfinished deck survive closing the app and restarting the device. Ask the browser for persistent storage once on first launch and never again. Never send progress off the device. Six acceptance criteria: 1,000-record round trip, 3-record e2e browser restart, the six kinds of value round-tripping, `persist()` called exactly once whether granted or refused, 15 records kept across 3 simulated launches, and no off-origin request or progress in a request body. No screen changes and no drill writes records yet (TASK-7.15). Spec: doit/TASK-2.5/spec.md.

## Assumptions made without asking — please review
Run was autopilot. Both ask items were auto-accepted at the recommended option.

| ID | Assumption / decision | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 | **Permanent persisted format, please review.** Database `limitflash` v1 with seven stores: `answers` (auto-increment key), `decks` (keyPath `id`, empty until E07), `schedules` (string key), `lessonTicks` (lesson-id key), `progress` (levels / highestRank / unfinishedDeck), `settings` (key `settings`), `meta` (key `persistentStorage` -> `{granted}`) | Costly once users hold data (needs a v2 migration, TASK-2.6) | Creating `decks` now means E07 needs no schema bump | Alternatives were one key-value store for everything but answers, or omit `decks` until E07 |
| Q-2 | `fake-indexeddb` 6.2.8 as an exact-pinned devDependency | yes | Faithful IndexedDB for unit tests; dev only, never bundled | Remove the package; use a hand-written fake or Playwright-only checks |
| A-1 | Settings, schedules, levels, highest rank, lesson ticks and the unfinished deck are opaque JSON-compatible `StoredValue`s; only their location and key are fixed | yes | Their shapes belong to later stories | Add typed methods when those stories land |
| A-2 | `readAnswers()` returns stored data cast to `AnswerRecord`, no validation | yes | Validation on read is TASK-2.7 AC#9 | Validate in `readAnswers` |
| A-3 | If `indexedDB` is missing or open fails, every store method rejects. `sharedProgressStore()` never throws and `requestPersistenceOnce` catches the rejection, so launch is not broken | yes | User-visible fallback is TASK-2.7 | Show a message / in-memory fallback |
| A-4 | A refused, rejected or throwing `persist()` is recorded as `{granted:false}` and never re-asked. If the record write fails, the next launch asks again | yes | REQ-043.2 says "on first launch"; same as TLH | Re-ask until granted |
| A-5 | "Answer order" = order of `addAnswer` calls (auto-increment key; `readAnswers` in key order) | yes | `answeredAt` is not unique | Key by `answeredAt` plus tiebreak |
| A-6 | Every write transaction uses `{durability:'strict'}` | yes | A restart right after a save must not lose data; TLH does the same | Default durability |
| A-7 | `requestPersistenceOnce` runs after the first `render` in `main.tsx`, not awaited, outside React | yes | Rendering must not wait on storage; StrictMode cannot double-call | Call from an effect |
| A-8 | e2e fixtures: three records built in-page with `buildAnswerRecord`, plus one schedule entry and the settings value | yes | Keeps records valid `AnswerRecord`s | Literal JSON |
| A-9 | `close()` closes the connection; the next call on the same instance reopens. Tests simulate restart with a fresh `openProgressStore(sameFactory)` | yes | Matches "closed and opened again" in the ACs | `close()` makes the instance unusable |

## Clarifications and decisions
- Q-1 and Q-2 above, auto-accepted. No other questions (state.json: questions 0 recorded by the counter, though qa.md holds Q-1 and Q-2).
- D-1: no IndexedDB wrapper library (`idb`, `dexie`, `idb-keyval`); a thin hand-written module ported from the TLH pattern.

## What was built
`ProgressStore` is an interface over IndexedDB in `src/storage/`. Pure modules never import it (REQ-048.1 lint boundary already enforced). On launch `main.tsx` calls `requestPersistenceOnce(sharedProgressStore(), browserPersist(navigator))` after render. That asks `navigator.storage.persist()` once and records the outcome in the `meta` store so later launches skip the call.

| File | Purpose |
|---|---|
| `src/storage/progress-store.ts` (new) | Schema v1 (seven stores), `StoredValue`, `ProgressStore`, `openProgressStore(factory, name?)` (lazy open, failed open not cached, strict-durability writes), `sharedProgressStore()` |
| `src/storage/persistent-storage.ts` (new) | Port of TLH `parsePersistentStorage`, `browserPersist`, `requestPersistenceOnce` |
| `src/storage/*.test.ts` (3 new) | Acceptance tests (SPEC-01..03, 05, 06) and unit tests (SPEC-07..09) |
| `e2e/storage-restart.spec.ts` (new) | One journey: save through the harness, close the persistent context, relaunch on the same profile, read back, persist asked once, same-origin and body-less requests |
| `e2e/support/storage-harness.ts`, `storage-harness-bundle.ts` (new) | Test-only browser entry `window.__limitflashStorage` and its Vite IIFE bundler |
| `src/main.tsx` | Import plus one non-awaited call after render |
| `tests/tooling/support/sandbox.ts` | `SANDBOX_DIRS` gains `src/storage` |
| `README.md` | New "Storage" section |
| `package.json`, `package-lock.json` | `fake-indexeddb` 6.2.8 exact pin |

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..03 | AC#1, #5, #3 | progress-store.acceptance.test.ts (1,000 records round trip, 3 launches + 5 more, six value kinds) | Pass | judge round 1 |
| SPEC-04 | AC#2, #6 | e2e/storage-restart.spec.ts, chromium-375x667 and webkit-375x667, real browser restart | Pass | gates, judge |
| SPEC-05, 06 | AC#4 | persistent-storage.test.ts (once only; grant and refuse) | Pass | judge |
| SPEC-07..11 | unit tests, lint boundary, README | progress-store.test.ts, lint, README test | Pass | judge |

- Suite: `npm test` 34 files / 146 tests, coverage thresholds met (`progress-store.ts` 98.48% lines, `persistent-storage.ts` 100%); `npm run test:tooling` 9 files / 32 tests; `npm run e2e` 58 passed, 18 skipped. Lint 0 warnings, typecheck ok.
- Mutation spot check by the builder: four mutants (reversed read order, `close()` deleting the database, skipping the meta write, `addAnswer` as put with key 1) each failed 2 of 5 acceptance tests.
- Gates: 3 runs (build-1, fix-2, fix-3), all PASS; only warning was the scope budget (826 changed lines vs 760, hard fail above 1520). Branch CI 47674641926 and Tooling 47674641925 green.
- Judge round 1: PASS on all SPEC-01..11, no unproven AC or DoD item.

## Review
Round 1: no blocking findings; security review clean. Judge PASS first round, no send-backs.

### Non-blocking review notes (deliberately not fixed)
- MINOR `src/storage/progress-store.ts:112`: `write()` takes a trailing boolean add/put flag.
- NIT `src/storage/persistent-storage.ts:28`: comment cites TLH's "(A-7)".
- NIT `e2e/storage-restart.spec.ts:38`: uses the `browser` fixture where `browserName` would do.
- Judge LOW J-1-01: strict durability (A-6) is implemented but no repo test pins it.

## How to try it
`npm test`, `npm run test:tooling`, `npm run e2e` (the storage journey runs in the 375x667 chromium and webkit projects). Only storage-specific unit run: `npx vitest run src/storage`.

## Run metrics
Questions 2 (auto-accepted) · assumptions 9 (A-1..A-9) · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · changed lines 826 (13 files; budget 760).

## Known limitations and follow-ups
Already owned elsewhere, no new work:
- Migrations and `onversionchange` / blocked open: TASK-2.6.
- Failure messages, in-memory fallback, validation of stored values on read: TASK-2.7 (its AC#9).
- Deck methods (`putDeck`/`readDecks`) and drill-written answer records: TASK-7.15.
- Reset: TASK-9.12.
- In-app restart e2e: E07-S16.

### Not tracked (below the value bar)
- Code MINOR `progress-store.ts:112`, trailing boolean add/put flag on `write()`.
- NIT `persistent-storage.ts:28` cites TLH's "(A-7)".
- NIT `e2e/storage-restart.spec.ts:38` uses `browser` where `browserName` would do.
- Judge LOW J-1-01: strict durability (A-6) is implemented but no repo test pins it.
- Pre-existing low npm-audit advisory in minimatch (GHSA-3924-r96c-gp9w): present before this change, dev tooling dependency.

## Lessons for the factory (proposals — not applied)
- The final line count (826) exceeded the spec's budget (760) by about 9%; the budget estimate for test files was low. Consider budgeting e2e harness plus tests with a larger margin.
- state.json counters `questions` and `assumptions` read 0 although qa.md holds 2 questions and the spec 9 assumptions; the counters were not updated in autopilot.
