---
id: doc-60
title: >-
  TASK-3.5: See Learn marked "Start here" until I have learned or answered any
  card
type: other
created_date: '2026-12-07T08:37:00Z'
updated_date: '2026-12-07T08:37:00Z'
---
# TASK-3.5: See Learn marked "Start here" until I have learned or answered any card

Status: Done · Completed: 2026-12-07 · Epic: TASK-3 — Learn the chart · Milestone: m-1 · Requirements: REQ-010.4, REQ-010.5 · Branch: doit/TASK-3.5

## What was asked
While nothing is stored (no answer record in any mode, no lesson tick), Home shows the visible text "Start here" on the Learn entry. It goes once the learner answers or finishes anything, and comes back after a reset. Nothing new is stored. Spec: doit/TASK-3.5/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | "No answers" is `StoredAnswersContext.length === 0` and "no ticks" is `LessonTicksContext.ticks.size === 0`. Both are session state (launch load plus new saves). | yes | Same source Home's other state uses; no flag. | Read the store directly. |
| A-2 | Outside StorageGate (tests, sweep fixture, `<App />` static markup) the context defaults mean "nothing stored", so the marker shows. | yes | Defaults already mean fresh install. | Add a "provider present" signal. |
| A-3 | With storage unavailable (in-memory fallback), the marker follows the session: shown at launch, gone after an answer, back next launch. | yes | Matches "Progress won't be saved". | Hide it whenever storage is unavailable. |
| A-4 | A failed answer save (drill or lesson) does not call `recordAnswer`, so the marker stays. | yes | An unsaved answer is not in the store. | Hide on any answer attempt. |
| A-5 | The marker attaches to the entry with `id === 'learn'`; with no such entry, no marker. | yes | Marker is about Learn only. | Attach to the first entry. |
| A-6 | Lesson practice saves in the background, so Back to Home before the first save resolves may show the marker for a few ms. | yes | Avoids changing the practice; the window is one IndexedDB put. | Make practice wait for the save. |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended): placement, text and accessibility. "Start here" sits in the Learn `<li>` after the link as a non-focusable `span#home-start-here.start-here`. The link's `aria-describedby` points at it only while shown, so the link name stays "Learn". The `li` becomes a flex row with a 12px gap and the span is weight 600. The Learn box is about 90px narrower than the others. Alternatives rejected: overlay inside the box, text inside the link (needs re-pins), separate line above.
- Auto-accepted: one additive state "Home, Start here" in the locked `e2e/layout-sweep.spec.ts`.

## What was built
- `src/ui/Home.tsx`: reads both contexts; while both are empty, renders the marker after the Learn link and sets `aria-describedby`.
- `src/ui/app.css`: `.home-entries li` flex row, link sizing, `.start-here`.
- `src/ui/App.test.tsx`: expected static markup now includes the marker (A-2).
- `src/ui/Home.start-here.test.tsx` (new, 7 tests), `e2e/start-here.spec.ts` (new journey: fresh install, one Basic answer, close and reopen).
- `e2e/layout-sweep.spec.ts`: one additive state. `README.md`: one sentence.
- No new dependencies. Storage, providers and routes are untouched.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | Fresh install, answer, reopen | e2e `start-here.spec.ts` | Pass | gates/fix-2.json |
| SPEC-02..08 | Marker shown/hidden per answer, tick and failure case; accessible name and description | `Home.start-here.test.tsx` | Pass | gates/fix-2.json |
| SPEC-09 | Layout at all sweep sizes | layout sweep state | Pass | gates/fix-2.json |
| SPEC-10 | README | doc check | Pass | judge/verdict-1.json |
- `npm test`: 121 files, 466 tests passed. `npm run e2e`: 328 passed, 22 skipped, 0 failed. Lint and typecheck pass. Gate runs: 2.
- Judge round 1: PASS, 10/10, no findings. One build-time fix: an e2e locator was rooted at the nav instead of the page.

## Review
No blocking findings. Security review skipped (UI only).

### Non-blocking review notes (deliberately not fixed)
- NIT `src/ui/Home.tsx:19`: the `'learn'` id is a string literal inside the map callback. No change needed.

## How to try it
`npm run dev`, open a fresh profile: Learn shows "Start here". Answer a card or finish a lesson practice, then go Home: the marker is gone. Tests: `npm test`, `npm run e2e`.

## Run metrics
Questions 1 (auto-accepted) · assumptions 6 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 377.

## Known limitations and follow-ups
- [trainer] TASK-9.12 (Settings reset): after clearing the store, the session providers must be refreshed so the marker returns. Already noted on TASK-9.12; no new task needed.

## Lessons for the factory (proposals — not applied)
None significant. The one build slip (a locator rooted at the wrong element) was caught by the first e2e run.
