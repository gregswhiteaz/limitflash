---
id: doc-18
title: 'TASK-1.10: Name every seat with its seat group'
type: other
created_date: '2026-12-06T10:28:00Z'
updated_date: '2026-12-06T10:28:00Z'
---
# TASK-1.10: Name every seat with its seat group

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: REQ-003 (REQ-003.1, REQ-003.2) · Branch: doit/TASK-1.10

## What was asked
One place that maps each of the nine seats to one of four groups (Early, Middle, Late, Blinds) and formats a seat label such as `"UTG+1 (Early)"`. There is no UI. Later screens, reason text, summaries, Progress and the Focus filter will all use it. Spec: doit/TASK-1.10/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Module lives at `src/core/seat/seat-group.ts` with `seat-group.test.ts` (acceptance) and `seat-group-rules.test.ts` (unit) | yes | Matches the `answer/` and `tier/` folders | Move the exports into `chart.ts` or `table.ts` |
| A-2 | The seat-to-group map is a private `Record<Seat, SeatGroup>` read through `seatGroupOf(seat)` | yes | Typecheck fails if a seat is missing, so "exactly one group" holds by construction | Export the record |
| A-3 | Label is `` `${seat} (${name})` ``: one ASCII space, ASCII brackets, seat id as the seat text | yes | It is exactly the REQ-003.2 example | Use a non-breaking space or full seat names |
| A-4 | No README change | yes | Nothing a user runs or sees changes | Add a line under "Pure modules" |

## Clarifications and decisions
- Q-1 (group id values): lower-case ids `'early' | 'middle' | 'late' | 'blinds'`, with display text in `SEAT_GROUP_NAMES`. Auto-accepted in autopilot as the recommended option. The user did not answer it.
- D-1: The API has the same shape as `Tier` and `Answer` (type, ordered list, names record, lookup, formatter).
- D-2: `seatLabel` takes a `Seat`, not a spot, because the longer wording around the label differs per consumer.

## What was built
- `src/core/seat/seat-group.ts` (36 lines, pure) exports `SeatGroup`, `SEAT_GROUPS` (Early, Middle, Late, Blinds order), `SEAT_GROUP_NAMES`, `seatGroupOf(seat)` and `seatLabel(seat)`. `seatLabel('UTG+1')` returns `"UTG+1 (Early)"`.
- `src/core/seat/seat-group.test.ts` (acceptance, AC#1 and AC#2) and `src/core/seat/seat-group-rules.test.ts` (group order and names).
- No other file changed. No new dependency.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1: each seat has exactly one group | acceptance test | PASS | gates/build-1.json, judge/round-1.json |
| SPEC-02 | AC#2: label format | acceptance test | PASS | same |
| SPEC-03 | group order and names | unit test | PASS | same |
| SPEC-04, SPEC-05 | scope and DoD checks | gates | PASS | same |

- `npm test`: 23 files, 97 tests passed (before: 21 and 94). Coverage 100% lines. Lint, prettier and typecheck passed. The change is 101 lines against a budget of 110.
- Judge round 1: PASS, 5/5 items, no unproven AC or DoD.

## Review
No blocking findings (1 round).

### Non-blocking review notes (deliberately not fixed)
- NIT (same as judge LOW J-1-01): `SEAT_GROUP_NAMES` has no doc comment.

## How to try it
`npm test -- src/core/seat`

## Run metrics
Questions 1 (auto-accepted) · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 101.

## Known limitations and follow-ups
- [trainer] TASK-7.12 does not yet have an AC that a stored Focus filter group is checked against `SEAT_GROUPS` when read back. Add one: an unknown or inherited-key string such as `'__proto__'` is rejected, not treated as a group. `seatGroupOf` and `SEAT_GROUP_NAMES` use plain object lookups, so unchecked saved data could return a non-group. Owner: TASK-7.12.

## Lessons for the factory (proposals — not applied)
- The story branch was created before autopilot paused for a red main (fixed by TASK-1.14). `doit.py init` reuses the old branch on resume. Proposal: on resume, check that the branch contains main, and fast-forward it before the spec is locked. Here this was done by hand and `base_commit` was updated.
