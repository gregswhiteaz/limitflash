---
id: doc-94
title: >-
  TASK-6.14: Keep the dealt hand's label clear of the highlight ring on wide
  screens
type: other
created_date: '2026-12-08T00:53:00Z'
updated_date: '2026-12-08T00:53:00Z'
---
# TASK-6.14: Keep the dealt hand's label clear of the highlight ring on wide screens

Status: Done · Completed: 2026-12-07 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: none recorded · Branch: doit/TASK-6.14

## What was asked
Follow-up from TASK-6.13. From 560 px wide, the 3 px inset ring on the dealt hand's cell overlapped the label by about 3.5 px in the compact grids. TASK-6.13 fixed only widths below 560 px. Acceptance criteria:
1. Basic at 560 and 1280 px: the label is clear of the marker and inside the cell.
2. Advanced at 375, 560 and 1280 px: the label is clear of the marker.
3. Both screens at 375x667 still fit (`#app-root` bottom <= 659), with one non-colour marker.

Spec: doit/TASK-6.14/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The marked cell gets `padding: 5px 0` in both grids, as in TASK-6.13. | yes | The measured clear margin is 1.5 px in Chromium and 1.93 px in WebKit. | Use 6 px (2.5/2.93 px margin, 2 px taller) |
| A-2 | Advanced's space is reclaimed at every width. The `.feedback` gap before the grid goes 8 to 6 px, the grid `margin-top` 4 to 0, and the caption `margin-bottom` 2 to 0 with `line-height: 16px`. | yes | It saves 14 px against the 10 px the marked row adds. The 375x667 bottom goes from 623.4 to 619.4. | Reclaim below 560 px only |
| A-3 | The new sweep entries reuse existing `open` fixtures by name lookup. | yes | Keeps the file additive. | Copy the fixtures |

## Clarifications and decisions
- Q-1 (marker shape) was auto-accepted as option B. Basic uses the bar marker at every width. Advanced keeps the ring and gets padding. A ring cannot clear a Basic label in a 37.6 px cell at 560 px.
- Because of Q-1, the sweep checks for TASK-6.7 and TASK-6.13 were re-pinned from the ring to the bars from 560 px. No assertion was dropped. This is noted on both tasks.
- D-2: new selectors have specificity (0,3,1) and the base ring rule is untouched. D-3: Advanced's visible label is `.chart-letter`, because `.chart-hand` is visually hidden.

## What was built
- `src/ui/app.css`: the Basic bar marker and `padding: 5px 0` moved out of the `max-width: 559px` media block, so they apply at every width. The Advanced compact highlight cell gets `padding: 5px 0`. The Advanced grid space is reclaimed (A-2).
- `e2e/layout-sweep.spec.ts`: a `markerAt` helper, two appended `SWEEP_STATES` entries, and the Q-1 re-pins. The TASK-6.13 entry now calls `markerAt` instead of its own inline copy.
- `README.md`: the Basic marker sentences now say bars at every width.
- No new dependencies. The Chart screen is unchanged.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Sweep entry: Basic label clearance at 560 and 1280, all 169 cells | Pass | Clear by 1.5 px (Chromium) / 1.93 px (WebKit); minimum 1.0 px inside the cell at 560 |
| SPEC-02 | AC#2 | Sweep entry: Advanced letter clearance at 375, 560 and 1280 | Pass | Clear by 1.5 / 1.93 px |
| SPEC-03 | AC#3 | `markerAt` at 375: bottom <= 659 and one marked cell | Pass | Basic 622.4 (unchanged); Advanced 619.4 (was 623.4) |
| SPEC-04 | Existing and re-pinned checks | Full sweep | Pass | gates fix-4 |
| SPEC-05 | Quality gates | `npm test`, lint | Pass | gates/fix-4.json; Linux CI runs 47955786920 and 47956614588 green |

Judge r1 passed 5/5, with before/after screenshots in doit/TASK-6.14/judge/. At 320 px in Chromium one Advanced letter sits 0.11 px into the ring's side band. This is outside the spec (§11) and was there before this change.

## Review
- Round 1, code review: one MAJOR. The TASK-6.13 entry duplicated the `markerAt` evaluate (about 45 lines). Fixed in round 2, which was clean.
- The security review was skipped because the change is CSS, e2e and README only.

### Non-blocking review notes (deliberately not fixed)
- NIT (r1): the `max-width: 559px` comment mentions a bars rule that now sits outside that block. The change list says the comment was reworded to describe the gap rules only.

## How to try it
`npm test`, then `npx playwright test e2e/layout-sweep.spec.ts`. To view it, answer a Basic or Advanced drill card at 1280 px wide.

## Run metrics
Questions 0 asked (Q-1 auto-accepted) · assumptions 3 · review rounds 2 · judge rounds 1 · gate runs 4 · escalations 0 · changed lines 279 (scope gate warned against a 170 budget).

## Known limitations and follow-ups
- At 320 px in Chromium one Advanced letter overlaps the ring's side band by 0.11 px. It was there before and is out of scope. No task was created because it is not a failure and is invisible in practice.

## Lessons for the factory (proposals — not applied)
- The 170-line budget did not account for the Q-1 re-pins in a locked sweep file or for a helper being shared. The overshoot was mostly deleted duplicate code. When a spec adds a shared helper, the budget should count the callers that move onto it. Alternatively, the spec should say to reuse an existing helper from the start, so review doesn't have to catch it as a MAJOR.
