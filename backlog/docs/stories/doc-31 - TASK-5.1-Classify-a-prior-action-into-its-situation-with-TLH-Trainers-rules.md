---
id: doc-31
title: 'TASK-5.1: Classify a prior action into its situation with TLH Trainer''s rules'
type: other
created_date: '2026-12-06T21:18:00Z'
updated_date: '2026-12-06T21:18:00Z'
---
# TASK-5.1: Classify a prior action into its situation with TLH Trainer's rules

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-017.9 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Branch: doit/TASK-5.1

## What was asked
A pure function that takes the preflop actions before the learner acts at a 9-seat full-ring table and returns one of the 8 situations, using the same rules as TLH Trainer's `situationOf`. Every prior-action generator in E05 (TASK-5.2 to 5.5, 5.8) will check its cards against it. The acceptance criteria cover unopened and limpers, the SB completing, single raise (raise vs raise-and-calls), re-raise vs re-raise-not-mine, blind-defence vs blind-defence-early, and a TLH-labelled parity fixture covering all 8 situations. Nothing changes on screen. Spec: doit/TASK-5.1/spec.md.

## Assumptions made without asking — please review
No questions were asked (autopilot run, qa.md). All are reversible.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | New pure folder `src/core/prior-action/`; API `classifyPriorAction(actions: readonly PriorAction[], learner: Seat): Situation`, with `PriorAction = {seat, type}` and `type` one of `fold`, `call`, `raise`. Uses the existing `Seat`/`Situation` types | yes | Task notes say pure-module folder; generators will sit beside it | Rename or move; change the shape to TLH's `ActionRecord` |
| A-2 | A prior action carries no amount. A call calls the current bet (a limp if no raise came first); a raise is one more bet level | yes | Fixed limit, and TLH's rules only read type and seat | Add `amount`/`added` fields |
| A-3 | No input validation: any list gets TLH's answer, never an error. Folds are ignored and may be omitted | yes | The classifier is TLH's oracle; legality is each generator story's job | Throw `RangeError` on out-of-order or post-learner seats |
| A-4 | `check` is not an action type | yes | Nobody can check before the learner acts preflop; TLH ignores checks here anyway | Add `'check'` and ignore it |
| A-5 | Fixture is tab-separated: `learner`, `actions` (space-separated `SEAT:type`, every fold written, `-` for none), `situation`. Every row is a real hand TLH's engine accepts | yes | Same style as `full-ring.expected.tsv`; explicit folds let TLH's engine replay each row | JSON; omit folds |
| A-6 | 66 rows: one per drillable spot (47), the AC extras (15 blind-defence raiser/blind pairs, limp-then-raise), and 7 rule-edge rows | yes | Covers all 8 situations and every spot a learner can be dealt; small enough to review by eye | Enumerate every legal sequence |
| A-7 | README gets one paragraph although nothing visible changes | yes | The "Bundled chart" section already documents the chart's TLH-labelled fixture | Remove the paragraph |

## Clarifications and decisions
No questions. Decisions (none material):
- D-1: The fixture's `situation` column was produced once by running TLH's own `situationOf` on each row replayed in TLH's engine. This is an independent oracle, and the replay also proves each row is a legal hand. The generator script is not committed.
- D-2: The classifier mirrors TLH exactly, including sequences REQ-017's clauses forbid (see Known limitations).
- D-3: No new dependency, script or config.

## What was built
- `src/core/prior-action/prior-action.ts` (32 lines, pure, imports only chart types): `PriorAction`, `PriorActionType`, `EARLY_RAISERS` (UTG, UTG+1, MP, LJ), `classifyPriorAction`.
- `src/core/prior-action/situation-parity.tsv`: header plus 66 TLH-labelled rows.
- `src/core/prior-action/prior-action.test.ts` (acceptance, locked) and `prior-action-rules.test.ts` (unit).
- `README.md`: one paragraph under "Bundled chart".

