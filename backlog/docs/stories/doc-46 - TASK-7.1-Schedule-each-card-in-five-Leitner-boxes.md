---
id: doc-46
title: 'TASK-7.1: Schedule each card in five Leitner boxes'
type: other
created_date: '2026-12-07T03:00:00Z'
updated_date: '2026-12-07T03:00:00Z'
---
# TASK-7.1: Schedule each card in five Leitner boxes

Status: Done · Completed: 2026-12-06 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-024 (REQ-024.1–.5) · Branch: doit/TASK-7.1

## What was asked
A pure scheduling module. Each card (a hand in Basic, or a hand in a drillable spot in Advanced) sits in one of five Leitner boxes. A first Correct answer goes to box 2. A first Acceptable or Wrong answer goes to box 1. After that, Correct moves up one box (cap 5), Acceptable keeps the box and Wrong goes to box 1. Due after 0, 1, 3, 7 and 21 days. A device clock moved backwards never makes a card due earlier. Spec: doit/TASK-7.1/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| Q-1 (auto-accepted) | Persisted format (a): key `basic:<hand>` or `adv:<seat>:<situation>:<hand>`. Value `{ box, dueAt, answeredAt }` (epoch ms), exactly those keys, no per-value schema version (the DB version is the schema version). | Yes, until TASK-7.15 writes schedules | Per-value schemaVersion, derived dueAt, or kept history |
| A-1 | A day is exactly 24 h on epoch ms, not a local calendar day. Across a DST change a due time shifts by 1 h. No screen shows a due time, and decks list cards due by now. | Yes (dueAt is stored per card) | Local-day arithmetic |
| A-2 | The clock is injected as `now: number` (epoch ms), not a Clock object. | Yes | Clock interface |
| A-3 | The grade input is `GradeLevel`. A time-out is already `wrong`. | Yes | Take the whole record |
| A-4 | `dueCards` sorts by `dueAt`, then key, and does not mutate its input. | Yes | Leave sorting to TASK-7.2 |
| A-5 | `isCardSchedule` checks shape and ranges only, not `dueAt === answeredAt + interval`. | Yes | Add a cross-field check |
| A-6 | `scheduleAnswer` throws `RangeError('Invalid now …')` unless `now` is a safe integer ≥ 0. | Yes | Clamp or return null |
| A-7 | No README change. | Yes | Add a line about boxes |

## Clarifications and decisions
- Q-1 above was auto-accepted (autopilot, recommended option a). Questions asked: 0.
- D-2 (spec): the due time is computed from `max(now, previous.answeredAt)`, so a clock moved back never makes a card due earlier (REQ-024.5).
- D-3 (spec): due is inclusive (`now >= dueAt`).

## What was built
Pure module `src/core/schedule/schedule.ts`. It imports only types and has no storage or UI.
- `src/core/schedule/schedule.ts`: new. Exports `Box`, `BOXES`, `DAY_MS`, `BOX_INTERVAL_DAYS` (`{1:0, 2:1, 3:3, 4:7, 5:21}`), `CardSchedule`, `cardKey(hand, spot|null)`, `scheduleAnswer(previous, grade, now)`, `isDue`, `DueCard`, `dueCards(map, now)` and `isCardSchedule(value)`.
- `src/core/schedule/schedule.test.ts`: new, 8 acceptance tests (SPEC-01..08, one per AC).
- `src/core/schedule/schedule-rules.test.ts`: new, 6 unit tests (SPEC-09..14: 24 h day, clock-back box 1, invalid clock, stored-value guard, due ordering, key format).
- No existing file changed and no new dependencies.

Example: `scheduleAnswer(undefined, 'correct', T)` returns `{ box: 2, dueAt: T + 1 day, answeredAt: T }`. `cardKey('AKs', {seat:'HJ', situation:'raise'})` returns `adv:HJ:raise:AKs`.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01..08 | AC#1..#8 | `schedule.test.ts` | Pass |
| SPEC-09..14 | A-1, A-5, A-6, D-2, A-4, key format | `schedule-rules.test.ts` | Pass |
- `npm test`: 87 files, 347 tests pass. Coverage 99.67% lines overall, `schedule.ts` 100%. `npm run test:tooling`: 32 pass. Format, lint and typecheck are clean.
- Gates: build-1 and fix-2 (2 runs). The judge passed in round 1 on all 8 ACs and all 8 DoD items. DoD#4, #5 and #8 are not applicable because there is no screen.

## Review
No blocking findings. Judge round 1: PASS. Security review skipped (pure module).

### Non-blocking review notes (deliberately not fixed)
- NIT (code): `schedule.test.ts:120` has a redundant `toBeGreaterThanOrEqual` before the `toBe` on the same value.
- LOW (judge J-1-01): `isCardSchedule` can throw on an exotic object whose key listing throws (for example a throwing Proxy). It is unreachable from IndexedDB or JSON, so it is below the value bar.

## How to try it
`npx vitest run src/core/schedule`, or `npm test`.

## Run metrics
Questions 0 (1 auto-accepted) · assumptions logged 7 (A-1..A-7) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 397 added across 3 files.

## Known limitations and follow-ups
- Not wired. Writing schedules and calling `scheduleAnswer` after an answer belong to TASK-7.3 and TASK-7.15. Deck building belongs to TASK-7.2.
- [trainer] `loadProgress` still returns schedules as raw `StoredValue`s. TASK-7.15 should validate them with `isCardSchedule` on load, dropping unreadable ones. Its description does not mention this, so a note was added to TASK-7.15.
- [trainer] There is no `parseCardKey` (key to hand and spot). TASK-7.2 will likely need it to deal concrete cards from due keys. Its description does not mention it, so a note was added to TASK-7.2.

## Lessons for the factory (proposals — not applied)
None. The run was clean: one build, one review round and one judge round.
