---
id: doc-118
title: 'TASK-10.5: Pause the countdown while the app is hidden'
type: other
created_date: '2026-12-08T12:28:00Z'
updated_date: '2026-12-08T12:28:00Z'
---
# TASK-10.5: Pause the countdown while the app is hidden

Status: Done · Completed: 2026-12-08 · Epic: TASK-10 — Tune the drills · Milestone: m-2 · Requirements: dreams/limit-flash/requirements.md · Branch: doit/TASK-10.5

## What was asked
While the answer timer is on, the countdown must stop when the app is hidden (tab switch, app switcher) and resume where it left off when shown again. Timer Off is unchanged. Spec: doit/TASK-10.5/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Visibility comes from two optional `Clock` members (`hidden?()`, `onVisibilityChange?(fn)`), not a new prop. A clock without them counts as always visible. | yes | `clock` is already threaded everywhere; TASK-10.4 fake clocks still type-check. | Add a separate `Visibility` prop. |
| A-2 | While hidden the countdown keeps its last value. | yes | Right value is there on show, with no flash. | Remove the span while hidden. |
| A-3 | A card first shown while hidden starts paused; its full time starts when the page is shown. | yes | Follows from "pauses while hidden" (e.g. deck mounts after the async store open). | Start counting at mount. |
| A-4 | If the deadline passed before the hide event was handled, the card times out right after show (0 ms timer), never while hidden. | yes | Deadline arithmetic. | Time out from the hide handler. |
| A-5 | The visibility subscription runs only while the timer is on. | yes | Timer-Off answer time stays exactly as today. | Subscribe always. |

## Clarifications and decisions
- Q-1 (auto-accepted): hidden time is excluded from the stored `answerMs` while the timer is on. The median answer time in the summary therefore leaves out hidden time when the timer is on. Timer Off is unchanged.
- Q-2 (auto-accepted): no re-pins of TASK-10.4's locked tests. New tests are in new files.
- Out of scope: pausing on blur, pagehide or freeze.

## What was built
- `src/ui/countdown.ts`: `Clock` gains optional visibility hooks. `BROWSER_CLOCK` implements them over `document`. `useCountdown` can be paused.
- `src/ui/deck-run.ts`, timer on only: shifts the start by hidden time, starts a card paused if shown while hidden, and excludes hidden time from `answerMs`. Hidden time on one card is reset so it does not carry into the next.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..10 | AC#1–3, timer Off | jsdom acceptance and unit tests; one e2e (emulated visibility + Playwright clock) in Chromium and WebKit | PASS | `src/ui/answer-timer-hidden*.test.tsx`, `e2e/answer-timer-hidden.spec.ts` |

- Judge r1: PASS 10/10; a real-browser holdout checked AC#1–3 and timer Off. Branch CI green. Gate runs: 4.

## Review
Round 1: 0 blocking, 2 MINOR, 1 NIT. The carry-over MINOR was fixed (hidden time on card 1 no longer shortens card 2; the new test fails if the reset is removed). Security review skipped (no security-relevant surface).

### Non-blocking review notes (deliberately not fixed)
- MINOR: copied test helpers (budget 755 against 550). Accepted.
- NIT: a tick due within a few ms of the hide event could still fire. Theoretical.

## How to try it
`npm test`; `npx playwright test e2e/answer-timer-hidden.spec.ts`.

## Run metrics
Questions 2 (auto-accepted) · assumptions 5 · review rounds 1 · judge rounds 1 · gate runs 4 · escalations 0 · about 3300 lines added across 25 files, including task artifacts. Source changes are countdown.ts and deck-run.ts (about 59 lines), the rest is tests.

## Known limitations and follow-ups
- Pausing on blur, pagehide or freeze is not handled (out of scope).
- Not tracked (infra, below the value bar): test-helper duplication over budget, which has not caused a failure. Not tracked: the theoretical few-ms tick race.

## Lessons for the factory (proposals — not applied)
None. The run was clean.
