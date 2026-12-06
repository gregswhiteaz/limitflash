---
id: doc-21
title: 'TASK-1.9: Build the answer record for every answered card'
type: other
created_date: '2026-12-06T11:27:00Z'
updated_date: '2026-12-06T11:27:00Z'
---
# TASK-1.9: Build the answer record for every answered card

Status: Done · Completed: 2026-12-06 · Epic: TASK-1 — Trust every answer to the chart · Milestone: m-1 · Requirements: REQ-008.1, REQ-042.1/.2/.4 · Branch: doit/TASK-1.9

## What was asked
A pure function that turns one answered card into the record E02 will store: time, mode, hand class, the two cards, spot (null for Basic), answer, grade, Major flag, answer time, timed-out flag, chart version, deck or lesson id. A timed-out card is recorded as answer "Time-out", Wrong, not Major, timed out. No storage, no UI. Spec: doit/TASK-1.9/spec.md.

## Assumptions made without asking — please review
**Q-1..Q-6 define persisted data and were auto-accepted in autopilot (recommended option each). Please review these first.**

| ID | Decision | Reversible? | To reverse |
|---|---|---|---|
| Q-1 | 14 fixed keys, always present, absent = `null`: `schemaVersion, answeredAt, mode, hand, cards, spot, answer, grade, major, answerMs, timedOut, chartVersion, deckId, lessonId`; modes `basic/advanced/focus/lesson`; spot `{seat, situation}` | Cheap now, a migration once records exist | Rename in `answer-record.ts` and tests |
| Q-2 | `answeredAt` = integer epoch ms | same | same |
| Q-3 | `answer` = lower-case id, or literal `'Time-out'` | same | same |
| Q-4 | `cards` = strings like `['Ah','Kh']` | same | same |
| Q-5 | `schemaVersion: 1` on every record | same | same |
| Q-6 | `deckId` and `lessonId`, exactly one non-null (Lesson uses `lessonId`) | same | same |
| A-1..A-11 | See spec §2. Main ones: the builder grades the answer itself (A-2); the caller supplies clock and ids (A-3); `answerMs` rounded to whole ms, bad values throw `RangeError` (A-4); no record id (A-5); always grades against the bundled chart (A-6); cards must match the hand class (A-7); mode, id and spot combinations checked (A-8); no README change (A-11) | yes | per spec |

Recorded deviation: a doc comment was reworded so the SPEC-11 clock grep passes.

## What was built
- `src/core/record/answer-record.ts` (new): `buildAnswerRecord(card)`, types `AnsweredCard` and `AnswerRecord`, `RECORD_MODES`, `TIME_OUT_ANSWER`, `ANSWER_RECORD_VERSION`. It grades through `gradeBasic` / `gradeAdvanced`, so a record cannot disagree with its chart. `AnswerRecord` extends `GradedAnswer`, so records feed `accuracyOf` unchanged.
- `src/core/chart/full-ring.ts`: exports `FULL_RING_CHART_VERSION`, read from the manifest.
- Tests: `answer-record.test.ts` (6 acceptance), `answer-record-rules.test.ts` (3 unit, covering about 24,500 cases over the whole chart).

## How it was verified
| SPEC | Covers | Result |
|---|---|---|
| 01-06 | AC#1-6, one test each | pass |
| 07 | grade equals the graders over the whole chart | pass |
| 08 | fixed keys, JSON and structuredClone round-trip, rounding | pass |
| 09 | RangeErrors for inconsistent input | pass |
| 10, 11 | lint, typecheck, tests, coverage, no clock or network, diff limited to allowed files | pass |

- Judge round 1: PASS, 11/11. Six records round-trip through JSON and structuredClone and feed `accuracyOf` without conversion. All seven §10 mutants were run and caught (several break more tests than predicted).
- Gates: 2 runs. CI run 47643295346 on c0147b6.

## Review
Round 1: nothing blocking.

### Non-blocking review notes
- Security MINOR / review NIT / judge J-1-02: an unknown mode is accepted. Only typed code calls the builder.
- Review MINOR / judge J-1-01: the 20-char echo cut in error messages is untested (the judge verified it works).
- NIT: the order of the checks is not pinned by tests.
- NIT: `answerMs` is not checked as a safe integer.
- Security NIT e02-must-revalidate-on-read: stored records must be re-validated on read-back (handled by TASK-2.7, see below).

## How to try it
`npx vitest run src/core/record`, or `npm run lint && npm run typecheck && npm test && npm run test:tooling`.

## Run metrics
Questions 0 asked (6 auto-accepted) · assumptions 11 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0.

## Known limitations and follow-ups
Already added by the orchestrator:
- [trainer] TASK-7.5: add the retry flag as an always-present boolean with a schemaVersion bump, or have readers treat a missing value as false.
- [trainer] TASK-2.7: AC added. A stored answer record that fails validation on read-back is treated as unreadable and never used in stats.

Not tracked (below the bar): unknown-mode acceptance, the untested echo cut, unpinned check order, `answerMs` safe-integer check.

## Lessons for the factory (proposals — not applied)
- The spec writer predicted mutant outcomes by reasoning only. The judge confirmed them, but the spec could say the predictions are unverified until the judge runs them.