Rules, in order, over the raises in the list:
1. No raise: `limpers` if some seat other than the learner called, else `unopened`.
2. Two or more raises: `re-raise` if the learner made one, else `re-raise-not-mine`.
3. One raise and the learner is SB or BB: `blind-defence-early` if the raiser is in `EARLY_RAISERS`, else `blind-defence`. Calls around it do not matter.
4. One raise and the learner is UTG to BTN: `raise-and-calls` if any call comes after the raise, else `raise`. Limps before the raise are not callers.

Example: `classifyPriorAction([{seat:'UTG',type:'call'},{seat:'MP',type:'raise'}], 'CO')` returns `raise`.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | acceptance: all folded before the CO is unopened; an MP limp is limpers | pass | prior-action.test.ts |
| SPEC-02 | AC#2 | acceptance: SB completing reads limpers for the BB | pass | prior-action.test.ts |
| SPEC-03 | AC#3 | acceptance: raise, raise-and-calls, limp-then-raise reads raise | pass | prior-action.test.ts |
| SPEC-04 | AC#4 | acceptance: re-raise vs re-raise-not-mine | pass | prior-action.test.ts |
| SPEC-05 | AC#5 | acceptance: single raise into SB/BB, early vs not | pass | prior-action.test.ts |
| SPEC-06 | AC#6, DoD#1 | acceptance: all 66 fixture rows match TLH and cover 8 situations and 47 drillable spots | pass | prior-action.test.ts |
| SPEC-07 to 11 | AC#1 to AC#5 | unit tests for rule edges (limper definition, blind raiser, limps before raise, three raises, `EARLY_RAISERS`, no mutation) | pass | prior-action-rules.test.ts |
| SPEC-12 | DoD#1 to 6, 8 | `npm run lint && npm run typecheck && npm test` plus no diff in `src/ui`, `e2e`, `src/pwa`, `.github` | pass | gates/fix-3.json: 50 files, 212 tests passed |
| SPEC-13 | DoD#7 | README names `classifyPriorAction` and the fixture path | pass | grep |

- Branch CI run 47702447592 is green.
- Judge round 1: PASS on all 13 SPEC items; all 6 ACs and 8 DoD items proven. The judge also compared `classifyPriorAction` with TLH's `situationOf` over every legal preflop sequence (7,817,130 decision points) and found no difference.
- The code reviewer reran the spec's generator against TLH and got output byte-identical to the committed fixture.
- Gate runs: 3 (build, fix-2, fix-3), all PASS. No item failed at any point.

## Review
Round 1: no BLOCKER or MAJOR findings (code: 1 NIT; security: none).

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/core/prior-action/prior-action-rules.test.ts:11`: the `actionsOf` token helper casts to `Seat`/`PriorActionType` without validating, so a typo like `UTG:rasie` would pass silently. All current literals are valid.

## How to try it
- `npx vitest run src/core/prior-action`
- `npm run lint && npm run typecheck && npm test`

## Run metrics
Questions asked: 0 · assumptions logged: 7 · review rounds: 1 · judge rounds: 1 · gate runs: 3 · escalations: 0 · send-backs: 0 · changed lines: 260 (5 files, as budgeted).

## Known limitations and follow-ups
- The classifier copies TLH and returns an answer for sequences REQ-017 forbids, such as a blind facing limps around the raise. Enforcing the clause shapes is the generators' job. TASK-5.2 to 5.5 already have ACs that do this (checked by the orchestrator), so no follow-up.
- The fixture generator script is described in the spec (section 5, "Fixture generation") but not committed. If TLH changes `situationOf`, relabel the fixture with that script.
- Follow-ups: none.

### Not tracked (infra, below the value bar)
- [infra] The unit-test token helper doesn't validate seats and types (the NIT above). It can't cause a real failure today, since every literal is valid.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs, failed items or escalations.
