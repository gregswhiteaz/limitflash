---
id: doc-108
title: >-
  TASK-6.9: Keep card and feedback motion short and off when I ask for reduced
  motion
type: other
created_date: '2026-12-08T08:14:00Z'
updated_date: '2026-12-08T08:14:00Z'
---
# TASK-6.9: Keep card and feedback motion short and off when I ask for reduced motion

Status: Done · Completed: 2026-12-08 · Epic: TASK-6 — Learn from each answer · Milestone: m-2 · Requirements: REQ-050.4 · Branch: doit/TASK-6.9

## What was asked
The app had no motion. Add one short fade for dealt hole cards and for the feedback. It must be off when the user asks for reduced motion. No other screen may have motion. Spec: doit/TASK-6.9/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | "Every screen" means every state in `SWEEP_STATES` (Home, route screens, lessons, deck screens). | yes | The sweep is the registry of screens. | Also loop over `routeScreens(ROUTES)`. |
| A-2 | The motion check reads computed `animation-*`/`transition-*` on every element plus `document.getAnimations()`. | yes | A 150 ms fade can finish before the check runs, and hover transitions are not "running" at load. | Use only `getAnimations()`, which can pass by timing luck. |
| A-3 | `expectNoAxeViolations` waits for running animations to finish before scanning. | yes | Axe would sample text mid-fade and flake. | Run the whole sweep under reduced motion, which hides motion from the check. |

## Clarifications and decisions
- Q-1 (fade style): auto-accepted the recommended choice. It is a 150 ms opacity fade, with no slide.
- Q-2 (where to test): auto-accepted the recommended choice. The checks live in `e2e/layout-sweep.spec.ts`, with no new e2e file.
- D-2: all motion rules and the duration token sit inside `@media (prefers-reduced-motion: no-preference)`. Reduced motion therefore has no animation at all. This also keeps the palette test and the Home snapshot unchanged.

## What was built
- `src/ui/app.css`: `@keyframes lf-fade-in` plus a `no-preference` block. It applies `animation: lf-fade-in var(--motion-duration) ease-out` (150 ms) to `.hole-cards li` and `.feedback`.
- `e2e/support/layout.ts`: `expectOnlyDrillMotion` and `finishAnimations`.
- `e2e/support/axe.ts`: waits for animations before `analyze()`.
- `e2e/layout-sweep.spec.ts`: a motion check on every swept screen, a drill motion test and a probe that proves the check catches stray motion.
- `README.md` "Look and feel": states the motion rule.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 to SPEC-06 | Fade timing, reduced-motion off, no motion elsewhere, check catches strays, lint/typecheck/coverage, README | Layout sweep e2e plus judge holdout checks in Chromium and WebKit | Pass, 6/6 | judge/round-1.json |

- Judge round 1: PASS, no failures.
- Branch CI: green on Linux.
- Gate runs: 2.

## Review
Round 1 had no blocking findings. Security review was skipped because the change is CSS and test code only.

### Non-blocking review notes (deliberately not fixed)
- MINOR: `motionOf` duplicates `ms()`.
- MINOR: `finishAnimations` would hang on an infinite animation. The sweep rejects those first.
- NIT: the change is 201 lines against a budget of 170.

## How to try it
Run `npx playwright test e2e/layout-sweep.spec.ts`. For the manual check, open a drill and answer a card. The cards and feedback fade in. Turn on "reduce motion" in the OS and they appear instantly.

## Run metrics
Questions: 2 (both auto-accepted) · assumptions logged: 3 · review rounds: 1 · judge rounds: 1 · gate runs: 2 · escalations: 0 · changed lines: 201.

## Known limitations and follow-ups
No follow-ups.

Not tracked (infra, below the value bar): the `motionOf` and `ms()` duplication. The `finishAnimations` hang on an infinite animation, which no real screen has and the sweep already rejects.

## Lessons for the factory (proposals — not applied)
None. The run was clean. The only miss was the 31-line overrun of the line budget.
