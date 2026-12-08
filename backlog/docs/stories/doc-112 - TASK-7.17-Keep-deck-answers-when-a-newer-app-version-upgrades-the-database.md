---
id: doc-112
title: 'TASK-7.17: Keep deck answers when a newer app version upgrades the database'
type: other
created_date: '2026-12-08T10:17:00Z'
updated_date: '2026-12-08T10:17:00Z'
---
# TASK-7.17: Keep deck answers when a newer app version upgrades the database

Status: Done · Completed: 2026-12-08 · Epic: TASK-7 — Review the deck · Milestone: m-2 · Requirements: REQ-028.1, REQ-043.3, REQ-053.3 · Branch: doit/TASK-7.17

## What was asked
Follow-up from TASK-7.10. When a newer build raises the IndexedDB version, it closes the connection of a window still running the older build. That window then dropped every later write after logging it. It also showed feedback for answers it never saved. The story asks that the learner is told, and that no unsaved answer is shown as graded. Spec: doit/TASK-7.17/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Superseded is sticky for the page. Only `versionchange` sets it, never `close()`. | yes | Once the DB is newer, this build can never reopen it (VersionError). | Clear the flag on a successful reopen. |
| A-2 | The in-memory store is never superseded. | yes | It has no connection to close. | n/a |
| A-3 | Reload uses `UpdateNoticeContext.reload`, which activates a waiting newer worker first. | yes | A plain reload could serve the old precache again. | `window.location.reload()`. |
| A-4 | Race: the answer commits, then `versionchange` arrives before its schedule or slot write. Those two writes are lost, so one card may be dealt again. The answer record is kept. | yes | `close()` lets the running transaction finish. | Delay `close()` until deck-run's write chain is idle. |
| A-5 | The notice moves focus to its h1, like the gate's other full-screen views. | yes | Same pattern. | No focus move. |

## Clarifications and decisions
Q-1 to Q-3 were auto-accepted at the recommended option (autopilot).
- Q-1 / D-1: a blocking reload notice, with no feedback for an unsaved answer. This keeps REQ-028.1. Stored progress is untouched, so Resume deals the unsaved card again. An in-memory or persisted retry queue was rejected, because the old build can never reopen a newer DB and a queue would be a new cross-version format.
- Q-2: heading "LimitFlash was updated in another window", body "Reload to keep going. Your saved progress is kept.", button "Reload".
- Q-3: append one state to the locked `e2e/layout-sweep.spec.ts`.
- Deviation: StorageGate uses `useSyncExternalStore`, not the effect the spec described, because a lint rule forbids that effect.

## What was built
- `src/storage/progress-store.ts`: `superseded()` and `onSuperseded(listener)`. Only the `versionchange` callback sets the flag, and listeners run once.
- `src/storage/memory-store.ts`: never-superseded stubs.
- `src/ui/deck-run.ts`: when an answer fails to save and the store is superseded, it logs and returns. There is no `show()`, so no feedback appears.
- `src/ui/StorageGate.tsx`: when superseded, it renders only the notice (focused h1, body, Reload button wired to `UpdateNoticeContext.reload`).
- Tests: `src/storage/progress-store.test.ts`, new `src/ui/deck-superseded.acceptance.test.tsx`, and one appended state in `e2e/layout-sweep.spec.ts`.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#2 | unit in progress-store.test.ts | pass | gates/build-1.json, fix-2.json |
| SPEC-02 | AC#1, AC#2 | acceptance: unsaved answer shows no grade | pass | removing the guard fails this test |
| SPEC-03 | AC#1 | acceptance: gate shows notice, progress kept, Reload spy | pass | same |
| SPEC-04 | AC#1 | acceptance: in-flight answer is stored | pass | see review note |
| SPEC-05 | AC#1 | layout-sweep state (375x667, axe) | pass | e2e |
| SPEC-06 | AC#1, AC#2 | lint, typecheck, test, e2e | pass | branch CI green |

- Judge round 1: PASS, 6/6. Its holdout opened version 3 on a second page in real Chromium. The notice showed and no feedback appeared.
- Gate runs: 2. Sendbacks: 0.

## Review
Round 1: no blocking findings. Security review: clean. The event is same-origin, the flag is one-way and fails closed, and Reload is user-click only.

### Non-blocking review notes (deliberately not fixed)
- MINOR: the line budget is 392 against 280. Most of it is the 253-line acceptance test with copied helpers, which the spec asked for. Accepted.
- MINOR: the SPEC-04 test checks event order (superseded, then answer stored). It cannot prove the `addAnswer` transaction started before `versionchange`.
- NIT: `getSnapshot` in StorageGate is an inline closure recreated each render. It is harmless because it returns a boolean.

## How to try it
`npm run lint && npm run typecheck && npm test && npm run e2e`. By hand: start a Basic deck and answer one card. In a second tab of the same origin, run `indexedDB.open('limitflash', 3)`. The first tab shows the notice and no grade appears.

## Run metrics
Questions: 3 (auto-accepted) · assumptions: 5 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 392 (7 source/test files, budget 280).

## Known limitations and follow-ups
Not tracked (below the value bar, all accepted):
- A-4: a rare race can lose the schedule and slot writes for one card. The answer is kept.
- If no newer worker is waiting, Reload lands on the existing "Progress won't be saved on this device" notice. That is not silent.
- Lesson-practice, settings and lesson-tick writes are covered only by the blocking notice.

Follow-ups: none.

## Lessons for the factory (proposals — not applied)
- The spec prescribed an effect that the project's lint rule forbids. Spec drafting could check the lint rules for the planned React pattern.
- The scope budget (280 lines) did not count test helpers the spec itself said to copy. Count tests separately or budget them.
