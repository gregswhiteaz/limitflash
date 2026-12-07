---
id: doc-79
title: 'TASK-9.4: See how well I recall cards I once missed'
type: other
created_date: '2026-12-07T16:52:00Z'
updated_date: '2026-12-07T16:52:00Z'
---
# TASK-9.4: See how well I recall cards I once missed

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-030.7, REQ-030.9, REQ-014.3 · Branch: doit/TASK-9.4

## What was asked
Progress shows "Missed-card recall". It is the accuracy of the first review of each card after a Wrong answer, with the review count, the 80% target and a Target met / Below target mark. Retry answers are left out, and lesson Wrongs count. Spec: doit/TASK-9.4/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | Card identity is `cardKey(hand, spot)`. Mode is not part of the key, so a lesson answer with no spot and a Basic answer on the same hand are one card. | yes | Key by mode + hand + spot |
| A-2 | Focus records count as Wrong events and as reviews. | yes | Exclude Focus |
| A-3 | "Time order" is the stored array order, oldest first, with no re-sort. | yes | Stable sort by `answeredAt` |
| A-4 | Wrong means `timedOut` or grade wrong. "Target met" uses `meetsPercent(acc, 80)` on the raw ratio. | yes | — |
| A-5 | The layout sweep gets three extra `expect`s in the existing "Progress with seeded history" state, not a new state. | yes | Add a new sweep state |

## Clarifications and decisions
Both were auto-accepted as recommended.
- Q-1 / D-2: the section sits between Mastery and Levels. It is the first target shown on Progress, "Target: 80%".
- Q-2 / D-1: one pending flag per card. A Wrong then a lesson Wrong then a Correct on one card is one review.

## What was built
- `src/core/recall/recall.ts` (new, pure): `missedCardRecall`, `recallTargetMark`, `reviewsText`, `RECALL_TARGET_PERCENT`. It reuses `cardKey`, `accuracyOf` and `meetsPercent`.
- `src/ui/Progress.tsx`: new "Missed-card recall" section with the figure, the review count, the target and the mark. The mark is hidden at 0 reviews.
- `e2e/layout-sweep.spec.ts`: three additive `expect`s.
- `README.md`: Progress paragraph.
- Nothing new is stored. The figure is derived from the history.

## How it was verified
| SPEC item | Verification | Result |
|---|---|---|
| SPEC-01–07 | `src/core/recall/recall.acceptance.test.ts` | pass |
| SPEC-08 | `src/core/recall/recall.test.ts` | pass |
| SPEC-09 | `src/ui/Progress.recall.acceptance.test.tsx` | pass |
| SPEC-10 | Layout sweep "Progress with seeded history" | pass |
| SPEC-11, SPEC-12 | `npm test`, lint, typecheck, README grep | pass |

- Judge round 1: PASS 12/12.
- Holdout: 3,000 random histories matched an independent counter. 7999/10000 reads Below target.
- End to end in Chromium: the seeded AC#1 history plus real play. axe found 0 violations.

## Review
One review round. There were no blocking findings.

### Non-blocking review notes (deliberately not fixed)
- MINOR (same as judge J-1-01): no repo test covers the raw-vs-rounded target edge. The behaviour is correct and was proven in the holdout.

## How to try it
`npm test -- src/core/recall src/ui/Progress.recall`, or `npm run dev` and open Home, then Progress.

## Run metrics
2 questions (auto-accepted) · 5 assumptions · 1 review round · 1 judge round · 2 gate runs · 0 escalations · +393/−22 lines across 7 files.

## Known limitations and follow-ups
None.

Not tracked: the raw-vs-rounded target edge has no repo test. The code is correct and the holdout covers it.

## Lessons for the factory (proposals — not applied)
None. The run was clean.
