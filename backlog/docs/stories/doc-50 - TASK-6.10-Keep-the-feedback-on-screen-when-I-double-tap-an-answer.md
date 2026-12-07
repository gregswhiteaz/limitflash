---
id: doc-50
title: 'TASK-6.10: Keep the feedback on screen when I double-tap an answer'
type: other
created_date: '2026-12-07T04:19:00Z'
updated_date: '2026-12-07T04:19:00Z'
---
# TASK-6.10: Keep the feedback on screen when I double-tap an answer

Status: Done · Completed: 2026-12-06 · Epic: TASK-6 — Learn from each answer · Milestone: m-1 · Requirements: REQ-021.6 (context only) · Branch: doit/TASK-6.10

## What was asked
A bug found by the TASK-3.3 judge. After a quick double-click on an answer, the second click landed on the new feedback block and continued at once, so the learner never read the feedback. Six ACs: the feedback stays for about 500 ms of extra taps on a Basic card, an Advanced card and a lesson practice card (including the 5th); a deliberate Continue after the window works exactly once; grading, record and lesson tick are written once; and a Feedback-level test plus one real-browser e2e check exist. Spec: doit/TASK-6.10/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Nothing looks different during the 500 ms guard (no dimming or fade); Continue is drawn and focused at once | yes | 500 ms is shorter than reading the grade, and a changing look would flash on every card | Add a dim or fade in Feedback.tsx / app.css |
| A-2 | Only pointer taps are guarded (`click` with `detail >= 1`). Enter/Space on Continue and the document key handler are never delayed | yes | The ACs describe taps. A held key is already ignored by the existing `event.repeat` check | Add a time check to the key handler |
| A-3 | The window starts when the feedback mounts (layout effect), not at the answer click | yes | Both happen in one React update, so the difference is far below 1 ms | Pass the answer time in as a prop |
| A-4 | Programmatic clicks with `detail === 0` (`element.click()`, keyboard activation) are not guarded | yes | Accessibility tools and keyboard users must never be blocked. It also leaves every locked unit test unchanged | Guard all clicks (would break locked tests) |
| Q-1 (auto-accepted) | Unlock `e2e/basic-drill-seed.spec.ts` (owner TASK-4.2) and add one line, `test.setTimeout(60_000);` | yes | 30 guarded Continue clicks add ~27 s; WebKit would pass the 30 s default. Precedent: `e2e/deployed.spec.ts:7` | Delete the line (the test then risks timing out) |

## Clarifications and decisions
- Q-1 above: asked, auto-accepted with the recommended answer (qa.md).
- D-1: window is exactly 500 ms (`TAP_GUARD_MS`), set by the AC.
- D-2: mechanism is a `data-tap-guard` attribute on the feedback `<section>`, set by a layout effect and removed by a timer, with CSS `pointer-events: none`. The click handler also ignores `detail >= 1` clicks while it is set. No React state is involved. This lets Playwright's hit-target check wait out the window, so locked e2e specs still click Continue once.
- D-3: unlock of basic-drill-seed.spec.ts, as Q-1.

## What was built
- `src/ui/Feedback.tsx`: exported `TAP_GUARD_MS = 500`, section ref, layout effect and timer (cleared on unmount), and a click handler that returns early for `detail > 0` while guarded. The fix is in the shared component, so Basic drill, lesson practice and Advanced drill are all covered.
- `src/ui/app.css`: `.feedback[data-tap-guard] { pointer-events: none; }`.
- `README.md`: one sentence in the Basic feedback paragraph.
- Tests: `src/ui/Feedback.tap-guard.test.tsx`, `src/ui/Feedback.double-tap.test.tsx`, `e2e/feedback-double-tap.spec.ts`; one added line in `e2e/basic-drill-seed.spec.ts`.
- Changed lines: 470 (budget 400; warn only). No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 04, 05, 06 | AC#1, 4, 6 | Feedback-level fake-timer tests (499/500 ms boundary, keyboard, unmount, fresh window per card) | Pass | `Feedback.tap-guard.test.tsx` |
| SPEC-02, 03, 07, 08 | AC#1, 2, 3, 5 | Screen-level tests: Basic, Advanced, lesson practice incl. 5th card; grading, record and tick written once | Pass | `Feedback.double-tap.test.tsx` |
| SPEC-09 | AC#1, 6 | Real-browser double-click in Chromium and WebKit; fails against the unfixed Feedback.tsx | Pass | `e2e/feedback-double-tap.spec.ts`, build-log.md |
| SPEC-10 | AC#4, 5 | `npm test` (96 files, 373 tests, coverage held), lint, typecheck, full Playwright (198 passed) | Pass | gates/build-1.json, gates/fix-2.json |
| SPEC-11 | AC#4 | README read | Pass | README.md:~78 |
- Judge round 1: PASS on all six ACs, no blocking findings. One LOW (J-1-01): basic-drill-seed now takes 26.9 s (Chromium) / 28.3 s (WebKit), up from 2.4 / 4.0 s; full suite wall time +5.2 s.

## Review
No blocking findings. Security review skipped (UI timing guard, no storage, network or parsing).

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/ui/Feedback.double-tap.test.tsx:120`: SPEC-03 recorded deviation. The second Advanced deal is checked by hole cards, action line and legal answers rather than a separate seat/situation field. Accepted on substance.
- LOW J-1-01: e2e timing increase, described above.

## How to try it
`npm run build && npm run preview -- --port 4173`, open `http://localhost:4173/limitflash/`, start a Basic drill and double-click an answer. The feedback stays; Continue after about a second deals one card. Tests: `npm test`; `npx playwright test e2e/feedback-double-tap.spec.ts`.

## Run metrics
Questions 1 (auto-accepted) · assumptions logged 4 (A-1..A-4) · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 470.

## Known limitations and follow-ups
- [trainer] The reverse double-tap is not fixed. A double-click on Continue continues on the first click, then the next card's answer buttons appear where Continue was, and the second click answers the next card by accident. Layout check: in the Basic drill, `BasicCardView` swaps the answer group for `Feedback` in the same place (`src/ui/BasicDrill.tsx:66-85`), so the next card's answers return to Continue's spot and it applies. In the Advanced drill the answers stay above the feedback, but the table diagram is hidden once answered and returns on the next card (`src/ui/AdvancedDrill.tsx:44-58`), pushing the answers down toward where Continue was, so it may apply there too; the task must confirm in a browser. Tracked as TASK-6.11.
- [infra] J-1-01 e2e slowdown (basic-drill-seed ~27 s each in Chromium and WebKit): no real failure, 60 s limit holds. Not tracked.

### Not tracked (infra, below the value bar)
- basic-drill-seed.spec.ts is now the e2e critical path (~27 s). It has not failed.

## Lessons for the factory (proposals — not applied)
- The spec predicted the 30 s timeout risk for a locked e2e test, but only after the guard design was chosen. Proposal: when a spec adds a delay to a shared UI path, list locked e2e specs that click through it at the design stage. (Minor; it was caught and handled this run.)
