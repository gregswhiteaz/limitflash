---
id: doc-14
title: 'TASK-6.1: See my Basic answer graded with the hand''s tier, then continue'
type: other
created_date: '2026-12-06T09:23:00Z'
updated_date: '2026-12-06T09:23:00Z'
---
# TASK-6.1: See my Basic answer graded with the hand's tier, then continue

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-0 (M1 walking skeleton, last story) · Requirements: REQ-021.1, REQ-021.2, REQ-021.6, REQ-021.7 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Branch: doit/TASK-6.1

## What was asked
On the Basic drill, picking a tier now shows feedback in place of the answer buttons: the grade line (`Correct`, `Acceptable`, `Wrong`, `Wrong — Major`), the learner's picked tier, the hand's tier, and a Continue button. The next card is dealt only when the learner continues (Continue, a tap on the feedback, or Enter/Space). Nothing advances on a timer. Spec: doit/TASK-6.1/spec.md.

## Assumptions made without asking — please review
Q-1 and Q-2 were auto-accepted in autopilot (recommended options), not answered by the user. D-3 and D-4 were accepted by the orchestrator. Please review them with the table.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `role="status"` stays on the grade line only | yes | Keeps TASK-4.1's locked status-text assertions | Move the role to the whole block |
| A-2 | One seeded `Random` stream per screen open; Continue deals the next card from it inside the event handler (not a state updater, which StrictMode double-calls) | yes | First card per seed unchanged; n-th card reproducible | Re-seed per card |
| A-3 | Answer lines are a `<dl>` of dt/dd rows, no colon | yes | Stable test hook; TASK-6.5 adds an "also OK" row the same way | Plain `<p>` lines |
| A-4 | Focus is not moved after Continue | yes | Moving focus to Premium would make Enter pick Premium by accident; keyboard answering is TASK-4.4 | Focus first answer |
| A-5 | Layout-sweep state `Basic drill graded` keeps its name and also waits for Continue; no new state | yes | Same check count (7 states x 6 projects) | Add a state |
| A-6 | `cursor: pointer` on the feedback block, no colour | yes | Palette and grade colours belong to TASK-2.15 / TASK-6.2 | Remove the cursor rule |

## Clarifications and decisions
- Q-1 / D-1 (auto-accepted): texts `Your pick` and `Hand's tier`, button `Continue`, block `<section aria-label="Feedback">`.
- Q-2 / D-2 (auto-accepted): tap area is the feedback block only; focus moves to Continue, which has `aria-describedby` to the grade and answer lines; Enter/Space continues unless another control has focus; held-key repeats are ignored.
- D-3 (orchestrator): the "deployed preview build" check is the production build under `vite preview`; the single journey `e2e/pages-base-path.spec.ts` test 2 is extended. `e2e/deployed.spec.ts` (live site) is unchanged.
- D-4 (orchestrator): `Feedback` props are `{ grade, lines, onContinue }`, with one click handler on the section so one click never continues twice.

## What was built
- `src/ui/Feedback.tsx` (new): reusable block. Takes the shared `Grade` plus labelled `lines`, so TASK-6.2 (Advanced) reuses it. Handles click, a `document` keydown listener (Enter/Space), and focus on Continue. `gradeText` moved here from BasicDrill.
- `src/ui/BasicDrill.tsx`: stream and card state; after a pick renders `Feedback` with Your pick and Hand's tier; Continue deals the next card.
- `src/ui/app.css`: feedback layout, Continue full width and at least 44 px tall.
- Tests: `src/ui/Feedback.test.tsx` (2), `src/ui/BasicDrill.feedback.test.tsx` (8). Re-pins: `src/ui/BasicDrill.test.tsx` (0 buttons became exactly `['Continue']`), `e2e/pages-base-path.spec.ts` test 2 (Continue by click and by Enter), `e2e/layout-sweep.spec.ts` (waits for Continue). Test counts kept.
- `README.md`: feedback/Continue paragraph and journey. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..03 | Grade line, picked tier, hand's tier for Correct / Wrong / Major / Acceptable | happy-dom acceptance tests; judge holdout over 169 hands x 5 picks | PASS | judge/round-1.json |
| SPEC-04 | No advance without input | fake timers 10 s and 50 s; real browser 11 s idle (Chromium, WebKit) | PASS | judge/round-1.json |
| SPEC-05..08 | Continue, tap, Enter/Space deal exactly one next card from the same stream | acceptance tests; holdout 12 mixed continues under StrictMode match the twin stream | PASS | judge/round-1.json |
| SPEC-09,10,13 | Locked re-pins, journey, layout sweep | tests tightened, counts kept; e2e 54 passed, 18 skipped | PASS | gates/build-1.json |
| SPEC-11,12,14,15 | Feedback unit tests, README, other DoD | unit tests; README check | PASS | judge/round-1.json |

- `npm test`: 18 files, 81 tests passed; 100% line coverage. Lint, typecheck clean. `test:tooling`: 19 passed.
- Judge round 1: PASS, 15/15, with a real-browser run in Chromium and WebKit including keyboard paths. No send-backs. Gate runs: 2.

## Review
Round 1: no blocking findings. The security reviewer found nothing. The reviewer applied 12 mutations and all were caught.

### Non-blocking review notes (deliberately not fixed)
- NIT / judge J-1-01 (LOW): Ctrl, Cmd, Alt or Shift with Enter/Space also continues and calls `preventDefault`, so a browser shortcut such as Cmd+Enter is swallowed (`src/ui/Feedback.tsx:35`). Tracked below.
- NIT: `onContinue` is re-created each render, so the document keydown listener is re-added each time. Harmless.
- NIT: redundant `toBeTruthy` on `aria-labelledby` (`BasicDrill.feedback.test.tsx:187`).
- NIT: `.feedback-continue` repeats four declarations of `.tier-answers button` in `app.css`.

## How to try it
`npm run dev`, open Basic drill, pick a tier, then Continue / tap / Enter / Space. Tests: `npm test`, `npm run e2e`.

## Run metrics
Questions 2 (auto-accepted) · assumptions 6 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 595 (budget 560).

## Known limitations and follow-ups
- [trainer] Modifier keys: on the feedback screen, Enter/Space with Ctrl, Cmd or Alt must not continue and must not be prevented, so browser shortcuts keep working. Owner: TASK-4.4 (its Notes already say to ignore modifiers for number keys; add an AC that covers Continue too, or fix in `Feedback.tsx` line 35). User-visible, so it meets the tracking bar.
- Out of scope here, owned elsewhere: grade colour/icon/Major flag (TASK-6.2), reason (TASK-6.6), tier grid (TASK-6.7), Time's up (TASK-6.8), motion (TASK-6.9), focus after Continue (TASK-4.4).
- Not tracked (below the bar): listener re-subscription churn, redundant `toBeTruthy`, duplicated CSS (NITs, no failure). No infra items.

## Lessons for the factory (proposals — not applied)
- The scope budget was 560 lines and the change was 595. Tests are most of the lines, so the budget could count tests separately.
- Modifier-key handling was a gap in the spec. Add to the spec template for keyboard stories: "state what happens with Ctrl/Cmd/Alt held".
