---
id: doc-82
title: 'TASK-9.6: Use a deck, a lesson, the chart and Progress with no network'
type: other
created_date: '2026-12-07T18:13:00Z'
updated_date: '2026-12-07T18:13:00Z'
---
# TASK-9.6: Use a deck, a lesson, the chart and Progress with no network

Status: Done · Completed: 2026-12-07 · Branch: doit/TASK-9.6

## What was asked
One e2e journey proving the app works with no network: Basic deck, Advanced deck, lesson, Chart, Progress. Spec: doit/TASK-9.6/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Both decks are answered with the chart answer, so each is exactly 20 cards with no retries. | yes | Gives exact Progress figures. | Answer any button and loop to the summary. |
| A-2 | The two decks use different fixed clocks. | yes | The deck id comes from the clock, so one clock gives both decks the same id. | Use the real clock. |
| A-3 | Order: Basic, Advanced, lesson 1, Chart, Progress. | yes | Keeps the Advanced deck reproducible and the Progress figures exact. | Any order, with Progress after a finished deck. |
| A-4 | Lesson cards are answered with the shown hand's tier. | yes | Matches the Basic status check. | Answer Premium every time. |

## Clarifications and decisions
No questions were raised. The orchestrator dropped a planned comment edit in `playwright.config.ts`, so the Tooling workflow isn't triggered.

## What was built
Test only. No app change was needed, because every screen already worked offline.
- `e2e/offline-journey.spec.ts` (new, 181 lines) runs the journey with the network off.
- `README.md` gets one line about the journey.

## How it was verified
- Judge round 1: PASS, 7/7 spec items.
- Branch CI run 47886102654 passed in Chromium and WebKit. The journey takes about 3–4 s per browser.
- The judge ran its own journey (Chart, then a Basic deck with wrong answers and retries, then a reload, then Progress) and it passed. The mutant that blocks the service worker fails the test, as it should.

## Review
No blocking findings. 2 NITs, not fixed and not tracked.

## How to try it
`npx playwright test e2e/offline-journey.spec.ts`

## Run metrics
Questions 0 · assumptions 4 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines +183/−1.

## Known limitations and follow-ups
None.

## Lessons for the factory
None. The run was clean.
