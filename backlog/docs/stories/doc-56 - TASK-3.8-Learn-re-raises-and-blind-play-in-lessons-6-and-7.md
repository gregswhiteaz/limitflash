---
id: doc-56
title: 'TASK-3.8: Learn re-raises and blind play in lessons 6 and 7'
type: other
created_date: '2026-12-07T06:52:00Z'
updated_date: '2026-12-07T06:52:00Z'
---
# TASK-3.8: Learn re-raises and blind play in lessons 6 and 7

Status: Awaiting user sign-off on lesson text (DoD#1) · Completed: 2026-12-06 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-012 (REQ-012.1, 012.2), REQ-013.1 · Branch: doit/TASK-3.8

> **DoD#1 is awaiting the user.** The wording of lessons 6 and 7 (spec §5 "Lesson text") was auto-accepted in autopilot (Q-1), not read by the user. The judge marks SPEC-11 NOT PROVEN by design. Please read the two lessons in Learn and sign off, or send edits.

## What was asked
Add the last two lessons, 6 "Re-raises" and 7 "Playing the blinds", so Learn lists all 7 lessons (REQ-012.1). Each is 3–6 pages of at most 120 words, with chart-checked examples, and ends with 5 Advanced practice cards from its own situations. Lesson 6 uses `re-raise` and `re-raise-not-mine` spots. Lesson 7 uses `blind-defence-early` and `blind-defence` spots (SB and BB). Cards are graded, recorded and scheduled like lesson 2–5 cards. Spec: doit/TASK-3.8/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | Scopes: `LESSON_PRACTICE_SITUATIONS[6] = ['re-raise','re-raise-not-mine']`, `[7] = ['blind-defence-early','blind-defence']`. Nothing else changes in `practice.ts`. | yes | Add a `practice` field on `Lesson` |
| A-2 | 4 pages per lesson. Practice records use `deckId: null`. | yes | 3, 5 or 6 pages (the sweep helper then needs a page-count parameter) |
| A-3 | Dealing stays spot-uniform. Situation shares: **lesson 6 re-raise about 56% (9/16 spots), re-raise-not-mine about 44%; lesson 7 50/50** (4 spots, each blind 50%). Both situations appear in about 93% of single runs (932 and 951 of 1,000 seeded runs). | yes | Pick the situation 50/50 first, then the spot |
| A-4 | The free-text ban (D-4, `freeTextProblems`) applies. `\braise\b` matches inside "re-raise", so the prose says "third bet", "fourth bet", "the cap", "match", "come back with", "let the hand go" and "defend". Chart actions are structured references. | yes | Relax the rule or reword |
| A-5 | In re-raise examples a rendered "Raise" means the cap (fourth bet). Lesson 6 page 1 says so. This matches the Raise button and the reason text ("cap"). | yes | Change the `partText` wording |
| A-6 | Layout sweep gets 6 new states, using the measured worst-case fixture cards. Feedback fixtures use `grade: wrong, major: true`, like the existing ones. | yes | A live state per lesson, or one per page |
| A-7 | One e2e journey: lesson 7 on a fresh profile, 4 pages, 5 cards answered by `press('Enter')`, then the tick. It reads IndexedDB for 5 `answers` records (`lessonId 'lesson-7'`) and a `schedules` entry per card. | yes | n/a |
| A-8 | The fake "lesson with no practice" in three locked tests moves from lesson 6 to lesson 99 "No practice". REQ-012.1 caps lessons at 7, so 99 never gets a scope. | yes | Delete the assertions, or stub `practiceSituations` |
| A-9 | The lesson 6 graded-card check is JJ at BB re-raise with the 3-limper story, answered Call: Acceptable, chart "Raise (Call also OK)", reason "...cap with a pair of jacks.", box kept. | yes | Pick another cell |

## Clarifications and decisions
Both questions were auto-accepted in autopilot (recommended answer taken). The user has not seen them.
- **Q-1 Lesson text** (auto-accepted): 4 pages each (79/56/95/115 and 84/64/75/101 words), 12 chart-checked examples per lesson. The prose says "third bet / cap" because of the free-text ban on "re-raise". DoD#1 not ticked.
- **Q-2 Locked-test re-pins** (auto-accepted): six locked tests change with no assertion removed. Four lesson lists gain entries 6 and 7 (`Learn.test.tsx` has two lists, plus `Learn.advanced-practice`, `Learn.limpers-raise-practice`). The fake no-practice lesson moves from 6 to 99 in `Learn.practice.test.tsx`, `advanced-practice.test.ts` and `limpers-raise-practice.test.ts`. The layout sweep only has states appended.
- D-1 to D-5: data-only production change; text per §5; spot-uniform mix (TASK-3.7 Q-2 precedent); re-pins applied exactly; no storage/network code, so no security review.

## What was built
Production change is data only. Learn, the runner, the dealer and the save path are scope-driven and reused unchanged.
- `src/core/lesson/lessons.ts` — lessons 6 (`RE_RAISES`) and 7 (`PLAYING_THE_BLINDS`); `LESSONS` lists all 7.
- `src/core/lesson/practice.ts` — the two scope entries.
- `src/ui/advanced-fixtures.ts` — 3 test-only fixtures (BB re-raise JJ, SB blind-defence-early AKo, SB blind-defence KQs).
- New tests: `src/core/lesson/lessons-6-7.content.test.ts`, `src/core/lesson/reraise-blinds-practice.test.ts`, `src/ui/Learn.reraise-blinds-practice.test.tsx`, `e2e/lesson-blinds.spec.ts`.
- Modified tests: the six Q-2 re-pins and `e2e/layout-sweep.spec.ts` (+6 states).
- `README.md` — Lessons section names all 7 lessons.
No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01 to SPEC-07 | Lists, content, dealing, grading and save, e2e | Unit, component and e2e tests (new files above) | PASS |
| SPEC-08 | Layout sweep, 6 states | `e2e/layout-sweep.spec.ts` | PASS |
| SPEC-09, SPEC-10 | Scopes, README | Tests and review | PASS |
| SPEC-11 | DoD#1, user sign-off on lesson text | Needs the user | NOT PROVEN (by design) |

- `npm test`: 110 files, 412 tests passed. Coverage lines 99.72%, statements 99.05%. Format, lint (0 warnings) and typecheck clean.
- Full e2e: 298 passed, 22 skipped. Gates: build-1 and fix-2 both PASS.
- Judge round 1: SPEC-01 to SPEC-10 PASS, no findings. The verdict tool reports FAIL only because of SPEC-11, so there was no send-back.

## Review
Code review round 1: no findings (every rubric item passed; text matches spec §5; locked-test edits limited to Q-2). Security review skipped (data plus test-only fixtures).

### Non-blocking review notes (deliberately not fixed)
None.

## How to try it
`npm test`; `npx playwright test e2e/lesson-blinds.spec.ts`; `npx playwright test e2e/layout-sweep.spec.ts -g "blinds|Re-raises"`. In the app: Learn, lesson 6 or 7, read 4 pages, Start practice.

## Run metrics
Questions 2 (auto-accepted) · assumptions 9 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 930 (gate fix-2).

## Known limitations and follow-ups
- [trainer] User sign-off on lesson 6 and 7 wording (DoD#1), owned by TASK-3.8 itself. Edit the text in `lessons.ts` if the user wants changes.
- Lesson 6 shows re-raise cards about 56% of the time against 44% re-raise-not-mine. The user can ask for a 50/50 situation split (A-3).

## Lessons for the factory (proposals — not applied)
- Nothing went wrong or slow in this run (no send-backs, no findings). One proposal: when a story's text must be signed off by the user, the spec could mark it up front as a post-merge item, so the judge's FAIL on that single item does not look like a failure.
