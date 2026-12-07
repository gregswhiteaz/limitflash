---
id: doc-85
title: 'TASK-9.9: See what I need for the next rank'
type: other
created_date: '2026-12-07T19:34:00Z'
updated_date: '2026-12-07T19:34:00Z'
---
# TASK-9.9: See what I need for the next rank

Status: Done · Completed: 2026-12-07 · Epic: TASK-9 — Track mastery and rank · Milestone: m-1 · Requirements: REQ-031.7 · Branch: doit/TASK-9.9

## What was asked
Progress shows the rank above the learner's current rank and one row per condition of its rule, each with the current value, the threshold and a met / not-met mark. At Casino-ready it shows "Top rank reached". Spec: doit/TASK-9.9/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Levels row shows `min(newest, through) of through` (level 5 unlocked reads "Levels 1 to 3 unlocked: yes (3 of 3)"). | yes | "4 of 3" would be nonsense; `met` already uses `newest >= through`. | Show the raw newest level. |
| A-2 | Thresholds print with one decimal (`85.0%`); counts are integers. | yes | Matches formatPercent. | Print `85%`. |
| A-3 | Progress calls `evaluateRank` once and takes `.rank` from it, replacing the `rankOf` memo. | yes | `rankOf` is `evaluateRank(...).rank`. | Call both. |
| A-4 | The Casino-ready conditions and "Top rank reached" are covered in the layout sweep by one fixture page rendering `NextRank`, not a 600-answer history. | yes | Same pattern as the deck-summary fixtures; cheap. | Seed a Casino-ready state. |

Also decided by auto-accepted questions (recommended answers): Q-1 row wording with a shape mark (✓/✗) plus visually hidden "Met: "/"Not met: "; Q-2 placement inside the Rank section, no new heading; **Q-3 rule rows ("<previous rank> met: yes") are shown for every rank that has one. AC#3 and AC#4 list fewer conditions, so they were read as partial lists. Please review this.**

## What was built
- `src/core/rank/next-rank.ts` (pure): `nextRankRule` (rule of the rank above the current rank, `null` at Casino-ready), `conditionText` (row text from the condition data, not hard-coded per rank), `TOP_RANK_TEXT`.
- `src/ui/NextRank.tsx`: "Next rank: <Name>" plus a condition list, or "Top rank reached".
- `src/ui/Progress.tsx`: single `evaluateRank` memo; renders `NextRank` under the current/best rank line.
- `README.md`: Progress paragraph updated.
- Tests: `src/core/rank/next-rank.test.ts`, `src/ui/next-rank.acceptance.test.tsx`; additive sweep lines in two existing states plus one fixture state in `e2e/layout-sweep.spec.ts`.
- No change to rank rules, thresholds or stored best. No new CSS or dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01..06 | AC#1-#6 | acceptance tests (fresh, Apprentice, Regular, Solid, best vs current, Casino-ready) | pass |
| SPEC-07/08 | row text, raw-ratio rule, next-rank lookup | unit tests | pass |
| SPEC-09 | layout, axe, no horizontal scroll | sweep, Chromium 320 and 1024, WebKit 320 | pass, axe 0 violations |
| SPEC-10 | gates | `npm test`, lint, typecheck | pass |

- Gates: build and fix runs both PASS (602 changed lines; coverage lines 99.72%).
- Judge round 1: PASS, 10/10. It seeded its own histories for AC#2-#6 and every row matched. The raw-vs-rounded edge (189 of 199 shows `95.0% (needs 95.0%)` as not met) was confirmed.

## Review
No blocking findings. Security review was skipped (pure display story, no new input or storage).

### Non-blocking review notes (deliberately not fixed)
- Code NIT: `src/ui/Progress.tsx:19` doc comment first line is longer than the file's wrap width.
- Judge J-1-01 (LOW): wording on the sweep width in the judge's notes.

## How to try it
`npm run dev`, open `/#/progress` on a fresh profile: "Next rank: Apprentice" with two unmet Basic rows. Sweep: `npm run e2e -- e2e/layout-sweep.spec.ts -g "Progress"`.

## Run metrics
Questions 3 (auto-accepted) · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 602.

## Known limitations and follow-ups
None.

## Lessons for the factory (proposals — not applied)
None; the run had no failures or sendbacks.
