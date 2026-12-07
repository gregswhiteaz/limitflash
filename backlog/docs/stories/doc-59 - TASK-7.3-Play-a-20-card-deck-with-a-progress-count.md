---
id: doc-59
title: 'TASK-7.3: Play a 20-card deck with a progress count'
type: other
created_date: '2026-12-07T08:17:00Z'
updated_date: '2026-12-07T08:17:00Z'
---
# TASK-7.3: Play a 20-card deck with a progress count

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-023.1, REQ-023.2, REQ-024.1, REQ-024.3, REQ-025.1, REQ-025.2 · Branch: doit/TASK-7.3

## What was asked
Play a stored 20-card deck with a progress line ("0 / 20", "7 / 20"), end the deck after card 20 with no further card, and make lesson-practice answers refresh the session's answers and schedules so the next deck sees them (AC#7). AC#3/4/5 (due-first, box 2 after Correct, Wrong card returns) already held after TASK-7.15 and are now proven by acceptance tests. Spec: doit/TASK-7.3/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `total` = deck card count; `answered` = index + (feedback shown ? 1 : 0), and `total` once ended | yes | TASK-7.5/7.13 can grow the count without touching the view | change `useDeckRun` |
| A-2 | A card whose record write failed still counts as answered | yes | The learner answered it | skip in count |
| A-3 | At the end the slot stays as written (position 20); nothing new is written | yes | Clearing belongs to TASK-7.4/7.9 (7.15 A-10) | clear slot in `next()` |
| A-4 | Focus moves to the "Deck complete" h1 (`tabIndex=-1`) | yes | Continue unmounts; same pattern as StorageGate | drop the effect |
| A-5 | AC#5 "next drill straight away" = Back to Home then Basic drill in the same load; unit tests model it as a remount | yes | Same session state, next seed | reload page |
| A-6 | Lesson practice calls `recordAnswer(record, storedSchedule)` once the save resolves; on a failed save it only logs | yes | Session holds only stored answers | refresh at answer time |
| A-7 | Lesson records join the session answers as well as schedules | yes | Matches the state after a reload; `unlockedLevels` ignores mode `lesson` | schedules only |
| A-8 | Advanced deck mode renders its own h1 + progress, then `AdvancedCardView heading={null}` | yes | Progress sits right under the h1 without changing the card view | add a `progress` prop |
| A-9 | `DeckProgress`/`DeckComplete` live in new `src/ui/deck-view.tsx` | yes | Layout-sweep fixtures server-render exported components | inline |

Questions (all auto-accepted at the recommended answer):
- Q-1: a minimal "Deck complete" end screen (focused h1 + "20 / 20", Back to Home link) until TASK-7.4's summary.
- Q-2: progress as plain "n / 20" under the h1, margin 0, not a live region (locked tests expect exactly one `role="status"`).
- Q-3: deck record stays `in-progress`; TASK-7.4 AC#7 sets `finished`. Slot stays at position 20.

Locked-test re-pins (no assertion removed): `e2e/layout-sweep.spec.ts` gets 3 states appended; `e2e/basic-drill-seed.spec.ts` (owner TASK-4.2) now asserts "Deck complete" after card 20, then Back to Home → Basic drill, keeping every earlier assertion. The 7.15 rollover unit test was rewritten with all assertions kept.

## What was built
- `src/ui/deck-run.ts`: `useDeckRun` returns `answered`, `total`, `ended`. Continue on the last card sets `ended`; the 7.15 rollover is gone (no `seeds()`, build or write). `answer` is ignored once ended.
- `src/ui/deck-view.tsx` (new): `DeckProgress`, `DeckComplete`.
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx`: progress line under the h1 in deck mode; `DeckComplete` at the end. Stream (test-hook) mode unchanged.
- `src/ui/LessonPractice.tsx`: stored answers refresh the session via `recordAnswer`.
- `src/ui/app.css`: `.deck-progress { margin: 0; }`. README updated.
- No new dependency, setting, persisted-format change or CI job.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..07 | AC#1-7 | `src/ui/deck-progress.acceptance.test.tsx` (locked) | PASS | judge r1 |
| SPEC-08 | deck-end journey | `e2e/deck-end.spec.ts` (chromium, webkit) | PASS | judge r1 |
| SPEC-09/10 | progress/deck-end units, rewritten rollover test | `deck-drill.test.tsx` | PASS | judge r1 |
| SPEC-11 | lesson refresh: failure, no provider, order | `lesson-session.test.tsx` | PASS | judge r1 |
| SPEC-12..17 | re-pins, layout sweep, README | e2e + review | PASS | judge r1 |

- Build run: `npm test` 120 files / 459 tests, coverage 99.17% statements; `npm run e2e` 320 passed, 22 skipped (probes outside their projects); lint and typecheck clean. Gates 3 of 3 PASS.
- Judge r1: PASS on 17/17 items, no findings, no unproven AC or DoD.

## Review
No blocking findings. Security review skipped (UI only).

### Non-blocking review notes (deliberately not fixed)
- NIT: 929 changed lines against the 800 budget (source ~90; the rest is tests and per-file harness boilerplate). Scope was 13 files, at budget.

## How to try it
`npm test`, `npm run e2e`. In the app, start a Basic or Advanced drill, answer 20 cards and press Continue. "Deck complete" and "20 / 20" show.

## Run metrics
Questions 3 (auto-accepted) · assumptions 9 · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · changed lines 929.

## Known limitations and follow-ups
- Notes added (no tasks): TASK-7.4 and TASK-7.5 will need to re-pin these tests. TASK-7.4 replaces the "Deck complete" screen and sets the record `finished`. TASK-7.5 changes `total` with retries. Both are planned owners (SC-1).
- SC-2: with the "Progress won't be saved" notice showing, the tallest Advanced card scrolls 24 px at 320×667. It is rare, so it is left below the bar. If it is judged user-visible enough, add an AC to TASK-7.4 or a layout task. [trainer]
- Not tracked: nothing infra.

## Lessons for the factory (proposals — not applied)
- The scope budget (800 lines) was underestimated for test-heavy stories (929 actual, tests ~840). Count harness boilerplate when budgeting, or exclude tests from the line budget.
