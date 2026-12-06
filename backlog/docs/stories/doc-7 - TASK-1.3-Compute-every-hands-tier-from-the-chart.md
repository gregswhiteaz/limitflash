---
id: doc-7
title: 'TASK-1.3: Compute every hand''s tier from the chart'
type: other
created_date: '2026-12-06T06:59:00Z'
updated_date: '2026-12-06T06:59:00Z'
---
# TASK-1.3: Compute every hand's tier from the chart

Status: Done · Completed: 2026-12-05 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-0 · Requirements: REQ-004.1–004.6, REQ-004.8 (DoD: REQ-046.1, 046.4, 047.2, 048.2, 048.4, 049.1) · Branch: doit/TASK-1.3

## What was asked
As a learner, I want each hand's Basic tier derived from the same chart as the Advanced answers, so Basic and Advanced can never disagree. Each of the 169 hand classes gets exactly one tier (Premium, Strong, Playable, Speculative, Trash) by the REQ-004 rules. Chart v1 must give counts 6/14/21/32/96. Each tier has a one-line definition. This is pure logic with no UI. Spec: doit/TASK-1.3/spec.md.

## Assumptions made without asking — please review
Autopilot run: no questions asked, no ask items.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The module lives in a new folder `src/core/tier/` | yes | `src/core/**` has the pure-module lint boundary and the 90% coverage threshold. One folder per concept, like `src/core/chart/` | Move the files into `src/core/chart/` |
| A-2 | Tier ids are lowercase literals (`'premium'` … `'trash'`). Display names are in `TIER_NAMES` | yes | Matches the existing lowercase unions. Nothing is persisted yet | Rename the ids. This gets costly once TASK-2.4/E07 store answers |
| A-3 | Golden table is a TSV (`hand<TAB>tier`, 169 rows in `HAND_CLASSES` order, LF, final newline) | yes | Same style as `full-ring.expected.tsv` | Switch to JSON |
| A-4 | `tierOf(hand, chart = FULL_RING_CHART)` and `computeTiers(chart = FULL_RING_CHART)` take an optional chart | yes | Callers pass only the hand. Unit tests pass synthetic charts to cover each rule | Split into a pure function plus a wrapper |
| A-5 | `TIER_SETTING_SPOTS` (the 11 spots the rules read) is exported | yes | TASK-1.4's boundary hands (REQ-004.7) use the same spots, so there is one source of truth | TASK-1.4 restates the list |
| A-6 | No README change | yes | No command, setting or user-visible behaviour changed | Add a README section |

## Clarifications and decisions
- D-1: Rules are an ordered table `TIER_RULES`. The first rule with a matching cell action wins, and no match means trash. Only `cell.action` is read, never `borderline` or `alternative`.
- D-2: No caching. At most 11 map lookups per hand.
- D-3: The golden table was generated once by an independent Python script from `src/core/chart/full-ring.expected.tsv` (TLH Trainer's own cell reading), not by `tier.ts`. The script is not committed.

## What was built
`src/core/tier/` is a pure module. It reads cells only through the TASK-1.2 `chartCell` reader.

| File | Purpose |
|---|---|
| `src/core/tier/tier.ts` | `Tier`, `TIERS` (strongest first), `TIER_NAMES`, `TIER_DEFINITIONS` (the five REQ-004.8 lines), private `TIER_RULES`, `TIER_SETTING_SPOTS`, `tierOf`, `computeTiers` |
| `src/core/tier/full-ring.tiers.tsv` | Golden tier table for chart v1 (170 lines) |
| `src/core/tier/tier.test.ts` | Acceptance tests, SPEC-01..07 (locked) |
| `src/core/tier/tier-rules.test.ts` | Unit tests, SPEC-08..16, on synthetic charts |

Rules, in order:
1. Premium: UTG+1 raise has action raise.
2. Strong: UTG unopened has action raise.
3. Playable: HJ unopened has action raise.
4. Speculative: call or raise in CO unopened, BTN unopened, or limpers UTG+1 through BTN.
5. Anything else is trash.

An unknown hand makes `tierOf` throw `RangeError('Unknown hand class <hand>')`, passed through from `chartCell`.

```ts
tierOf('AQs')            // 'strong'
computeTiers().size      // 169
```

No new dependencies, UI, CI, package or README changes.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..07 | AC#1–7: all 169 tiers match the golden table, counts 6/14/21/32/96, definitions, order, named hands | `tier.test.ts` (locked) | PASS | gates/fix-3.json, judge/verdict-1.json |
| SPEC-08..16 | Each rule on synthetic charts, ignored spots, ignored borderline alternatives, unknown-hand errors, prototype-name lookups | `tier-rules.test.ts` | PASS | same |
| SPEC-17 | CI | Build commit 2f8522e, CI run 47620216632 | success | changes.md |
| SPEC-18 | Scope: protected paths unchanged, no network use | git diff, grep, `npm run e2e` (24 passed) | PASS | build-log.md |

- `npm test`: 7 files, 32 tests passed (16 existing + 16 new). Line coverage is 100% overall and `tier.ts` is at 100%. Lint (0 warnings, Prettier), typecheck, spec-unchanged, tests-locked and scope gates all pass.
- Judge round 1: PASS, with nothing failed or unproven. All 7 ACs and 8 DoD items were checked.
- The reviewer re-generated the golden TSV with the spec script. It was byte-identical.

## Review
Round 1: code and security reviewers found no blocking issues. The security reviewer had no findings.

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/core/tier/tier.test.ts:80`: `expect(Object.keys(TIER_DEFINITIONS)).toHaveLength(5)` repeats what the preceding `toEqual` already enforces.
- NIT, `src/core/tier/tier-rules.test.ts:102`: `expect(OTHER_SPOTS).toHaveLength(41)` is asserted both in the SPEC-08 test (line 69) and in the SPEC-12 test.

## How to try it
`npm test -- src/core/tier` runs the tier tests. `npm run lint && npm run typecheck && npm test` runs the full local check.

## Run metrics
Questions: 0 · assumptions: 6 · review rounds: 1 · judge rounds: 1 · gate runs: 3 (all PASS) · escalations: 0 · sendbacks: 0 · changed lines: 487 of a 500 budget, 4 files of 4.

## Known limitations and follow-ups
- Boundary hands (REQ-004.7) and Basic grading (REQ-007) are out of scope and belong to TASK-1.4. This task only exports `TIER_SETTING_SPOTS` for it.
- Nothing displays tiers or definitions yet. That belongs to the lessons, feedback and tier-view tasks.
- Follow-ups:
  - [trainer] When TASK-2.4 or E07 persists answers, confirm that the lowercase tier ids (A-2) are the stored form, or map them explicitly. Owner: TASK-2.4.
  - [trainer] TASK-1.4 should import `TIER_SETTING_SPOTS` instead of restating the 11 spots (A-5). Owner: TASK-1.4.
- Not tracked (infra, below the value bar): none.

## Lessons for the factory (proposals — not applied)
- The run was clean, with no failures or sendbacks. One small gap: state.json shows 3 gate runs (build-1, fix-2, fix-3, all PASS), but the artifacts do not record why the two extra gate runs were needed. Proposal: have the orchestrator add a one-line reason to build-log.md for each gate re-run.
