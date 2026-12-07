---
id: doc-72
title: >-
  TASK-1.17: Make the Advanced feedback chart grid fit on CI and stop the levels
  drill test timing out
type: other
created_date: '2026-12-07T14:02:00Z'
updated_date: '2026-12-07T14:02:00Z'
---
# TASK-1.17: Make the Advanced feedback chart grid fit on CI and stop the levels drill test timing out

Status: Done (AC#4 ticked by the orchestrator after main's run) · Completed: 2026-12-07 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: REQ-047.3 · Branch: doit/TASK-1.17

## What was asked
Main CI run 47833144747 went red after TASK-6.4 merged, in two places. (1) The layout-sweep state "Advanced drill feedback with chart grid, deck progress, End deck and level 6 unlocked, longest line" measured 673 px against 667 at 375x667 in all 6 projects. (2) The 50-card loop in `src/ui/AdvancedDrill.levels.test.tsx` took 5,902 ms against vitest's 5,000 ms default. Spec: doit/TASK-1.17/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (auto-accepted) | Win back space in the compact grid only: rows 14 → 13 px, top margin 8 → 4 px, caption gap 4 → 2 px. Saves exactly 20 px in any font, so CI goes from 673 to about 653 of 667. | yes | Smallest visible change. The alternatives were hiding the caption, 12 px rows, or a smaller notice, and the last left too little room. | Revert the three values in `.chart-grid-compact` in `src/ui/app.css`. |
| A-1 | Spare is measured as `#app-root` bottom at 375x667 and must be ≤ 659 (8 px spare). | yes | `scrollHeight` cannot show spare. | Remove the check in `e2e/layout-sweep.spec.ts`. |
| A-2 | A comment above the levels test explains the 30_000 ms timeout (5,902 ms on CI). | yes | Precedent in TASK-1.16. | Delete the comment. |
| A-3 | The levels test is locked by TASK-5.7, not TASK-5.6 as the task text says. The orchestrator unlocked it under 5.7 (recorded in TASK-5.7's state history). | n/a | TASK-5.6 does not lock this file. | n/a |

## What was built
- `src/ui/app.css`: the three compact-grid values above, and the comment now says 13 px rows. The Chart screen grid is unchanged.
- `e2e/layout-sweep.spec.ts`: an additive spare check in the TASK-6.4 chart-grid state. It sets 375x667, asserts `#app-root` bottom ≤ 659, and restores the viewport in `finally`.
- `src/ui/AdvancedDrill.levels.test.tsx`: the A-2 comment and the closer `}, 30_000);`. No assertion changed.
- `README.md`: "14 px rows" → "13 px rows".
- Diff: 4 files, 19 insertions, 6 deletions.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Chart-grid sweep locally, then CI | PASS | 6/6 locally. CI run 47835575963: E2E 408 passed, state green in all 6 projects. |
| SPEC-02 | AC#1, AC#2 | Diff of app.css | PASS | 4 `-` / 4 `+` lines only. |
| SPEC-03 | AC#2 | TASK-6.4 acceptance and ChartGrid tests | PASS | 6/6, files untouched. |
| SPEC-04 | AC#3 | Diff of the levels test | PASS | Only `-});`, the comment, `+}, 30_000);`. The test took 4,961 ms on branch CI. |
| SPEC-05 | AC#3, AC#4 | Full gates and CI | PASS (AC#4 post-merge) | `npm test` 645/645, lint and typecheck clean. Branch CI run 47835575963 green in every job. |
| SPEC-06 | AC#2 | grep | PASS | One "13 px rows", no "14 px rows". |

- Judge round 1: PASS 6/6. Real-app run at 375x667 in Chromium and WebKit showed no scroll, 169 cells, one outlined cell, and content bottom about 579.
- AC#4 (main green after the merge) was not provable before merging. The orchestrator ticks it after main's run.

## Review
Code review round 1: no blocking findings. Security review skipped (CSS and test timing only).

### Non-blocking review notes (deliberately not fixed)
- NIT, `e2e/layout-sweep.spec.ts:1630`: the spare check's viewport save/restore duplicates the 320 px block above it. Correct as is.

## How to try it
`npm test && npm run lint && npm run typecheck`, then `npx playwright test e2e/layout-sweep.spec.ts -g "chart grid"`. Or run `npm run dev` and answer an Advanced card at 375x667.

## Run metrics
Questions: 1 (auto-accepted) · assumptions logged: 3 (A-1, A-2, A-3) · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: +19 / -6.

## Known limitations and follow-ups
- Scope concern, not tracked (infra-only-real-failures rule): other heavy loop tests have no timeout and sit well under the limit. The closest is `AdvancedDrill.levels.test.tsx:153` at 1.8 s (20 gated deals). The others are `blind-defence` at 930 ms, `reraise` at 893 ms, `limpers` at 551 ms, `BasicDrill` at 386 ms, `AdvancedDrill.test` at 168 ms and `actions` at 145 ms. None has failed.
- Follow-ups: none.

## Lessons for the factory (proposals — not applied)
- The TASK-6.4 spec measured fit on macOS fonts only. CI's Linux fonts add about 30 px (643 locally vs 673 on CI), mostly from longer reasons wrapping to 3 lines. Proposal: fit-critical layout specs should leave 30 px or more of headroom on macOS measurements, or push the branch so CI proves the fit before merging. The autopilot rule already pushes for CI-only SPEC items. Layout fit should count as one.
