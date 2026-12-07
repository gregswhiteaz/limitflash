---
id: doc-70
title: 'TASK-9.1: See my mastery per category on Progress'
type: other
created_date: '2026-12-07T13:12:00Z'
updated_date: '2026-12-07T13:12:00Z'
---
# TASK-9.1: See my mastery per category on Progress

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-010.1, REQ-030.1, REQ-030.2, REQ-030.3, REQ-030.6, REQ-030.8 · Branch: doit/TASK-9.1

## What was asked
Add a Progress screen (`#/progress`, Home entry after Chart). For 12 categories it shows mastery: accuracy over the category's last 50 counted answers, with the number of cards it is based on. Below 10 cards it says "Not enough cards yet". The 12 categories are Basic, Advanced overall, Early, Middle, Late, Blinds and Level 1 to 6. The screen also shows which levels are unlocked and the two storage notices. Spec: doit/TASK-9.1/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | "Last 50" means last 50 in stored order (oldest first). The module does not sort by `answeredAt`. | yes | `levelUnlocks` uses the same order. | Sort by `answeredAt`. |
| A-2 | The window is taken after `countedAnswers` and the category filter, so retries, lesson answers and other categories never take a slot. | yes | Matches AC#7 and the per-level windowing in `levelUnlocks`. | Window the raw history first. |
| A-3 | An `advanced` record with `spot === null` is skipped in every Advanced category. | yes | Keeps Advanced overall equal to the sum of seat groups and of levels. | Count it in Advanced overall only. |
| A-4 | Progress reads `StoredAnswersContext`, so this session's answers show without a reload. With no storage it shows the fresh-install state. | yes | Same source as Home's "Start here" and AdvancedDrill levels. | Re-read the store on open. |
| A-5 | One sweep state with seeded history covers the screen. Fresh-install text is tested in happy-dom only. | yes | Lean CI. | Add a fresh-install sweep state. |

## Clarifications and decisions
All three questions were auto-accepted at the recommended answer (autopilot).
- Q-1: mastery table. h2 "Mastery", a line "Accuracy over your last 50 cards in each category.", columns Category / Accuracy / Based on. Accuracy uses `formatAccuracy`, for example "94.0% (2 Acceptable)". Based on reads "50 cards" or "1 card", shown even below 10.
- Q-2: levels list. h2 "Levels", six items like "Level 1 (unopened): unlocked".
- Q-3: the two notices are plain paragraphs directly under the h1, no colour styling.
- D-2: Focus records count in no category. TASK-9.11 owns that.
- D-5: logic lives in a pure core module and the screen only renders.
- D-6: the locked Home-list tests were re-pinned by hand. They were not rewritten to derive the list from `ROUTES`, because that would stop them failing when a route is removed.

## What was built
- `src/core/mastery/mastery.ts`: pure `masteryByCategory(history)` returns the 12 `CategoryMastery` entries in display order. Each has `accuracy` and `enough`. It also exports `basedOnText`, `MASTERY_WINDOW` (50) and `MASTERY_MIN_CARDS` (10). It reuses `countedAnswers`, `accuracyOf`, `seatGroupOf` and `levelOf`.
- `src/ui/Progress.tsx`: the screen. Rows carry `data-category`. Level items carry `data-level` and `data-unlocked`. Levels come from the existing `unlockedLevels`.
- `src/ui/routes.ts`: `progress` entry at order 6.
- `src/ui/app.css`: `.mastery-table` and `.level-list` rules. Cells wrap and have no fixed widths.
- `README.md`: Progress paragraph.
- `e2e/support/seed-answers.ts`: test-only `seedAnswers` helper (raw IndexedDB).
- `e2e/layout-sweep.spec.ts`: one appended state, "Progress with seeded history".
- Re-pins that only append the Progress entry: `e2e/smoke.spec.ts` (locked TASK-1.1, 2.2, 3.1, 4.1, 5.8), `Chart.acceptance` (8.1), `AdvancedDrill.test` (5.8; also drops 'progress' from the stub filter), `Learn.test` (3.1), `BasicDrill.test` (4.1, 6.1), `deck-resume.acceptance` (7.6), and the unlocked `App.test` and `deck-drill.test`.
- No new dependencies. About 730 changed lines across 17 files (gate count).

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..08 | AC#1-8 | `src/ui/Progress.acceptance.test.tsx` (happy-dom) | PASS | gates/build-1.json, judge/verdict-1.json |
| SPEC-09 | DoD#1, AC#2, AC#5 | `src/core/mastery/mastery.test.ts` | PASS | same |
| SPEC-10 | layout/a11y DoD | sweep state "Progress with seeded history" | PASS | judge round 1 |
| SPEC-11 | quality gates | `npm test`, lint, typecheck | PASS | coverage 99.74% lines overall, 0 lint warnings |
| SPEC-12 | README | `grep -n "#/progress" README.md` | PASS | judge round 1 |

- Judge round 1: PASS 12/12. The judge ran the end-to-end scenario in Chromium and WebKit at 375 and 320 px and computed the figures independently. axe found 0 violations.
- Gate runs: 2 (build, fix). No send-backs and no item failures.

## Review
Code review round 1: no blocking findings. Security review skipped: pure logic over already-validated answers, constant-text UI, no new storage read path, network or URL parsing.

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/core/mastery/mastery.ts:28`: the `advancedSpot` helper is tiny but used three times. The reviewer said no change was needed.

## How to try it
`npm run dev`, open Home, pick Progress. Play a Basic deck, then reopen Progress to see Basic fill in. Tests: `npm test && npm run lint && npm run typecheck`. Sweep: `npx playwright test e2e/layout-sweep.spec.ts -g "Progress with seeded history"`.

## Run metrics
Questions 3 (auto-accepted) · assumptions 5 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines ~730.

## Known limitations and follow-ups
- Not in this task (owned elsewhere): rank and best rank (TASK-9.2), missed-card recall (TASK-9.4), the 30-deck chart (TASK-9.5), totals (TASK-9.9). Focus answers counting as Advanced is TASK-9.11. No new follow-up tasks are needed.

## Lessons for the factory (proposals — not applied)
- Every new Home route costs about 8 re-pins of locked Home-list tests (5 locked task owners, plus 2 unlocked files). It is not worth a task: deriving those lists from `ROUTES` would loosen locked assertions. Future route stories should budget for the re-pins in the spec, as this one did.
