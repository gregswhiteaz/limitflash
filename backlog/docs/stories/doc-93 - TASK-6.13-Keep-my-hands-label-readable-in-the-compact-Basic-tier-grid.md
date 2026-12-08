---
id: doc-93
title: 'TASK-6.13: Keep my hand''s label readable in the compact Basic tier grid'
type: other
created_date: '2026-12-08T00:17:00Z'
updated_date: '2026-12-08T00:17:00Z'
---
# TASK-6.13: Keep my hand's label readable in the compact Basic tier grid

Status: Done · Completed: 2026-12-07 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Branch: doit/TASK-6.13

## What was asked
Below 560 px the Basic feedback tier grid is compact (8 px text). The dealt hand's 3 px outline ring sat on the label and hid it. The label had to stay readable at 320 and 375 px, and the marker still had to be clear without colour. Spec: doit/TASK-6.13/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The marked compact cell gets `padding: 5px 0` below 560 px (row grows 10 px). | yes | 4 px left only 0.5–0.8 px between glyph and bar. 5 px leaves 1.5–1.8 px, enough for Linux CI fonts. | Use 4 px. |
| A-2 | Breakpoint is `@media (max-width: 559px)`, mirroring the existing `min-width: 560px` block. | yes | The sweep checks widths 559 and 560. | Base rule plus an override in the 560 block. |
| A-3 | The new sweep entry checks all 169 cells as the marked cell by moving `data-highlight` in the DOM. | yes | The fixture's K8s is not the widest label. Q4o is the worst case at 320 px. | Check only the dealt cell. |
| A-4 | The new entry reuses the TASK-6.7 entry's `open` by name from `SWEEP_STATES`. | yes | Avoids copying a 35-line fixture (jscpd). | Copy the fixture. |

## Clarifications and decisions
- Q-1 (auto-accepted): two 3 px inset bars (above and below the text), padding `5px 0`, no outline, below 560 px. The TASK-6.7 sweep check was re-pinned to this with no assertion dropped (noted on TASK-6.7).
- F-1 (recorded deviation, approved fix brief): CI failed the 375x667 fit on Linux fonts, so about 14 px was reclaimed below 560 px (see What was built).

## What was built
- `src/ui/app.css`: new `@media (max-width: 559px)` rule for `.chart-grid.chart-grid-tiers-compact td[data-highlight]`. It sets `padding: 5px 0`, removes the outline, and draws two inset 3 px `--ink-dark` bars. The base highlight rule is unchanged, so Advanced and the ≥560 px layout are byte-identical to main.
- F-1, same media block: the feedback gap above the compact grid goes 8 to 6 px (`.feedback:has(+ .chart-grid-tiers-compact)`). The grid's top margin goes 4 to 0. The caption's bottom margin goes 2 to 0, with `line-height: 16px`. Net 14 px reclaimed against the 10 px the marked row adds.
- `e2e/layout-sweep.spec.ts`: re-pinned the TASK-6.7 outline loop (bars and no outline below 560 px, ring kept from 560 px, other cells also `box-shadow: none`). Added one `SWEEP_STATES` entry, "Basic drill feedback tier grid, hand label clear of the marker".
- `README.md`: the Basic feedback sentence now says bars below 560 px, outline from 560 px.
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..04 | Label clear, single marker, no fit regression, other layouts unchanged | Layout sweep (Chromium + WebKit), greyscale view, height measure, diff against main | PASS 4/4 | doit/TASK-6.13/judge/ (before/after screenshots) |

- All 169 cells at 320 and 375 px in both engines: labels clear of the bars by 1.5–1.79 px from the outer edge.
- Greyscale view shows a single marker.
- The tallest Basic feedback ends at 622.4 locally (main 626.4).
- Gates: 4 runs. Branch CI run 47948428359 failed the 375x667 fit on Linux fonts (667.4 vs 659). After F-1, CI run 47950281676 is green.
- Judge: round 1 PASS.

## Review
No blocking findings in either round.

### Non-blocking review notes (deliberately not fixed)
Round 1 had 1 NIT and round 2 had 1 NIT. Details are in doit/TASK-6.13/reviews/round-1/ and round-2/.

## How to try it
Run `npm test`, then the e2e layout sweep. Or open a Basic drill at 320–559 px wide, answer a card, and look at the marked cell in the tier grid.

## Run metrics
Questions 0 (Q-1 auto-accepted) · assumptions 4 · review rounds 2 · judge rounds 1 · gate runs 4 · escalations 0 · sendbacks 0.

## Known limitations and follow-ups
- [trainer] TASK-6.14 (created): the same ring-over-label overlap at ≥560 px (Basic, possibly Advanced). It was measured, so it is a reproduced user-visible bug.

## Lessons for the factory (proposals — not applied)
- The CI fit headroom on Basic feedback at 375x667 was only about 2 px, and local fonts differ from Linux CI fonts. The spec and builder should state that any story adding height there must reclaim space up front. The local 23 px margin estimate in A-1 was wrong on CI by about 8 px, which cost a CI failure and a fix round.
