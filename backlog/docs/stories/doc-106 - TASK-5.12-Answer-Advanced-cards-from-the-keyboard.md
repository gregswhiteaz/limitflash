---
id: doc-106
title: 'TASK-5.12: Answer Advanced cards from the keyboard'
type: other
created_date: '2026-12-08T07:35:00Z'
updated_date: '2026-12-08T07:35:00Z'
---
# TASK-5.12: Answer Advanced cards from the keyboard

Status: Done · Completed: 2026-12-08 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-2 · Requirements: REQ-046 (046.1, 046.3, 046.4), REQ-047.2, REQ-048, REQ-049.1 · Branch: doit/TASK-5.12

## What was asked
On an Advanced card, F/C/K/R pick Fold/Call/Check/Raise, but only the answers legal for the spot respond. Buttons show their letters. A keyboard-only learner can reach and see focus on every control. Spec: doit/TASK-5.12/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Shortcuts apply wherever `AdvancedCardView` renders: Advanced drill (stream and deck), Focus drill, Advanced lesson practice | yes | One shared component; a badge that does nothing would mislead | Add an opt-out prop |
| A-2 | Keys do nothing when the target is in `input, select, textarea` or is content-editable | yes | Typing must never answer (defensive; no such control exists today) | Ignore the target instead |
| A-3 | Keys do nothing while feedback shows: the listener is attached only while unanswered | yes | Advanced answers stay mounted after a pick, so unmounting would not detach it | Check `pick` in the handler |
| A-4 | Repeat, IME composition and Ctrl/Cmd/Alt are ignored and not prevented; Shift/Caps Lock are allowed (case-insensitive) | yes | Same as Basic | Reject Shift |
| A-5 | A key that answers calls `preventDefault()`; one that does not is never prevented | yes | Stops find-as-you-type; keeps Cmd+R reload working | Never prevent |
| A-6 | Keys bypass the pointer-only tap guard after Continue | yes | The guard is pointer-only by design; Basic keys bypass it too | Guard keys too |

## Clarifications and decisions
All three questions were auto-accepted at the recommended option (qa.md).
- Q-1: F Fold, C Call, K Check, R Raise, matched on `event.key`, case-insensitive.
- Q-2: Letter badge inline before the name, with no hint sentence. `.advanced-answers` button padding goes from 16px to 8px 4px. Basic's absolute left badge would overlap the name at 320px.
- Q-3: Append one "Advanced drill, keyboard only" state to the locked `e2e/layout-sweep.spec.ts`, additive only. Each owner of that file has a note about the change.
- D-3: Buttons get `aria-label`, `aria-keyshortcuts` and `data-shortcut`; `textContent` is unchanged, so no locked test needed re-pinning.
- D-4: `ANSWER_KEYS` lives in `AdvancedDrill.tsx`, not in core.

## What was built
- `src/ui/AdvancedDrill.tsx`: `ANSWER_KEYS` and a document keydown listener in `AdvancedCardView` that is attached only while the card waits. It ignores repeat, IME, modifiers and form-control targets, and answers only legal letters. Each button carries the three attributes.
- `src/ui/app.css`: `.advanced-answers button` has padding `8px 4px` and `nowrap`. A compact inline `::before` badge (min-width 1.25em, 0.8em font, negative block margins so the button height is unchanged).
- `src/ui/AdvancedDrill.keys.acceptance.test.tsx`: new, SPEC-01..05.
- `e2e/layout-sweep.spec.ts`: one appended state, "Advanced drill, keyboard only". It checks badges, focus rings, the Tab walk (Chromium), a Space/Enter/letter journey, and a 320px check that each answer, forced pressed, doesn't overflow and has equal height.
- `README.md`: one sentence on the shortcuts.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..05 | AC#1-4 | Vitest acceptance file (41 assertions) | PASS | judge r1 |
| SPEC-06 | AC#1, AC#4, DoD#4-6, DoD#8 | Layout-sweep state: axe, 44px targets, no scroll 320-1440, 375x667 fit | PASS | judge r1; branch CI green on the fix commit, Linux E2E included |
| SPEC-07 | DoD#7 | README grep | PASS | judge r1 |
| SPEC-08 | DoD#2-3 | lint, typecheck, `npm test` | PASS | gates (4 runs) |

Judge round 1 passed 8/8, including holdout checks. No SPEC item failed at any point (`item_failures` all 0).

## Review
Review r1 raised one MAJOR: at 320px a pressed bold Raise button with its badge had only about 2px spare and could wrap on wider fonts. The fix was a smaller badge, 4px side padding, `nowrap`, and a sweep assertion for no overflow and equal heights. The spare room is now 16.5px, and r2 confirmed the fix. The security review was skipped (local keyboard events only).

### Non-blocking review notes (deliberately not fixed)
- NIT: the viewport restore in the new 320px check isn't in `try/finally` (`e2e/layout-sweep.spec.ts` ~line 2860). If the check throws, the test fails anyway.

## How to try it
`npm run dev`, open Advanced drill, answer with F/C/K/R, press Enter to continue, and try an illegal key. Run `npm test`, then `npm run e2e -- layout-sweep`.

## Run metrics
Questions 3 (auto-accepted) · assumptions 6 · review rounds 2 · judge rounds 1 (PASS) · gate runs 4 · escalations 0 · one layout-sweep unlock.

## Known limitations and follow-ups
- None needed.

Not tracked: the Basic listener doesn't ignore keys typed in form controls. Basic has no form control, so it is harmless and stays below the value bar.

## Lessons for the factory (proposals — not applied)
- The r1 MAJOR was a 2px fit margin the builder reported itself. A 320px "no wrap, equal height" check should be part of the standard template for any inline badge or label added to a button row. That would catch it in build instead of review.
