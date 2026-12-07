---
id: doc-76
title: 'TASK-9.2: Earn the Apprentice and Regular ranks'
type: other
created_date: '2026-12-07T15:39:00Z'
updated_date: '2026-12-07T15:39:00Z'
---
# TASK-9.2: Earn the Apprentice and Regular ranks

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-031.1, REQ-031.2, REQ-031.3 · Branch: doit/TASK-9.2

## What was asked
Compute the learner's readiness rank (Novice, Apprentice, Regular) from stored answers and show it on Progress.
- Apprentice: at least 85.0% of the last 100 Basic cards and at least 100 Basic cards.
- Regular: Apprentice met, levels 1 to 3 unlocked, and at least 85.0% of the last 100 Advanced cards.
- Retry and lesson answers never count.

Spec: doit/TASK-9.2/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | An accuracy condition is measured over the last ≤ N counted cards and does not also require N cards. No cards means not met. "100 Basic cards" is its own condition. | yes | Matches the REQ-031 wording. | Add a full-window check to each accuracy condition. |
| A-2 | "Apprentice met" inside Regular means the Apprentice conditions are all met, not the current rank. | yes | REQ-031.3 wording. The rules are nested, so both agree. | Compare with the current rank. |
| A-3 | No layout-sweep change. The rank line is plain text and renders inside the existing "Progress with seeded history" state. | yes | Lean CI. The sweep already checks axe, origin, 44 px targets and scroll. | Add a "Progress at Regular" sweep state. |
| A-4 | The rank's Advanced pool is counted `mode: 'advanced'` records with a spot, the same as mastery's "Advanced overall". Focus records are not in it until TASK-9.11. Level unlocking uses `newestUnlockedLevel` unchanged, which does count Focus. | yes | Focus answers in the rank belong to TASK-9.11. | Change the shared `isAdvancedCard` selector. |

## Clarifications and decisions
All three questions were auto-accepted at the recommended answer (qa.md).
- Q-1: Progress shows `<h2>Rank</h2><p>Current rank: <strong data-part="rank">…</strong></p>` after the two notices and before "Mastery".
- Q-2: No rank-up notice in this story. TASK-9.10 covers rank changes in the deck summary.
- Q-3: The rank is not stored. It is derived on every render, so there is no new storage or record field. Best rank is TASK-9.8.
- D-4: Rank rules are data (`RANK_RULES`), and one evaluation returns every condition's value, ready for TASK-9.9's condition rows.
- D-5: Thresholds compare the raw `Accuracy.ratio`, never the rounded figure. 1699/2000 shows "85.0%" but is not met.
- D-6: `isAdvancedCard` is exported from `mastery.ts` and shared by mastery and rank.

## What was built
- `src/core/rank/rank.ts` (new, pure): `RankId`, `RANKS`, `RANK_NAMES`, `RANK_RULES`, `meetsPercent`, `evaluateRank` and `rankOf`. It makes one O(n) pass over the counted history.
- `src/core/mastery/mastery.ts`: exports `isAdvancedCard`. Mastery behaviour is unchanged.
- `src/ui/Progress.tsx`: `useMemo(() => rankOf(answers), [answers])` and the rank section. Because it follows `StoredAnswersContext`, it updates right after each answer.
- `README.md`: the Progress paragraph documents the rank rules.
- Tests: `src/core/rank/rank.acceptance.test.ts`, `src/core/rank/rank.test.ts` and `src/ui/Progress.rank.acceptance.test.tsx`.
- No new dependencies. The locked `src/ui/Progress.acceptance.test.tsx` is unchanged.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 05, 11 | Rank on Progress: fresh, live after the 100th answer, Regular | `Progress.rank.acceptance.test.tsx` | pass | gates/, judge/round-1.json |
| SPEC-02, 03, 04, 06, 07, 08 | AC#2–8 over `rankOf` | `rank.acceptance.test.ts` | pass | same |
| SPEC-09, 10 | Rule data, values, threshold edges, `isAdvancedCard` | `rank.test.ts` | pass | same |
| SPEC-12 | Layout sweep and axe | existing sweep state | 0 axe violations | judge |
| SPEC-13, 14 | Gates and README | `npm test`, lint, typecheck, grep | pass | gates/ |

- Judge round 1: PASS 14/14.
- End to end in Chromium and WebKit: 12/12 checks.
- Holdout: 1,500 random histories matched an independent integer-count rank.
- Gate runs: 2 (build, fix).

## Review
No blocking findings. The code review round had two MINORs and the security review none that blocked.

### Non-blocking review notes (deliberately not fixed)
- MINOR: `RANKS` is used only by tests.
- MINOR: one `it()` in the tests is long.
- Judge LOW J-1-01: a wording slip in the spec.
- Judge LOW J-1-02: `data-part="rank"` also exists on `PlayingCard`. Tests scope to `strong[data-part="rank"]` (recorded deviation 1, judged OK).
- Recorded deviation 2, judged OK: seeded levels are [1..4], not [1,2,3].

## How to try it
- `npm test && npm run lint && npm run typecheck`
- `npm run dev`, then open Home → Progress. The rank reads "Novice" between the notices and "Mastery". It becomes "Apprentice" once at least 85 of the last 100 counted Basic cards are Correct or Acceptable.

## Run metrics
Questions 3 (auto-accepted) · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines about 2,860 inserted across 15 files, mostly tests and doit artifacts.

## Known limitations and follow-ups
- Solid and Casino-ready (TASK-9.3), best rank (TASK-9.8), next-rank rows (TASK-9.9), rank on Home (TASK-9.7), deck-summary rank (TASK-9.10), Focus answers (TASK-9.11) and Reset (TASK-9.12) are other tasks.
- [trainer] Scope the rank selector, or rename `data-part="rank"`, because it collides with `PlayingCard`. The orchestrator is adding this to TASK-9.7.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs or escalations.
