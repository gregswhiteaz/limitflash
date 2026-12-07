---
id: doc-78
title: 'TASK-9.3: Reach the Solid and Casino-ready ranks'
type: other
created_date: '2026-12-07T16:33:00Z'
updated_date: '2026-12-07T16:33:00Z'
---
# TASK-9.3: Reach the Solid and Casino-ready ranks

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-031 (031.4, 031.5) · Branch: doit/TASK-9.3

## What was asked
Extend the rank function so Solid and Casino-ready are reachable. Solid needs Regular, all 6 levels and at least 90.0% over the last 200 Advanced cards. Casino-ready needs Solid, at least 95.0% over those 200, all 8 situations among them, and no Major error in the last 100. Retry records are excluded. Progress shows the rank. Spec: doit/TASK-9.3/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Each window is the last N or fewer counted Advanced cards, with no "full N" check. An empty no-Major window is met. An empty situations window is not. | yes | Same as the shipped accuracy rule. Level 6 needs 250 cards, so the window is full in practice. | Add a full-window check. |
| A-2 | A Major error is a card with `major === true`. A time-out is Wrong but never Major. | yes | The record field is the single source. | Also require `grade === 'wrong'`. |
| A-3 | No layout-sweep change, because Progress markup is unchanged. | yes | Lean CI. Only the rank word is longer. | Add a "Progress at Casino-ready" sweep state. |
| A-4 | The 8 required situations are listed literally from `SITUATIONS`. | yes | Matches the REQ-031.5 list. | Derive from `DRILLABLE_SPOTS`. |

## Clarifications and decisions
No questions asked. Additive re-pins were made in `rank.test.ts` (owner TASK-9.2).

## What was built
The rank function in `src/core/rank/` now evaluates Solid and Casino-ready from the Advanced answer pool. Record format, storage and CI are unchanged. Progress shows "Casino-ready" through its existing rank text.

## How it was verified
| Covers | Verification | Result |
|---|---|---|
| ACs 1-6, DoD 1 | Locked acceptance tests `rank-casino-ready.acceptance.test.ts` (30 asserts) and `Progress.casino-ready.acceptance.test.tsx` (5 asserts) | Pass |
| End to end | Chromium run: Casino-ready, then a real Major answer, then Solid. axe reported 0 violations. | Pass |
| Holdout | 1,500 random histories matched. The 200-card situations window was proven at the 200th and 201st cards. A time-out is not Major. | Pass |

Judge r1: PASS 11/11. Gate runs: 2.

## Review
One round. No blocking findings.

### Non-blocking review notes (deliberately not fixed)
- MINOR: the situations window edge (200th and 201st card) is not tested in the repo. The judge proved it in the holdout.

## Run metrics
Questions 0 · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · 14 files, +2594 lines.

## Known limitations and follow-ups
None.

## Lessons for the factory (proposals — not applied)
None. The run was clean.
