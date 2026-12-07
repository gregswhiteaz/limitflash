---
id: doc-68
title: 'TASK-7.9: Choose to discard an unfinished deck when starting a new one'
type: other
created_date: '2026-12-07T12:25:00Z'
updated_date: '2026-12-07T12:25:00Z'
---
# TASK-7.9: Choose to discard an unfinished deck when starting a new one

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-2 · Requirements: REQ-028.3, REQ-057.2 · Branch: doit/TASK-7.9

## What was asked
Opening Basic drill or Advanced drill while the session holds an unfinished (resumable) deck now asks "Discard the unfinished deck?" before dealing anything. Yes stores the old deck record as `discarded` and starts the new deck at "0 / 20". No changes nothing and returns to Home, which still offers "Resume deck". Spec: doit/TASK-7.9/spec.md.

This supersedes TASK-7.6 Q-3, where a new deck silently replaced a resumable one.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Yes sets `status: 'discarded'` and `endedAt: Date.now()`; other fields are unchanged | yes | REQ-057.2 names only the status. The deck does end then, and TASK-9.5 plots finished decks only | Keep `endedAt: null` |
| A-2 | Opening `#/basic` or `#/advanced` directly (deep link, reload) asks the same question. No goes to Home | yes | One rule for every way in | Go back in history |
| A-3 | For 500 ms after the question mounts, its two buttons ignore pointer taps (keyboard always works) | yes | A double-tap on Home's drill link must not land on "Yes, discard it" | No guard |
| A-4 | After Yes, card 1's answers are guarded for 500 ms | yes | A double-tap on Yes must not answer card 1 | No guard |
| A-5 | If the discard write fails, the error is logged once and the new deck still starts. The old record stays `in-progress`, but the new deck's slot write replaces the slot so it is not offered again | yes | Same as every other deck write (TASK-7.4 A-4) | Block the new deck |
| A-6 | Only a resumable deck (≥ 1 answer, ≥ 1 card left) asks. A 0-answer deck is replaced silently and its record stays `in-progress` | yes | Matches TASK-7.6 Q-2: Home offers no Resume for it and no answer is lost | Ask for any in-progress record |
| A-7 | The gate reads `unfinished` once, when the drill screen mounts. "Another deck" never asks, and a running deck never triggers it | yes | The question is about opening a drill | Re-check each render (wrong) |

## Clarifications and decisions
- Q-1 (auto-accepted, recommended): an in-page question screen on the drill's own route, not a modal (the locked TASK-3.9 helper fails on any dialog). It has Back to Home, a focused h1 "Discard the unfinished deck?", a line in Home's resume words ("Basic · 16 cards left"), and buttons "No, keep it" then "Yes, discard it".
- Decision: three locked tests are re-pinned by one added "Yes, discard it" step each, with no assertion dropped. They are TASK-3.9 (`e2e/drills-without-lessons.spec.ts`), TASK-7.15 (`deck-drill.acceptance.test.tsx`) and TASK-7.5 (`deck-retry.acceptance.test.tsx`). The layout sweep change is additive (one appended state).

## What was built
- `src/ui/DiscardDeck.tsx` (new): `DiscardGate` reads `unfinished` once at mount, deals nothing while the question is pending, and queues the discard on the screen's shared write chain before the new deck's writes. `DiscardQuestion` is the view.
- `src/ui/deck-run.ts`: `discardDeck(store, record, chain)`, with errors logged by `logDeckError`.
- `src/core/deck/resume.ts`: `unfinishedDeckText(deck)` gives the "<Mode> · <n> cards left" words shared by Home and the question. Home's output is unchanged.
- `BasicDrill.tsx` and `AdvancedDrill.tsx`: the deck is wrapped in `DiscardGate`. A `guardFirst` prop guards card 1 after Yes.
- `app.css`: `.discard-actions[data-tap-guard]` pointer-events guard. `README.md`: the unfinished-deck paragraph describes the question.
- Tests: `deck-discard.acceptance.test.tsx` (SPEC-01..06), `deck-discard.test.tsx` (SPEC-07), `resume.test.ts` (SPEC-08), and the layout sweep entry (SPEC-10).
- No new dependency. 54 files changed against the base, most of them `doit/` artifacts.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01..06 | Gate, Yes, No, record status, no-question cases, Resume | Locked acceptance tests (68 asserts) plus e2e | PASS | judge/verdict-1.json |
| SPEC-07, 08 | Gate edge cases, shared words | Unit tests | PASS | gates/fix-2.json |
| SPEC-09 | Re-pins keep every assertion | Existing locked suites with one added step | PASS | gates/fix-2.json |
| SPEC-10 | Layout, axe, 44 px targets | Shared sweep, one added state | PASS | gates/fix-2.json |
| SPEC-11, 12 | Suites, lint, typecheck, Prettier, coverage; README | `npm test` and gates | PASS | gates/fix-2.json |

Judge round 1: PASS, 12/12 SPEC items, all 5 ACs and 8 DoD items proven, end to end in Chromium and WebKit. No item failed.

## Review
Code review: no findings. Security review: no blockers or majors.

### Non-blocking review notes (deliberately not fixed)
- NIT (security): `discardDeck` rewrites the record snapshot taken when the screen opened. If a second tab advanced the same deck meanwhile, that tab's progress on the record is overwritten (last writer wins, accepted in the spec). Answers are stored separately and never deleted, and the user chose to discard the deck.

## How to try it
`npm test`, then the e2e suite. By hand: answer a few Basic cards, return Home, open Advanced drill and the question appears.

## Run metrics
Questions 1 (auto-accepted) · assumptions 7 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · changed lines 944 (gate count).

## Known limitations and follow-ups
- Orphan `in-progress` records are left as they are: an A-5 write failure, or a 0-answer deck replaced silently (A-6). Harmless, since Home does not offer them and the answers still count.
- [trainer] Focus drills must reuse `DiscardGate` when they start a deck. TASK-7.12 owns that. Its description mentions a "discard prompt" but no AC pins it, so one AC was added there.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs, escalations or failed items.
