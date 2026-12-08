---
id: doc-97
title: 'TASK-7.12: Play Focus drills as decks'
type: other
created_date: '2026-12-08T03:06:00Z'
updated_date: '2026-12-08T03:06:00Z'
---
# TASK-7.12: Play Focus drills as decks

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-2 · Requirements: REQ-010, REQ-025, REQ-027, REQ-057 · Branch: doit/TASK-7.12

## What was asked
Start on the Focus chooser used to open the endless stream from TASK-10.1. It now starts a real deck. The deck has the Settings size, progress, retries, End deck, summary, resume and the discard prompt. Due cards and new cards must pass the Focus filter. The deck record has mode `focus` and the filter. "Another deck" keeps the filter. A tampered stored filter (for example seat group `'__proto__'`) reads as "no seat-group filter" and does not crash. Spec: doit/TASK-7.12/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | `focusFilterFrom` also validates `level`. A filter that is not a plain object reads as Any/Any. Nothing is logged and the record stays valid. | yes | AC#6 asks for "no seat-group filter", not a rejected deck. | Reject the record or log once. |
| A-2 | Focus decks show level-unlocked notices and rank-change lines like Advanced decks. This replaces TASK-10.1 A-2. | yes | The Advanced deck screen is reused unchanged. | Hide notices until TASK-9.11. |
| A-3 | A resumed Focus slot is validated like an Advanced slot. Its cards are not re-checked against the filter. | yes | The app wrote the slot from cards that passed. | Reject slot cards that fail the filter. |
| A-4 | If a new Focus deck would have no dealable spot, it uses Any + Any (`focusDeckFilter`). Only a tampered record can cause this. | yes | Avoids an empty deck. | Show the chooser again. |
| A-5 | Each Focus deck is seeded by `nextAppSeed`, as Advanced decks are. TASK-10.1's `clockSeed` call is gone. | yes | Same deck machinery. | Keep `clockSeed`. |

## Clarifications and decisions
No questions went to the user. Q-1..Q-8 were auto-accepted with the recommended answer:
- Q-1 and Q-2: only Focus records carry `filter`, with no IndexedDB schema change. Focus decks share the `deck-<startedAt>-<seed>` ids. Old Focus answers keep their `focus-…` ids.
- Q-3: resume and discard text read "Focus · N cards left".
- Q-4 and Q-5: the summary is unchanged, and the filter is not shown on the drill screen or the summary.
- Q-6: the discard prompt comes after Start, before any card is dealt.
- Q-7: Progress counts Focus decks.
- Q-8: one line of the locked TASK-10.1 test is re-pinned (old `focus-` deck id becomes `deck-` id, plus a check of the deck record).
- D-1 to D-3: the Advanced deck screen and `buildAdvancedDeck` take an optional filter, so Advanced behaviour is unchanged without one.

Mastery and rank for Focus answers belong to TASK-9.11 and were not touched.

## What was built
- `src/core/deal/level-deal.ts`: exports `inSpotFilter`, used by `dealableSpots`.
- `src/core/deck/deck.ts`: `buildAdvancedDeck` takes an optional `filter`. New `buildFocusDeck(options, filter)`.
- `src/core/focus/focus-filter.ts`: `focusFilterFrom` (validates against fixed lists, reads own properties only) and `focusDeckFilter`.
- `src/core/deck/deck-record.ts`, `resume.ts`, `deck-history.ts`: `DeckMode` adds `'focus'`. Focus records carry `filter`. Readers accept Focus records and normalise the filter.
- `src/ui/AdvancedDrill.tsx`, `deck-run.ts`: optional `filter` makes the same screen a Focus deck (heading "Focus drill", mode `focus`).
- `src/ui/FocusDrill.tsx`: Start mounts `AdvancedDecks` behind the discard gate. `FocusRun` is deleted. `src/ui/ResumeDeck.tsx` reopens Focus decks.
- `e2e/support/seed-answers.ts`: `readStoredDecks`. README Focus and Resume paragraphs updated.
- `src/ui/app.css`: layout tightening (see Deviations).

### Deviations from the spec file list (both in app.css)
1. `h1:has(+ .deck-progress)` gets a 4 px margin.
2. F-1, below 560 px wide: progress-to-hole-cards gap 16 to 4 px, hole-cards-to-table gap 16 to 12 px. Branch CI run 47971166771 had failed the locked TASK-10.1 card limit at 626.4.

Both changes tighten every deck card (Basic, Advanced and Focus). The judge's J-1-01 (LOW) says the result is acceptable.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01, 02 | Due and new cards pass the filter; uniform spots over 1,000 decks | `focus-deck.acceptance.test.ts` | PASS | gates, judge r1 |
| SPEC-03 | Record has mode `focus` and the filter | `focus-deck.acceptance.test.tsx` | PASS | judge r1 |
| SPEC-04 | Another deck keeps the filter | same | PASS | judge r1 |
| SPEC-05 | Resume reads "Focus · 17 cards left" | same | PASS | judge r1 |
| SPEC-06 | Tampered filter reads as Any | `focus-deck.acceptance.test.ts` | PASS | judge r1 |
| SPEC-07 | Discard prompt after Start | `focus-deck.acceptance.test.tsx` | PASS | judge r1 |
| SPEC-08 | Filter, record and resume units | unit tests | PASS | gates |
| SPEC-09 | Focus summary and Another deck, with the sweep checks | `e2e/layout-sweep.spec.ts` | PASS | judge r1 |
| SPEC-10 | README | manual read | PASS | judge r1 |
| SPEC-11 | Lint, typecheck, tests | gates | PASS | CI run 47972730831 green |

- Judge round 1: all 11 items PASS in the real app, Chromium and WebKit. It also confirmed that Progress counts Focus decks and that Advanced output is unchanged without a filter (600 combinations).
- Fit at 375x667 (limit 625): Focus card worst case 595.4. Basic card 577.4 (main 610.9). Advanced card 595.4 (main up to 628.9). Screenshots are in doit/TASK-7.12/judge/.
- Gate runs: 4. The CI fit failure above was fixed by F-1.

## Review
- Round 1: code review found 2 NITs, and security review was clean. Round 2 was clean. No blocking findings.

### Non-blocking review notes (deliberately not fixed)
- NIT: `FOCUS_RECORD_KEYS` is duplicated.
- NIT: the CSS sweep carries some risk because the layout change touches every deck card.

## How to try it
`npm run dev`, then Home → Focus drill → Late + Level 1 → Start. Answer some cards, go Home and use Resume deck. End the deck, then Another deck. For the e2e check run `npm run e2e -- layout-sweep -g "Focus"`. Tests: `npm test`.

## Run metrics
Questions asked: 0 (8 auto-accepted) · assumptions logged: 5 · review rounds: 2 · judge rounds: 1 · gate runs: 4 · escalations: 0 · changed lines: about 915 against an 800 budget.

## Known limitations and follow-ups
- Mastery and rank for Focus answers: TASK-9.11 already owns this.
- Disabled locked levels and reason text on the chooser: TASK-10.6 already owns this.
- No new follow-ups.

## Lessons for the factory (proposals — not applied)
- CI's extra height varies by screen: about 15 px here versus about 31 px on Basic feedback. The F-1 fix brief aimed at a derived local number and CI still failed once. A fix brief should target CI headroom directly.
- The scope budget (800 lines) was exceeded at about 915, partly from the layout fix outside the file list. The spec could note the fit risk of adding a progress line to the card.
