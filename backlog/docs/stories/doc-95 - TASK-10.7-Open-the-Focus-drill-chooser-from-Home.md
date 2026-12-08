---
id: doc-95
title: 'TASK-10.7: Open the Focus drill chooser from Home'
type: other
created_date: '2026-12-08T01:25:00Z'
updated_date: '2026-12-08T01:25:00Z'
---
# TASK-10.7: Open the Focus drill chooser from Home

Status: Done · Completed: 2026-12-07 · Epic: TASK-10 — Tune the drills · Milestone: m-2 · Requirements: REQ-010, REQ-020 · Branch: doit/TASK-10.7

## What was asked
Add a Focus drill entry to Home between Advanced drill and Chart (order: Learn, Basic, Advanced, Focus drill, Chart, Progress, Settings). It opens a chooser with a Seat group (Any/Early/Middle/Late/Blinds) and a Level (Any unlocked level, Level 1-6). Defaults are Any / Any unlocked level, and the learner can go back to Home. Spec: doit/TASK-10.7/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Selection is local React state. It resets to the defaults on every open and nothing is stored. | yes | AC#3 asks for defaults on appearance. Storing would add a persisted format. | Keep the last choice in session or in `settings`. |
| A-2 | Radio values are the filter ids (`any`, `early`..`blinds`; `any`, `1`..`6`). Names are `focus-group` and `focus-level`. | yes | Match `SeatGroup` and `Level`. Not shown to the user. | Use label text as values. |
| A-3 | All seven level radios are enabled whatever is unlocked. | yes | TASK-10.6 owns disabling. There is no Start button yet. | Read unlocked levels now. |
| A-4 | Fieldsets reuse `settings-options` (44 px rows, radio look) and add `focus-options` for wrapping. | yes | Reuses the TASK-2.17 look without copying CSS. | Copy the rules or rename to a shared class. |

## Clarifications and decisions
Q-1..Q-10 were auto-accepted, with no user questions. Q-1 was the new route. Q-2..Q-10 re-pinned the locked tests that assert the Home list (9 test files plus `home.html`). They were re-pinned by inserting the Focus drill entry, and no assertion was dropped. The change is noted on the owner tasks TASK-1.1, 2.2, 2.15, 3.1, 4.1, 5.8, 6.1, 7.6, 8.1, 9.1 and 10.2.

## What was built
- `src/core/focus/focus-filter.ts` (+ test): pure `FocusFilter` type, group and level lists, `DEFAULT_FOCUS_FILTER`, label helpers.
- `src/ui/FocusDrill.tsx` (+ `FocusDrill.acceptance.test.tsx`): the chooser screen with two radio fieldsets.
- `src/ui/routes.ts`: registers `{ id: 'focus', label: 'Focus drill', path: '/focus', order: 4 }`. The ACTIVITIES slot already existed.
- `src/ui/app.css`: `.focus-options` wrapping so it fits 375x667.
- `e2e/layout-sweep.spec.ts`: one new sweep state. `README.md`: Focus drill paragraph.
- Re-pinned Home-list tests: `e2e/smoke.spec.ts`, `AdvancedDrill.test.tsx`, `BasicDrill.test.tsx`, `Chart.acceptance.test.tsx`, `deck-resume.acceptance.test.tsx`, `Learn.test.tsx`, `Progress.acceptance.test.tsx`, `Settings.acceptance.test.tsx`, `__snapshots__/home.html`, `App.test.tsx` and `deck-drill.test.tsx`. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..03 | Home entry, chooser, defaults, reset on open | Locked happy-dom acceptance test (22 asserts) plus real app in Chromium and WebKit | PASS | judge/round-1.json |
| SPEC-04 | Filter lists, default, labels | Unit tests (8 asserts) | PASS | focus-filter.test.ts |
| SPEC-05 | Fit at 375x667 | Layout sweep. Bottom at 490.9 (limit 659). | PASS | judge screenshots |
| SPEC-06 | Keyboard and screen-reader group names | Judged in the real app | PASS | judge/ |
| SPEC-07 | README | Read | PASS | README.md |

- Gates ran twice. CI run 47960667123 is green.
- Judge round 1 PASS on all 7 items. No failures or send-backs.

## Review
Round 1 had no blocking findings. The security review was skipped because the chooser is static.

### Non-blocking review notes (deliberately not fixed)
- MINOR: leftover `filter(() => false)` stub filters in two re-pinned locked tests (`AdvancedDrill.test.tsx`, `Progress.acceptance.test.tsx`).
- MINOR: 358 changed lines against a budget of 330.

## How to try it
`npm test`, then run the app and open Home -> Focus drill. Run the layout sweep e2e for the 375x667 fit.

## Run metrics
Questions asked 0 · assumptions logged 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 358.

## Known limitations and follow-ups
- The chooser has no Start button, so the choice has no effect yet. TASK-10.1 adds it in m-2.
- Locked levels are not disabled yet. TASK-10.6 owns that.
- Neither needs a new task.

## Lessons for the factory (proposals — not applied)
- Adding a Home entry re-pins about 9 locked tests. The spec could list the Home-list tests up front, so Q-2..Q-10 aren't discovered one at a time.
