---
id: doc-52
title: 'TASK-6.12: Do not answer lesson card 1 when I double-click Start practice'
type: other
created_date: '2026-12-07T05:00:00Z'
updated_date: '2026-12-07T05:00:00Z'
---
# TASK-6.12: Do not answer lesson card 1 when I double-click Start practice

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: n/a (bug follow-up of TASK-6.11) · Branch: doit/TASK-6.12

## What was asked
A double-click on Learn -> Start practice answered lesson card 1, because the tier answers appear under the pointer and the first card was unguarded. Arm the existing 500 ms tap guard on card 1 after a pointer click; keyboard is never delayed; nothing else changes. Spec: doit/TASK-6.12/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Guard armed only when the Start practice click has `detail >= 1`; keyboard activation leaves card 1 unguarded. | yes | Same rule as TASK-6.10/6.11. | Always guard card 1. |
| A-2 | Optional `guardFirstCard` prop (default false) on `LessonPractice`/`BasicCardView`, so Home drills are unchanged. | yes | Smallest change. | Guard in BasicCardView always. |
| A-3 | Practice reopened after finishing is a fresh pointer click and is guarded the same way. | yes | Each open re-reads the flag. | none |

## Clarifications and decisions
No questions asked. D-1: thread `guardFirstCard` Learn -> LessonPractice -> BasicCardView; `guarded={continued || guardFirstCard}`.

## What was built
- `src/ui/Learn.tsx`: Start practice records `e.detail > 0`, passes `guardFirstCard`.
- `src/ui/LessonPractice.tsx`, `src/ui/BasicDrill.tsx`: optional prop arms card 1's `useTapGuard`.
- New `src/ui/practice-start-guard.test.tsx` (unit) and `e2e/practice-double-click.spec.ts` (e2e). No visual, grading, record or tick change.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..04 | AC#1-3, 5 | unit tests in practice-start-guard.test.tsx | PASS | gates, judge r1 |
| SPEC-05 | AC#6 | e2e double-click, Chromium + WebKit, 375x667 | PASS | judge r1 |
| AC#4 | other screens | scratch Playwright check | Only Learn -> Start practice affected; lesson page Next is not (double-click ends on page 4/4, no practice opened) | spec section 3 |

- Locked e2e already answer card 1 with `press('Enter')`, so no re-pins. New e2e ~1-1.5 s per browser; full e2e suite 37.9 s.
- Judge round 1: PASS on all 6 ACs, no findings. The first judge attempt ran on a cheaper model, wrote no verdict file and was re-run.

## Review
No blocking findings. Security review skipped (no input, storage or dependency change).

### Non-blocking review notes (deliberately not fixed)
- NIT: 183 changed lines vs budget 150; the overage is the new unit test file.

## How to try it
`npm run build && npm run preview -- --port 4173`, open `http://localhost:4173/limitflash/`, Learn -> 1 Hand tiers -> last page, double-click Start practice: card 1 stays unanswered. Tests: `npm test`.

## Run metrics
Questions 0 · assumptions 3 · review rounds 1 · judge rounds 1 (plus one discarded attempt) · gate runs 2 · escalations 0 · changed lines 179 added / 4 removed.

## Known limitations and follow-ups
None.

## Lessons for the factory (proposals — not applied)
- Keep the judge on the default model: the cheaper-model attempt wrote no verdict file and cost a re-run.
- For "immediate tap" e2e tests use `page.mouse.click`; Playwright `locator.click()` waits for pointer-events and can mask the race.
