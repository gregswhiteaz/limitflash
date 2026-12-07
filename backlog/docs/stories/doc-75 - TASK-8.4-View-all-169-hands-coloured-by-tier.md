---
id: doc-75
title: 'TASK-8.4: View all 169 hands coloured by tier'
type: other
created_date: '2026-12-07T15:19:00Z'
updated_date: '2026-12-07T15:19:00Z'
---
# TASK-8.4: View all 169 hands coloured by tier

Status: Done · Completed: 2026-12-07 · Epic: TASK-8 — Browse the chart · Milestone: m-1 · Requirements: REQ-029.5, REQ-004.8, REQ-046.2, REQ-046.3 · Branch: doit/TASK-8.4

## What was asked
The Chart screen gets a Tiers view: a 13x13 grid of all 169 hands, each coloured by its Basic tier and showing the tier number (1-5), with a legend giving the five REQ-004.8 definitions. AC#6 also closes the TASK-8.2 follow-up: ChartGrid must stop capturing Alt/Meta keys and Ctrl+Enter/Space. Spec: doit/TASK-8.4/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The Tiers grid is inert (no grid role, tab stop or handlers). The Tiers view hides the action legend, Cell details, ChartGrid and justification. | yes | Details and justification describe a picked spot, not an all-seats view. | Make cells selectable with a tier-only details panel |
| A-2 | Tier number sits on its own line under the hand class. **Deviation:** the Tiers grid font is 8 px at 320 px (spec said 9 px). | yes | At 9 px the widest hand ("Q4o") had under 1 px spare; at 8 px it has about 2.8 px. | Return to 9 px (risks clipping) or put number inline |
| A-3 | Number is `aria-hidden`; spoken text is "<hand> <Tier name>", e.g. "AA Premium". | yes | Mirrors ChartGrid. | Read "AA 1 Premium" |
| A-4 | Alt/Meta held: ignore every key. Ctrl held: handle only Home/End. Shift unchanged. | yes | Covers AC#6, keeps locked Ctrl+Home/End. | Ignore Alt/Meta only |
| A-5 | Selected hand and spot are kept while Tiers is open. | yes | Chart stays mounted. | Clear selection |
| A-6 | Legend swatches are 16x16 px with a 1 px dark border. | yes | Light Trash/Speculative swatches are near-invisible on white. | No border |

## Clarifications and decisions
Q-1 to Q-3 were auto-accepted at the recommended answer (autopilot).
- Q-1: a "Tiers" toggle (`aria-pressed`), last in the picker row; pressing again or changing Seat/Situation returns to the spot grid.
- Q-2 (flag for review): five new colour tokens. Premium #6d28d9, Strong #1d4ed8, Playable #0f766e (white text), Speculative #f2c94c, Trash #dfe2e6 (dark text). Contrast 5.47 to 13.82.
- Q-3: caption "Tiers"; legend labelled "Tier legend"; cell name "AA Premium".
- D-1/D-2: pure `tierNumber`/`tierGrid` in `tier.ts`; standalone `TierGrid({ highlight? })` for TASK-6.7 reuse. D-6: modifier rule as an early return in `onKeyDown`. D-7: no new e2e file; one appended sweep state.

## What was built
- `src/core/tier/tier.ts` — `TierCell`, `tierNumber`, `tierGrid`.
- `src/ui/TierGrid.tsx` (new) — inert grid with `data-tier`, hidden number and spoken name, optional `highlight`.
- `src/ui/ChartGrid.tsx` — exports `RANKS`, `GridHead`; `onKeyDown` modifier rule.
- `src/ui/Chart.tsx` — view state, Tiers toggle, tier legend.
- `src/ui/app.css` — `--tier-*` tokens, cell and swatch colours, smaller narrow-width font.
- `e2e/layout-sweep.spec.ts` — appended "Chart Tiers view" (additive only).
- `README.md` — Tiers view and key rule.
- Tests: `Chart.tiers.acceptance.test.tsx`, `TierGrid.test.tsx`, `tier.test.ts`.
No new dependencies.

## How it was verified
| SPEC | Covers | Verification | Result |
|---|---|---|---|
| 01-06 | AC#1-6 | `Chart.tiers.acceptance.test.tsx` (53 asserts); mutation check removing the modifier rule fails AC#6 | Pass |
| 07, 08 | tier helpers, TierGrid | unit tests | Pass |
| 09, 10 | layout, a11y | layout-sweep state in 6 projects; axe 0 violations | Pass |

- `npm test`: 147 files, 665 tests; coverage 99.15 % statements. Playwright: 428 passed, 26 skipped (probe-only). Lint, typecheck, format pass.
- Judge: round 1 PASS (10/10). Branch CI run 47850466664 green on Linux fonts.
- Judge end to end: Chromium and WebKit at 320, 375 and 1440 px; tier counts match the TSV (6/14/21/32/96).

## Review
No blocking findings. 1 review round, 1 judge round.

### Non-blocking review notes
- MINOR: the 8 px font at 320 px deviates from A-2 and is small (judge J-1-01, LOW). Accepted.
- MINOR: A-5 (selection kept across Tiers) has no repo test (code review, judge J-1-02). Judge confirmed it in the browser.
- NIT: the edited README line runs over the wrap width.

## How to try it
`npm test`, `npx playwright test -g Chart`, then open Chart and press "Tiers".

## Run metrics
Questions 3 (auto-accepted) · assumptions 6 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · about 690 changed code lines vs budget 620 (warn band; the new acceptance file copies helpers).

## Known limitations and follow-ups
- [trainer] Ask the user to check the 8 px Tiers grid legibility on small phones (J-1-01). Owner: this task's review.
- TierGrid's `highlight` prop is ready for TASK-6.7 (Basic feedback).
- Not tracked (below the value bar): A-5 repo test, README line wrap.

## Lessons for the factory (proposals — not applied)
- Spec A-2 chose 9 px from a measurement that only held for the spot grid; require the font/clip margin to be measured for the new component before the spec fixes a size.
