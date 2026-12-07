---
id: doc-45
title: 'TASK-6.6: Read what a Basic hand''s tier means'
type: other
created_date: '2026-12-07T02:41:00Z'
updated_date: '2026-12-07T02:41:00Z'
---
# TASK-6.6: Read what a Basic hand's tier means

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: REQ-021.3, REQ-022.2, REQ-022.3, REQ-004.8 · Branch: doit/TASK-6.6

## What was asked
Every answered Basic card should say, in one sentence, what the hand's chart tier means. It uses the hand's own tier, not the learner's pick, and the wording is the existing REQ-004.8 text. Spec: doit/TASK-6.6/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | `basicReason(hand: HandClass): string` lives in `src/core/reason/reason.ts`. It calls `tierOf(hand)` itself, so it can't be handed the pick. | yes | Take a `Tier` argument instead. |
| A-2 | An unknown hand class throws `RangeError('Unknown hand class <hand>')` (via `tierOf`), the same contract as `advancedReason`. | yes | Return an empty string. |
| A-3 | The existing `Feedback` reason paragraph is reused unchanged. Order is grade, tier lines, reason, Continue. | yes | Move the reason above the tier lines. |
| A-4 | The strings come only from `TIER_NAMES` and `TIER_DEFINITIONS` in `tier.ts`. No copy was added. Spike TASK-3.13 rewording is one edit there plus the literal test expectations. | yes | Add a separate `BASIC_REASONS` table. |
| A-5 | No new e2e journey. Behaviour is tested in happy-dom. One new shared layout-sweep state uses the longest reason (K8s, Speculative) for fit, axe, width and touch targets. | yes | Rely on the existing random-hand sweep states. |
| A-6 | Q-1, auto-accepted: one expectation in TASK-6.1's locked `BasicDrill.feedback.test.tsx` is re-pinned. The JJ test's tier words go from `['Strong','Premium']` to `['Strong','Premium','Premium']`, because the reason repeats the hand's tier. The test still proves there is no third tier and no "also OK". The file was unlocked under TASK-6.1, and nothing else in it changed. | yes | Exclude the reason paragraph from that test's word scan. |

## Clarifications and decisions
- Q-1 (re-pin above): auto-accepted in autopilot, using the recommended option. There were no questions to the user, because the AC and REQ-004.8 fix the template and strings.
- `e2e/layout-sweep.spec.ts` was unlocked under its 10 owners for one additive state.

## What was built
- `src/core/reason/reason.ts`: `basicReason(hand)` returns `"<Tier>: <definition>."`, for example "Strong: opens from under the gun.".
- `src/ui/BasicDrill.tsx`: passes `reason={basicReason(deal.hand)}` to `Feedback`.
- Tests: `src/core/reason/basic-reason.test.ts` (new), `src/ui/BasicDrill.reason.test.tsx` (new), one unit test in `reason-rules.test.ts`, the re-pin in `BasicDrill.feedback.test.tsx`, and one added state in `e2e/layout-sweep.spec.ts`.
- `README.md`: the Basic feedback paragraph describes the reason sentence.
- No new dependencies. The definition strings stay in one exported constant, so the E08-S04 legend can reuse them.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..04 | Template, hand's tier (not the pick), all 169 hands | `basic-reason.test.ts` | pass | gates/build-1.json |
| SPEC-05 | Unknown hand throws | `reason-rules.test.ts` | pass | gates/fix-2.json |
| SPEC-06, 07 | Reason shown in the Basic UI | `BasicDrill.reason.test.tsx` | pass | gates/fix-2.json |
| SPEC-08 | JJ still shows no third tier | re-pinned `BasicDrill.feedback.test.tsx` | pass | judge r1 |
| SPEC-09 | Fit, axe, width, targets with the longest reason | layout-sweep state | pass | e2e run |
| SPEC-11 | README | grep check | pass | build-log.md |

- Build run: `npm test` 333 passed (85 files), coverage 99.23% statements / 99.66% lines. `npm run e2e` 176 passed, 22 skipped. `npm run test:tooling` 32 passed. Format, lint and typecheck are clean.
- Judge round 1: PASS on all ACs and DoD items, with no failed or unproven items.

## Review
Code review round 1: no findings. It confirmed the locked-file edits are minimal (one extra "Premium" in an array, and an additive sweep state). Security review skipped (pure logic plus one prop).

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npm test`, `npm run e2e`, or `npm run dev` and answer any Basic card. The reason line appears under the tier lines.

## Run metrics
Questions to user 0 (1 auto-accepted) · assumptions 6 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · about 300 changed lines in 8 files.

## Known limitations and follow-ups
- Risk: spike TASK-3.13 (tier definitions vs the chart, e.g. "Trash: folds everywhere" vs BB limper calls) is still open with the user. Every Basic answer now shows these words, so any mismatch is now visible on every card. The spike owns the fix, and it is one edit in `tier.ts` plus the test literals (A-4). No new task.
- No other follow-ups.

## Lessons for the factory (proposals — not applied)
None significant. The spec's scope budget said 7 files but it listed 8. This is below the value bar.
