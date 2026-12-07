---
id: doc-87
title: 'TASK-7.13: Get decks of the size I chose in Settings'
type: other
created_date: '2026-12-07T20:19:00Z'
updated_date: '2026-12-07T20:19:00Z'
---
# TASK-7.13: Get decks of the size I chose in Settings

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-023.1, REQ-023.2, REQ-025.1, REQ-057.1 (REQ-033 "from the next deck") · Branch: doit/TASK-7.13

## What was asked
A new deck takes its size from Settings (10, 20, 30 or 50; 20 by default) instead of the fixed 20. The size is read when the deck starts and kept for that deck, so a change applies from the next deck. The due cap follows the size (10 gives 6, 20 gives 12, 30 gives 18, 50 gives 30). Spec: doit/TASK-7.13/spec.md.

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The `deckSize` prop on `BasicDrill`, `AdvancedDrill` and `useDeckRun` stays a test hook and wins over Settings. Routes never pass it. | yes | 9 existing tests pass `deckSize={10}` with no settings provider. Keeping the hook leaves them unchanged. | Remove the prop and seed Settings in those tests. |
| A-2 | The size is read once, in the `useState` initializer of `useDeckRun`. A later Settings change never alters a mounted deck. | yes | "Another deck" remounts with a new `key`, so each deck re-reads Settings. | Read Settings in a ref at screen mount (then "Another deck" would ignore a change). |
| A-3 | One additive layout-sweep state, "Basic drill, deck size 10 from Settings", covers the changed progress line. | yes | The progress line is the only changed screen state. No new e2e file is allowed (Lean CI). | Drop the state and argue the screen is unchanged. |

## Clarifications and decisions
No questions asked (qa.md: no ask items).
- D-1: fallback order is `options.deckSize ?? useSettings().deckSize`.
- D-2: no re-pinned tests. A prototype run of the full unit suite passed with no edits.

## What was built
- `src/ui/deck-run.ts`: `useDeckRun` calls `useSettings()` and uses its `deckSize` as the default for a new deck. The `DEFAULT_SETTINGS` import is gone. The deck record's `size` and the deck builder already took a size, so nothing else changed. A resumed deck keeps its stored size and cards.
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx`: doc comments only.
- `src/ui/deck-size.acceptance.test.tsx`: new, SPEC-01 to SPEC-04.
- `src/ui/deck-drill.test.tsx`: two appended unit tests, SPEC-05 and SPEC-06.
- `e2e/layout-sweep.spec.ts`: one additive `SWEEP_STATES` entry.
- `README.md`: Basic and Advanced paragraphs use the Settings size. The Settings paragraph says a deck in progress or resumed keeps its size.

No change to the deck record, resume validation, settings format, DB schema or `dueShare`. No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | Acceptance: size 10 gives `0 / 10`, record size 10, 10 cards dealt, "Deck complete" | PASS | deck-size.acceptance.test.tsx |
| SPEC-02 | AC#2 | Acceptance: size 50 with 40 due gives the 30 oldest due first, then 20 new | PASS | same file |
| SPEC-03 | AC#3 | Acceptance: change to 30 mid-deck, the resumed deck stays `3 / 20`, "Another deck" gives `0 / 30` | PASS | same file |
| SPEC-04 | AC#4 | Acceptance: size 30 Advanced deck, `0 / 30`, a Wrong first answer gives `1 / 31`, ends at `31 / 31` | PASS | same file |
| SPEC-05, 06 | AC#3, AC#1 | Unit: size fixed for a mounted deck; hook wins over Settings | PASS | deck-drill.test.tsx |
| SPEC-07 | DoD#4-6, 8 | Layout sweep state | PASS | axe 0 violations |
| SPEC-08 | DoD#1-3 | `npm test`, lint, typecheck | PASS | gates/fix-2.json |
| SPEC-09 | DoD#7 | README grep | PASS | gates |

- Gates: build-1 and fix-2 both PASS. Coverage is 99.72% lines overall. Changed lines 400 against a budget of 420, 7 files against 7.
- End-to-end by the Judge in Chromium and WebKit: 8/8 scenarios (Settings 10 and 30 decks, a mid-deck change keeps the size, "Another deck" uses the new size). axe found 0 violations.
- Holdout: due caps 6/12/18/30 hold, and invalid settings fall back to 20.
- Judge round 1: PASS, 9/9, 0 blocking findings, no unproven AC or DoD.

## Review
No blocking findings. Code review round 1 found one NIT. Security review was skipped.

### Non-blocking review notes (deliberately not fixed)
- NIT, README.md:69: the edited lines are longer than the surrounding wrap width. Prettier passes. Cosmetic only.

## How to try it
- `npm run dev`, then Settings, "10 cards", Back to Home, Basic drill. The line reads "0 / 10".
- `npm test && npm run lint && npm run typecheck`
- `npm run build && npx playwright test e2e/layout-sweep.spec.ts -g "deck size 10 from Settings"`

## Run metrics
Questions 0 · assumptions logged 3 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · changed lines 400.

## Known limitations and follow-ups
- The answer-timer snapshot stays with TASK-7.16 (out of scope).
- No follow-ups.

## Lessons for the factory (proposals — not applied)
None. The run had no send-backs or failures.
