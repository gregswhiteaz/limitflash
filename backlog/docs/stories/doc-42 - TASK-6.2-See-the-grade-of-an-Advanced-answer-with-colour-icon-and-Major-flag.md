---
id: doc-42
title: 'TASK-6.2: See the grade of an Advanced answer with colour, icon and Major flag'
type: other
created_date: '2026-12-07T01:38:00Z'
updated_date: '2026-12-07T01:38:00Z'
---
# TASK-6.2: See the grade of an Advanced answer with colour, icon and Major flag

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: REQ-021.1, REQ-021.6, REQ-046.2 · Branch: doit/TASK-6.2

## What was asked
After an Advanced answer the learner now sees feedback, and every grade (Basic and Advanced) shows as a badge. The grade word (`Correct`, `Acceptable`, `Wrong`, `Wrong — Major`) is kept as text. Each grade also gets its own colour and an icon with a text alternative. Nothing advances on a timer. Continue, a tap on the feedback, or Enter or Space deals the next Advanced card. Spec: doit/TASK-6.2/spec.md.

## Assumptions made without asking — please review
Q-1 and Q-2 were auto-accepted. Please eyeball the colours and icons (Q-2) in a real browser.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (a) | Feedback is one row (grade badge + Continue) under the answered card, which stays on screen | yes | Fits the 375x667 budget (longest card measured 647 px, limit 667) | Change `layout` to `'stacked'` in `AdvancedDrill.tsx` |
| Q-2 | Grade colours `#2f6fe0` (Correct), `#9a5b00` (Acceptable), `#a3151c` (Wrong) with tick, tilde and cross icons | yes | Distinct in greyscale and not colour-only. Palette tokens (TASK-2.15) have not landed | Edit the `.feedback-grade[data-grade=…]` rules in `src/ui/app.css` and `GRADE_ICONS` |
| A-1 | One seeded `Random` stream per screen open. Each Continue deals the next `dealLevelCard` in the event handler | yes | Keeps the next card reproducible | — |
| A-2 | The answer timer restarts for each card, so `answerMs` never includes the previous card's feedback time | yes | Keeps the TASK-1.9 `answerMs` field correct | — |
| A-3 | Focus is not moved after Continue (same as Basic) | yes | Keyboard answering belongs to TASK-5.12 | Focus the first answer button |
| A-4 | No new e2e journey. Detail is in happy-dom tests and the layout sweep | yes | Lean CI rule | — |
| A-5 | Grade colours live in `src/ui/app.css` until TASK-2.15 moves them to a token file | yes | No token file yet | — |
| A-6 | Every card in one Advanced screen open keeps deck id `advanced-${seed}` | yes | Decks are TASK-7.x | — |
| A-7 | `Feedback` gets `layout?: 'stacked' \| 'row'` (default `stacked`, so Basic markup is unchanged). With no `lines`, no `<dl>` is rendered | yes | Avoids an empty description target | — |

## Clarifications and decisions
Q-1 and Q-2 were auto-accepted as shown above (no user answer). Spec approved 2026-12-06.

## What was built
- `src/ui/Feedback.tsx`: grade badge with `data-grade` and an inline-SVG `GradeIcon` (`role="img"`, `aria-label` Tick/Tilde/Cross). It also adds the exported `GRADE_ICONS` and the `layout` prop.
- `src/ui/AdvancedDrill.tsx`: seeded stream per open, `Feedback` below the answered card, Continue deals the next card, timer restarts per card.
- `src/ui/app.css`: badge pill, three grade colours, row layout.
- Tests: new `AdvancedDrill.feedback.test.tsx` and `Feedback.grades.test.tsx`, plus one unit test each in `Feedback.test.tsx` and `AdvancedDrill.answer-rules.test.tsx`.
- `e2e/layout-sweep.spec.ts`: additive. The "Advanced drill answered" state now waits for the feedback, and there is a new state "Advanced drill feedback, longest line" that also checks grades in greyscale.
- `README.md`: describes the grade badge and Advanced feedback.

No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..03 | AC 1-3 grades per card | Acceptance, happy-dom | Pass | `AdvancedDrill.feedback.test.tsx` |
| SPEC-04, 05 | AC 4-5 distinct colour/icon, text alternative | Acceptance | Pass | `Feedback.grades.test.tsx` |
| SPEC-06, 07 | AC 6 no auto-advance, next card | Acceptance | Pass | `AdvancedDrill.feedback.test.tsx` |
| SPEC-08, 10 | row layout, per-card timer and hand-off | Unit | Pass | `Feedback.test.tsx`, `AdvancedDrill.answer-rules.test.tsx` |
| SPEC-09 | axe, fit, touch targets, greyscale | Layout sweep (6 projects) | Pass | `e2e/layout-sweep.spec.ts` |
| SPEC-11, 12 | gates, README | lint, typecheck, Prettier, suites; README grep | Pass | gates/build-1, fix-2 |

- `npm test`: 78 files and 311 tests passed, with 99.2% statement coverage. `npm run e2e`: 158 passed, 22 skipped. `npm run test:tooling`: 32 passed.
- Gates: 2 runs, both PASS.
- Judge round 1: PASS (all 6 ACs and 8 DoD items proven).

## Review
Code review round 1 found nothing. Security review was skipped because the change is UI only, with no storage, network, URL or raw-HTML changes.

### Non-blocking review notes
None.

## How to try it
`npm run dev`, open Advanced, answer a card, then press Continue, tap the feedback, or press Enter or Space. Checks: `npm test`, `npm run e2e`.

## Run metrics
Questions 2 (auto-accepted) · assumptions 9 logged in spec · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 744.

## Known limitations and follow-ups
- [trainer] The 375x667 fit budget is tight (647 of 667 px). Notes are already added to TASK-6.3, TASK-6.4 and TASK-6.5.
- [trainer] TASK-2.15: move the grade colours from `app.css` to the palette token file. Related note: A-5.
- `e2e/layout-sweep.spec.ts` was unlocked under 7 owner tasks for additive changes only.

Not tracked (infra, below the value bar): none.

## Lessons for the factory (proposals — not applied)
- `state.json` shows `assumptions: 0` although the spec lists 7 (A-1..A-7). The counter was not updated. Propose that the orchestrator count the rows of the spec's Assumptions table.
- `Feedback.grades.test.tsx` reads `app.css` with `readFileSync` because vitest empties `?raw` CSS imports. Note this in the test conventions.
