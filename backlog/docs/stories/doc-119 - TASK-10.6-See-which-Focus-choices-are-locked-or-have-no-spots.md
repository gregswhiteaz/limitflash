---
id: doc-119
title: 'TASK-10.6: See which Focus choices are locked or have no spots'
type: other
created_date: '2026-12-08T12:51:00Z'
updated_date: '2026-12-08T12:51:00Z'
---
# TASK-10.6: See which Focus choices are locked or have no spots

Status: Done · Completed: 2026-12-08 · Epic: TASK-10 — Tune the drills · Milestone: m-2 · Branch: doit/TASK-10.6

## What was asked
In the Focus chooser, show which Level choices are locked or have no drillable spots, so the user cannot pick a dead combination. Spec: doit/TASK-10.6/spec.md (11 SPEC items, 7 ACs).

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The "No spots" note sits outside the `<label>`, in a per-option `<span class="focus-option">`. The label text stays "Level n". | yes | Locked tests find radios by exact label text. The note becomes the accessible description. | Move the note into the label and fix the lookups. |
| A-2 | Disabled look is a dashed ring and `--text-muted` text, with no opacity. | yes | Disabled controls are exempt from axe contrast, but the note text is not. The 44 px target is unchanged. | Use lower opacity. |
| A-3 | "Any" level uses the same `hasFocusSpots` rule. With chart v1 it is never disabled. | yes | One generic rule, no special case. | Never disable Any. |
| A-4 | UI tests unlock levels with a fixture of 50 Correct Advanced answers per level below n. Each test asserts `unlockedLevels(history)` first. | yes | Same approach as `focus-deck.acceptance.test.tsx`. | Inject unlocked levels as a prop (a new public prop). |

## Clarifications and decisions
Q-1 to Q-4 were auto-accepted at the recommended option; no user questions were asked.
- Q-1 (text and layout): each empty level gets its own "No spots" note. Locked levels share one note, "Locked levels unlock in order at 90% accuracy." Notes are tied to radios with `aria-describedby`.
- Q-2: a checked level that becomes empty stays checked, and Start is disabled.
- Q-3: TASK-10.7 `FocusDrill.acceptance.test.tsx:141` and TASK-10.1 `FocusDrill.drill.acceptance.test.tsx:105-109` are re-pinned. Both said locked levels stay enabled, which this story reverses. No assertion was dropped.
- Q-4: TASK-10.7 `FocusDrill.acceptance.test.tsx:152-154` is re-pinned to Late + Level 1. This came from the builder's blocked.json in the first build attempt.

## What was built
- `src/core/focus/focus-filter.ts`: `focusLevelState` (open / locked / no-spots; no-spots wins) and `emptyFocusCombinations`, both computed from `DRILLABLE_SPOTS`. Nothing is hard-coded.
- `src/ui/FocusDrill.tsx`: Level radios disabled when not open. Per-level note `focus-no-spots-<level>` and shared `focus-locked-note`.
- `src/ui/app.css`: `.focus-option`, `.focus-note`, disabled dashed ring and muted text.
- `e2e/layout-sweep.spec.ts`: one additive sweep state (Blinds with levels 1 and 2 unlocked). At 375x667 the Start button bottom is at 568 px against a 625 px limit.
- `README.md`: Focus drill paragraph updated.
- Tests: new `focus-empty.acceptance.test.ts`, new `FocusDrill.disabled.acceptance.test.tsx`, plus a unit test in `focus-filter.test.ts` and the three re-pins above.
- No new dependencies. About 468 changed lines in 10 files.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..06 | Disabled and notes in the UI | `FocusDrill.disabled.acceptance.test.tsx` (locked) | PASS | gates/, judge r1 |
| SPEC-07 | Empty pairs match DRILLABLE_SPOTS | `focus-empty.acceptance.test.ts` (locked) | PASS | judge r1 |
| SPEC-08 | `focusLevelState` | unit test | PASS | judge r1 |
| SPEC-09 | Layout at 375x667 | Playwright layout sweep | PASS | judge r1 |
| SPEC-10, 11 | Re-pins, README | tests, review | PASS | judge r1 |

- Judge r1: PASS 11/11, test suite and end-to-end PASS. A real-browser holdout covered all 30 group and level pairs.
- Gate runs: 2 (the second was a fix; PASS). Branch CI is green.

## Review
Review r1 had no blocking findings. Security review was skipped (UI and pure logic only).

### Non-blocking review notes (deliberately not fixed)
- NIT `src/ui/FocusDrill.tsx:84`: `aria-describedby` uses a nested ternary. Optionally compute `describedBy` before the JSX.

## How to try it
`npm test`, then `npx playwright test e2e/layout-sweep.spec.ts`. In the app, open Focus drill, pick a group and look at the Level radios.

## Run metrics
Questions asked 0 (4 auto-accepted) · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 468.

## Known limitations and follow-ups
- None identified. With chart v1 no group and level pair is empty, so "No spots" is exercised only by tests and the computed rule.

## Lessons for the factory (proposals — not applied)
- The scope budget said 9 files, but the spec's own file list has 10. The spec writer should count its file list before setting the budget.
- A locked test blocked the first build attempt (Q-4). The spec step should grep locked tests for assertions that contradict the new behaviour, so every re-pin is listed up front.
