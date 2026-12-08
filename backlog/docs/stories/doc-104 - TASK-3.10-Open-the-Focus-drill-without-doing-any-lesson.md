---
id: doc-104
title: 'TASK-3.10: Open the Focus drill without doing any lesson'
type: other
created_date: '2026-12-08T06:47:00Z'
updated_date: '2026-12-08T06:47:00Z'
---
# TASK-3.10: Open the Focus drill without doing any lesson

Status: Done · Completed: 2026-12-07 · Epic: TASK-3 — Learn the chart · Milestone: m-2 · Requirements: REQ-014.1 · Branch: doit/TASK-3.10

## What was asked
Pin REQ-014.1 for the Focus drill, as TASK-3.9 did for Basic and Advanced. On a fresh install with no lesson done, Focus drill must open from Home (AC#1), and no choice may be disabled or prompted because of lessons (AC#2). Spec: doit/TASK-3.10/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | AC#2 is asserted only on choices that stay available after TASK-10.6: the 5 seat-group radios, "Any unlocked level", "Level 1", and Start for the defaults and for Late + Level 1. Levels 2-6 are not asserted, because their disabling is about levels, not lessons. The test also finds no dialog and no `/lesson/i` text on the chooser | yes | Stays green when TASK-10.6 disables locked levels | Assert all 7 level radios, once TASK-10.6 has shipped |
| A-2 | "A Focus card is dealt" is shown by rendered text: h1 "Focus drill", "0 / 20", seat "CO (Late)" or "BTN (Late)", an unopened action line, only fold as a non-marker action, 3 enabled answers | yes | Works for any seed | Read the stored answer's `mode: 'focus'` |
| A-3 | "Fresh install, no lesson done" means a new Playwright context where Learn shows "Start here" (same as TASK-3.9) | yes | Same evidence as the sibling guard | Read IndexedDB for zero ticks |

## Clarifications and decisions
- Q-1 (auto-accepted): append a second, independent test to `e2e/drills-without-lessons.spec.ts`. That file is locked by TASK-3.9. The existing test is untouched, nothing is dropped, and a note is on TASK-3.9.
- D-1: test-only change in the existing guard file. This is cheaper than a new file, and cheaper than a sweep state, which would run in 6 projects instead of 2.

## What was built
- `e2e/drills-without-lessons.spec.ts` → one new test (53 added lines). It runs in Chromium and WebKit at 375×667.
- Flow: Home → Focus drill link → chooser (no gate, all choices enabled) → Late + Level 1 → Start → first card → answer Raise and see feedback → all requests were same-origin.
- No change under `src/`, README, CSS, routes or storage.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1, AC#2, DoD#1, DoD#6 | e2e journey, Chromium + WebKit | Pass | gates/build-1.json, gates/fix-2.json |
| SPEC-02 | DoD#2-5, 7, 8 | lint, typecheck, `npm test`, `npm run e2e`, no `src`/README diff | Pass | gates/fix-2.json |

- Gate runs: 2, both PASS. Judge round 1: PASS, no sendbacks.
- Holdout mutations make the test fail: Start disabled fails on `toBeEnabled`. A "Complete a lesson first" note fails the `/lesson/i` check.

## Review
Review round 1 had no blocking findings. Security review was skipped because the change is test-only.

### Non-blocking review notes (deliberately not fixed)
- NIT: the "Start here" block repeats the first test's. It was kept because that test is locked.

## How to try it
`npx playwright test e2e/drills-without-lessons.spec.ts`

## Run metrics
Questions 1 (auto-accepted) · assumptions 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 53 (1 file).

## Known limitations and follow-ups
- Levels 2-6 are deliberately unasserted (A-1). No follow-ups.
- Not tracked (infra, below the value bar): the test-integrity check flags the env-gated skip in `e2e/deployed.spec.ts` (from TASK-2.8). It is unrelated to this story and has caused no failure.

## Lessons for the factory (proposals — not applied)
None. The run was clean.
