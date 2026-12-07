---
id: doc-66
title: 'TASK-7.7: End a deck early and see the summary so far'
type: other
created_date: '2026-12-07T11:34:00Z'
updated_date: '2026-12-07T11:34:00Z'
---
# TASK-7.7: End a deck early and see the summary so far

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-023.3, REQ-057.2 · Branch: doit/TASK-7.7

## What was asked
A learner can end a deck at any point, with no confirmation, and see the TASK-7.4 summary over the answered cards only. The deck record becomes `finished` with an end time. Unanswered and pending retry cards are dropped, and their boxes do not change. Spec: doit/TASK-7.7/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | With 0 answers the Accuracy reads "— (0 Acceptable)", median time "—", all counts 0. This is the unchanged summary. | yes | Special-case a bare "—" |
| A-2 | The unfinished-deck slot is not written or cleared. Only the record changes to `finished`, so a relaunch offers no Resume. | yes | Clear the slot (extra write) |
| A-3 | If End deck is pressed while an answer write is in flight, the deck ends once that write settles. That answer counts and its feedback is never shown. | yes | Ignore End deck while saving |
| A-4 | `endedAt` is `Date.now()` at the press, or at the settle in A-3. | yes | Use the last `answeredAt` |
| A-5 | Without a StorageGate, End deck shows the summary and writes nothing. | yes | n/a |

## Clarifications and decisions
All three questions were auto-accepted at the recommended answer (qa.md).
- Q-1: an "End deck" button, top-right on the Back to Home row. It is at least 44 × 44 and adds no height.
- Q-2: the summary heading stays "Deck complete".
- Q-3: the count line reads answered / (base size + answered retries). Dropped pending retries do not count, for example "6 / 20".
- D-4: End deck calls `noteDeck(null)`, so Home shows no Resume deck in the session.
- D-5: the finished-record write is appended once to the shared write chain, after the deck's own writes.
- D-6: no new e2e journey. The jsdom acceptance tests and the layout sweep cover it.

## What was built
- `src/ui/deck-run.ts`: `useDeckRun` gains `end()`. A shared `finish()` is also used by `next()`. It counts pending retries as dropped. It defers the end while an answer is saving. It calls `noteDeck(null)`, writes the finished record once, and `next()` is ignored after an end.
- `src/ui/deck-view.tsx`: new `EndDeck({ onEnd })`, a `button.end-deck` that reads "End deck".
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx`: render `EndDeck` after `DeckProgress`. The h1's next sibling is still the progress line.
- `src/ui/app.css`: `#app-root { position: relative }` and `.end-deck` pinned top-right.
- `README.md`: an End deck paragraph.
- Tests: new `src/ui/deck-end-early.acceptance.test.tsx`, unit cases in `deck-drill.test.tsx`, and two additive states in `e2e/layout-sweep.spec.ts`.
- Locked tests re-pinned by value only ("End deck" added to the button lists, count 5 to 6, no assertion dropped):
  - `e2e/continue-double-tap.spec.ts` [TASK-6.11]
  - `e2e/feedback-double-tap.spec.ts` [TASK-6.10]
  - `e2e/pages-base-path.spec.ts` [TASK-2.2, 4.1, 6.1]
  - `src/ui/BasicDrill.test.tsx` [TASK-4.1, 6.1]
- No new dependency, schema change or store method.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01..06 | AC#1-#4, resume, summary | Acceptance test file (61 asserts) | Pass |
| SPEC-07 | end() unit cases, write order, A-3 | `deck-drill.test.tsx` | Pass |
| SPEC-08 | Locked re-pins | Value-only edits, other locked tests unedited | Pass |
| SPEC-09 | Layout, 44 px targets, no scroll | Layout sweep in Chromium and WebKit | Pass |
| SPEC-10, 11 | axe, README | Gates and judge | Pass |

- Gates: build-1 and fix-2 both PASS (tests, lint, typecheck, spec unchanged, test integrity). Coverage overall is 99.07%.
- The scope budget was 772 changed lines against 750, which is a warning only.
- Judge round 1: PASS, 11/11, no findings. Tests and end-to-end passed, and all ACs and DoD items were proven.

## Review
No blocking findings.

### Non-blocking review notes (deliberately not fixed)
- MINOR: the success and failure handlers in `answer()` (`src/ui/deck-run.ts` ~184 and ~199) repeat `setOwn(...); endAfter(...)`. A small local helper would remove it. It is below the bar and not tracked.
- NIT: `next()` gained `if (ended) return;`. This is required by R4 and changes nothing in the old flow.
- Security review: no findings.

## How to try it
`npm test`, then start a Basic or Advanced deck, answer a few cards and pick "End deck" (top-right).

## Run metrics
Questions 3 (auto-accepted) · assumptions 5 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 772 (budget 750).

## Known limitations and follow-ups
- Out of scope, owned elsewhere: discarding a deck (TASK-7.9), deck size from Settings (TASK-7.13).
- End deck is not offered in lesson practice or in the test-hook stream drills, because they are not decks.
- No new follow-ups.
- Not tracked: the duplicated handler lines in `answer()` (MINOR).

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs and no failed items.
