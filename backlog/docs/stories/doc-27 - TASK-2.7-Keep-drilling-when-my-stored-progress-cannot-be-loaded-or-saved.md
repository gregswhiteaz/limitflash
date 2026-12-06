---
id: doc-27
title: 'TASK-2.7: Keep drilling when my stored progress cannot be loaded or saved'
type: other
created_date: '2026-12-06T19:38:00Z'
updated_date: '2026-12-06T19:38:00Z'
---
# TASK-2.7: Keep drilling when my stored progress cannot be loaded or saved

Status: Done · Completed: 2026-12-06 · Epic: TASK-2 · Milestone: m-1 · Requirements: REQ-043 (REQ-043.4, .5, .7) · Branch: doit/TASK-2.7 (build commit 558833f, branch CI run 47691786052 green)

## What was asked
As a learner, I want a clear message with a way forward when my stored progress fails, so a storage problem never stops me drilling or crashes the app.
- Unreadable stored data: show "Your progress couldn't be loaded" with Retry or Reset, no crash (REQ-043.4).
- Reset asks for confirmation naming what is deleted. Readable settings are kept, otherwise they return to defaults (REQ-043.7).
- Storage unavailable: show "Progress won't be saved on this device" and drills still work on an in-memory store with the same interface (REQ-043.5).
- A stored answer record that fails validation counts as unreadable (AC#9).

Spec: doit/TASK-2.7/spec.md (19 SPEC items).

## Assumptions to review
Autopilot (`/doit auto 500`) ran this story. The Q answers below were auto-accepted (the recommended option), not decided by the user.

| ID | Assumption | Status | Reversible? | To reverse |
|---|---|---|---|---|
| Q-1 | Reset confirmation replaces the message on the same screen. Heading "Reset progress?", body "This deletes your answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck on this device." plus "Your settings are kept." or "Your settings can't be read and will return to their defaults." Buttons Cancel and Reset | Auto-accepted (recommended) | yes | Change the copy in `StorageGate.tsx` |
| Q-2 | "Progress won't be saved on this device" is a one-line banner above every screen for the session, with no dismiss control | Auto-accepted (recommended) | yes | Move or style the notice in `StorageGate.tsx` |
| Q-3 | **Persisted data format.** Settings are stored as `{ deckSize: 10\|20\|30\|50, timer: 'off'\|'3s'\|'5s'\|'10s' }`. No stored value means defaults (20, Off). Anything else is unreadable | Auto-accepted (recommended). Flagged for review | Partly: code is easy to change, but once real users store settings the format is a migration concern | `src/core/settings/settings.ts` |
| Unlock | Cross-story edit of the locked `e2e/layout-sweep.spec.ts`: append one import and four `SWEEP_STATES` entries, no existing line changed | Auto-accepted (recommended) | yes | Revert the append |
| A-3 | **Orchestrator decision (overrides the writer's draft).** If progress reads fine and only the settings are unreadable, load with default settings silently: no message, nothing deleted, nothing written. The draft showed the message, which forced a Reset that would also delete readable progress | Orchestrator decision, please review | yes | Spec A-3, `loadProgress` in `app-storage.ts` |

Other spec assumptions (all reversible, see spec.md section 2):
- A-1: nothing is rendered during the launch load (no spinner or "Loading" text).
- A-2: the unreadable view is only the message as `<h1>` plus Retry and Reset.
- A-4: schedules, lesson ticks, levels, rank and the unfinished deck count as readable when their read resolves. Their shapes are not checked.
- A-5: once storage is found unavailable, the app stays on the in-memory store until it closes.
- A-6: a confirmed Reset clears answers, decks, schedules, lessonTicks and progress (plus settings only when unreadable) in one transaction. The `meta` store is kept.
- A-7: if the Reset's clear itself fails, the app falls back to unavailable mode and shows Home.
- A-8: Retry, Reset, Cancel and Confirm are disabled while a load or clear runs. A stale launch load result is ignored (StrictMode).
- A-9: focus moves to the `<h1>` of the message or confirmation.
- A-10: `ProgressStore` gains `ready()` and `clearProgress(keepSettings)`. This lets the loader tell "cannot open" from "cannot read".
- A-11: `isAnswerRecord` checks the exact key set and each field's type or allowed values, not cross-field consistency.
- A-12: the in-memory store copies values with `structuredClone` on write and read.
- A-13: `requestPersistenceOnce` in `main.tsx` is unchanged.

## Clarifications and decisions
Questions asked of the user: 0 (autopilot auto-accepted Q-1 to Q-3, see above). Autopilot deletes nothing itself. The deletion is the user-approved REQ-043.7 behaviour, behind an explicit confirmation.
D-1: the gate sits outside `App`, because the locked `App.routing.test.tsx` expects Home synchronously. D-7: settings parsing lives in a new pure module `src/core/settings/settings.ts`.

## What was built
- Launch load. `main.tsx` renders `<StorageGate><App /></StorageGate>`. The gate calls `appStorage()` (`src/storage/app-storage.ts`), which opens the store, reads answers, schedules, lesson ticks, progress slots and settings, and validates every answer with `isAnswerRecord`. The outcome is `loaded`, `unreadable` or `unavailable`.
- Unreadable: the gate shows the message, Retry and Reset. Retry reloads. Reset shows the confirmation, and Cancel deletes nothing. Confirmed Reset calls `clearProgress(keepSettings)`.
- Unavailable (no IndexedDB, or a failed Reset clear): the app switches to the in-memory store (`src/storage/memory-store.ts`, same `ProgressStore` interface) and shows the banner above Home. Drills and saved answers work until the app closes.
- Files:
  - `src/core/record/answer-record.ts`: adds `GRADE_LEVELS`, `ANSWER_RECORD_KEYS`, pure `isAnswerRecord`.
  - `src/core/settings/settings.ts`: `Settings`, `DEFAULT_SETTINGS`, `parseSettings` (null when invalid).
  - `src/storage/progress-store.ts`: adds `ready()`, `clearProgress()`, `PROGRESS_STORES`.
  - `src/storage/memory-store.ts`, `src/storage/app-storage.ts`, `src/ui/StorageGate.tsx`, `src/ui/app.css` (`.storage-notice`, `.storage-actions`).
  - `README.md`: Storage paragraph on the two messages, Retry, Reset and the in-memory store.
  - Tests: `is-answer-record.test.ts`, `settings.test.ts`, `app-storage.acceptance.test.ts`, `app-storage.test.ts`, `StorageGate.test.tsx`, `e2e/storage-failure.spec.ts`, `e2e/support/storage-faults.ts`, and the append-only sweep edit in `e2e/layout-sweep.spec.ts`.
- No new dependency. 38 files changed (3521 insertions, 19 deletions) against the base commit, 1789 changed lines by the gate's count.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01..05, 07, 19 | AC message, Retry, Reset, Cancel, unavailable banner, silent settings default | `StorageGate.test.tsx` (acceptance, locked) | Pass |
| SPEC-06, 08, 09 | Reset with unreadable settings, in-memory readback, record validation | `app-storage.acceptance.test.ts` (locked) | Pass |
| SPEC-10, 11 | `isAnswerRecord`, `parseSettings` | unit tests | Pass |
| SPEC-12..14 | store parity, no delete without confirmation, failed clear fallback | `app-storage.test.ts` | Pass |
| SPEC-15 | corrupt, Retry, Cancel, confirmed Reset, relaunch | `e2e/storage-failure.spec.ts` (locked) | Pass |
| SPEC-16 | layout sweep of the new states | `e2e/layout-sweep.spec.ts` (4 new states, Chromium and WebKit) | Pass |
| SPEC-17, 18 | lint, typecheck, Prettier, coverage, README | gates, judge | Pass |

- Build run: `npm test` 43 files, 175 tests, coverage 99.5% lines. `npm run e2e` 92 passed, 22 skipped (existing probe/deployed skips). `npm run test:tooling` 32 tests passed. Lint, typecheck and Prettier pass.
- Spec section 10 mutation check: all six listed mutations fail at least one test.
- Gate runs: 3, all PASS (build, fix-2, fix-3). Branch CI run 47691786052 green.
- Judge round 1: PASS. All 19 SPEC items, 9 ACs and 8 DoD items ticked. Send-backs: 0.

## Review
Round 1: no BLOCKER or MAJOR findings (code review and security review).

### Non-blocking review notes (deliberately not fixed)
- MINOR (code): test fixtures (fake-indexeddb helpers, record fixtures) are duplicated across three test files. This was chosen per spec section 3 and is the main reason changed lines exceed the 1,550 budget.
- NIT: `src/ui/StorageGate.tsx:39` has a redundant `pending` ref guard. The reviewer confirmed the double-tap test still fails without both guards, so it is harmless.
- NIT: `src/core/record/answer-record.ts:170` has a needless alias.
- NIT (security): `isAnswerRecord` does not validate the card-string format. There is no reachable sink.

## How to try it
- `npm test`, `npm run e2e`, `npm run test:tooling`
- Corrupt progress by seeding a bad answer record (see `e2e/support/storage-faults.ts` `seedUnreadableProgress`) or disable IndexedDB (`withoutIndexedDB`), then load the app.

## Run metrics
Questions asked 0 · assumptions logged 13 plus A-3 override · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · send-backs 0 · changed lines 1789 (gate count; budget about 1,550).

## Known limitations and follow-ups
- Shapes of schedules, lesson ticks, levels, rank and unfinished deck are not validated on load (A-4). The stories that define them own that.
- Cross-field consistency of an answer record is not checked (A-11).
- No follow-up tasks were created.

Not tracked (below the value bar): the MINOR and NITs above are not bugs, user-visible issues or tests that cannot fail.

## Lessons for the factory (proposals — not applied)
- Test fixtures duplicated across three new test files pushed the change about 15% over the line budget (1789 vs 1,550). Proposal: when the spec forbids sharing locked helpers, have it name one new shared non-locked test-support file up front.
