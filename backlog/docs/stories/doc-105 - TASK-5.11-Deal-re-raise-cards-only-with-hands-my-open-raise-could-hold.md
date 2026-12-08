---
id: doc-105
title: 'TASK-5.11: Deal re-raise cards only with hands my open-raise could hold'
type: other
created_date: '2026-12-08T07:12:00Z'
updated_date: '2026-12-08T07:12:00Z'
---
# TASK-5.11: Deal re-raise cards only with hands my open-raise could hold

Status: Done · Completed: 2026-12-08 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-2 · Requirements: REQ-018.1, REQ-018.2 · Branch: doit/TASK-5.11

## What was asked
A re-raise card must only hold a hand the learner's earlier raise could have come from: for UTG..SB the raise cells of that seat's unopened spot, for the BB the raise cells of BB limpers. Spec: doit/TASK-5.11/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `reRaiseHands(seat, chart = FULL_RING_CHART)` returns classes in `HAND_CLASSES` order, computed per call, no cache, in `advanced-card.ts`. | yes | Matches `tierOf`; cheap. | Move to its own module or add a cache. |
| A-2 | Only `cell.action` counts: borderline raise included (UTG AJo, 66), borderline fold with raise alternative excluded (UTG KTs). | yes | Task notes. | Change the predicate. |
| A-3 | The 10,000-deal ACs stay in the normal suite (`}, 30_000);`). | yes | Runs in seconds. | Move to a slow opt-in group. |
| A-4 | One README sentence only; no screen change, so no sweep state. | yes | Only lesson 6 practice deals through `dealAdvancedCard` on a route. | — |

## Clarifications and decisions
All auto-accepted (recommended), see qa.md.
- Q-1: hand drawn uniformly over reachable classes with one `random.pick`; draw order (spot, hand, suits, story) unchanged.
- Q-2: re-pin the TASK-5.3 draw-order mirror (`advanced-card-reraise-rules.test.ts:55`), all assertions kept.
- Q-3: the deck builder (`src/core/deck/deck.ts`) is left alone; TASK-7.11 AC#6 owns it.

## What was built
- `src/core/deal/advanced-card.ts`: new `reRaiseHands(seat, chart)`; `dealAdvancedCard` picks re-raise hands from it. Re-raise-not-mine and other situations are unchanged.
- `src/core/deal/advanced-card.reachable.test.ts` (new): acceptance tests SPEC-01..03.
- `src/core/deal/advanced-card-reraise-rules.test.ts`: mirror re-pinned, plus unit tests SPEC-04 and SPEC-06.
- `README.md`: one sentence in the lesson 6 paragraph.
- Reachable set sizes in chart v1: UTG 20, UTG+1 23, MP 29, LJ 34, HJ 41, CO 51, BTN 73, SB 51, BB 18.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..03 | 10,000 deals per seat hold only raising hands; BB; UTG never 72o and covers all 20 | acceptance, locked | pass | advanced-card.reachable.test.ts |
| SPEC-04..06 | set contents/sizes, draw-order re-pin, BB uniformity | unit | pass | advanced-card-reraise-rules.test.ts |
| SPEC-07, 08 | lint, typecheck, tests, e2e, README | commands | pass | gates/*.json, branch CI green |

Judge round 1 PASS 8/8, including holdout seeds. No failed items, no send-backs, 2 gate runs.

## Review
Round 1: 0 findings. Security review skipped (pure logic, no trust boundary).

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npx vitest run src/core/deal/advanced-card.reachable.test.ts src/core/deal/advanced-card-reraise-rules.test.ts`; `npm run dev` then Learn, lesson 6, practice cards.

## Run metrics
Questions 3 (auto-accepted) · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0.

## Known limitations and follow-ups
- Known limitation, already owned by TASK-7.11 (AC#6, no new task): the deck builder still deals unfiltered re-raise hands, so routed Advanced and Focus decks show the change only after TASK-7.11. Lesson 6 practice shows it now.
- Not tracked (infra, below the value bar): the TASK-5.3 test-integrity flag on the env-gated skip in e2e/deployed.spec.ts comes from TASK-2.8 and is unrelated; it did not cause a failure here.

## Lessons for the factory (proposals — not applied)
None; the run had no failures or slow steps.
