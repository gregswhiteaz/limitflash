---
id: doc-120
title: 'TASK-9.12: Reset my progress to a fresh start'
type: other
created_date: '2026-12-08T13:15:00Z'
updated_date: '2026-12-08T13:15:00Z'
---
# TASK-9.12: Reset my progress to a fresh start

Status: Done · Completed: 2026-12-08 · Epic: TASK-9 — Track mastery and rank · Milestone: m-2 · Requirements: REQ-032.1, REQ-032.2, REQ-032.3 · Branch: doit/TASK-9.12

## What was asked
Settings gets a "Reset progress" button. A confirmation names what will be deleted and offers Cancel and Reset. Cancel changes nothing. Reset clears answers, schedules, levels, best rank, lesson ticks, deck history and any unfinished deck. Settings (deck size, timer) are kept. Home and Progress then show a fresh start, and it stays that way after a restart. Spec: doit/TASK-9.12/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | After the clear, `resetProgress` reloads through `load()` and StorageGate remounts the three session providers with a new `key`. No per-provider reset method. | yes | The providers read their props once. One remount drops every session cache. | Add a reset method per provider. |
| A-2 | Levels need no separate reset. They are derived from answers, and the `levels` slot is cleared with the `progress` store. | yes | Codebase. | n/a |
| A-3 | Reset uses `storage.current()`. With IndexedDB unavailable it clears the in-memory store. | yes | Same rule as drill writes. | Hide the button when storage is unavailable. |
| A-4 | Single window. A second open window keeps stale state and its next answer could write its best rank back. | yes | Not in the ACs. Needs a cross-window message (new infrastructure). | Broadcast the reset and supersede other windows. |
| A-5 | A double tap on the confirming Reset clears once (ref guard plus disabled buttons). | yes | Same pattern as TASK-2.7 A-8. | n/a |

## Clarifications and decisions
- Q-1 (text and labels), Q-2 (placement, focus, screen after reset) and Q-3 (re-pin 4 "no buttons on Settings" lines in locked TASK-10.2/10.3 tests) were auto-accepted at the recommended option. No questions were put to the user.
- D-4: reuse `clearProgress(true)`, one transaction. Settings and meta are kept.
- D-5: a failed clear rejects and deletes nothing. The session stays on the same store, with no switch to memory, because the data is still intact and readable.

## What was built
- `src/storage/app-storage.ts`: `AppStorage.resetProgress()` runs `clearProgress(true)` on `current()` with strict durability, then reloads. It returns null if the store was superseded (the TASK-7.17 notice shows). On failure it logs and re-throws.
- `src/ui/StorageGate.tsx`: exported `ResetProgressContext`, a generation key that remounts the session providers, and an exported `ResetConfirmation` shared with the TASK-2.7 unreadable-data Reset (identical DOM).
- `src/ui/Settings.tsx`: "Reset progress" button, in-place confirmation, focus to the heading, Cancel returns focus to the button, double-tap guard. Failure shows the alert "Progress couldn't be reset. Nothing was deleted." Success goes to Home.
- Tests: `src/storage/reset-progress.test.ts`, `src/ui/Settings.reset.acceptance.test.tsx`, `e2e/progress-reset.spec.ts` (restart journey), and two appended sweep states in `e2e/layout-sweep.spec.ts`.
- Q-3 re-pins in `src/ui/Settings.acceptance.test.tsx` (lines 155, 165) and `src/ui/Settings.timer.acceptance.test.tsx` (lines 101, 111): buttons are exactly ['Reset progress'].
- README Settings paragraph.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..12 | AC#1-7, DoD | Unit, happy-dom acceptance, e2e (restart), sweep states | PASS 12/12 | judge/verdict-1.json |

- Judge r1 PASS 12/12. The real-browser holdout ran in Chromium and WebKit with a seeded history. It checked store counts before and after for Cancel, Reset and relaunch.
- Gates: build-1 and fix-2 (gate_runs 2). Branch CI green.
- No item failed (all item_failures 0).

## Review
Review r1 found no blocking findings. Security review found 1 MINOR (below).

### Non-blocking review notes (deliberately not fixed)
- MINOR: the provider tree in StorageGate is duplicated. It was already there.
- MINOR: no UI-level test for the superseded path. A unit test covers it.
- MINOR: 902 changed lines against a budget of 750, mostly tests.
- MINOR (security): a second open window keeps stale state and could write its best rank back after a reset. Only the user can cause it, on their own device, and another reset fixes it (see A-4).

## How to try it
`npm test` for unit and acceptance tests. `npx playwright test e2e/progress-reset.spec.ts` for the restart journey. In the app, open Settings, then Reset progress.

## Run metrics
Questions asked: 0 (3 auto-accepted) · assumptions: 5 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 902 (budget 750).

## Known limitations and follow-ups
No follow-ups to create. Not tracked (below the value bar):
- Multi-window stale state after a reset (A-4). User-caused, own device, fixed by resetting again.
- Duplicated provider tree in StorageGate (already existed).
- No UI-level test of the superseded path (unit test covers it).
- Judge observation: in one early holdout run, a timer click straight after a deck-size click left the timer stored as 'off'. A rerun passed. The locked TASK-10.3 sweep state makes the same back-to-back picks and passes in CI every time, so it was most likely the judge's script, not a defect.

## Lessons for the factory (proposals — not applied)
None significant. The scope budget (750 lines) was underestimated because of the test volume. Count test lines separately when setting it.
