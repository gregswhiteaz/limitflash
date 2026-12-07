---
id: doc-57
title: 'TASK-7.2: Build a deck with due cards first, then new cards'
type: other
created_date: '2026-12-07T07:14:00Z'
updated_date: '2026-12-07T07:14:00Z'
---
# TASK-7.2: Build a deck with due cards first, then new cards

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-025.1–025.6 (DoD REQ-046.1, 046.4, 047.2, 048.2, 048.4, 049.1) · Branch: doit/TASK-7.2

## What was asked
A pure, seeded deck builder. Given stored schedules, deck size, the clock, a seed and (Advanced) the unlocked levels, it returns an ordered list of concrete cards. Due cards of the deck's mode come first, oldest first, capped at 60% of the deck rounded down. New cards follow, drawn uniformly. If new cards run out, the cards due soonest fill the rest. The same seed and stored state always give the same deck. Spec: doit/TASK-7.2/spec.md.

## Assumptions made without asking — please review
All are reversible. Q-1 and Q-2 were auto-accepted at their recommended answers (Clarifications section).

| ID | Assumption | Why | To reverse |
|---|---|---|---|
| A-1 | Due-time ties break by card key, ascending, in both the due phase and the fill | Reuses `dueCards`' total order, so the deck does not depend on Map insertion order | Map order or random tie-break |
| A-2 | The soonest-due fill takes any scheduled card not already in the deck, ordered by `dueAt` then key. That includes due cards beyond the 60% share | A card already due is due sooner than one due tomorrow | Fill only from not-yet-due cards |
| A-3 | Deck order is due, then new (draw order), then fill. No shuffle | AC#1 and AC#4 fix this order | Shuffle |
| A-4 | Keys with an unknown format, unknown hand class or a non-drillable spot are ignored (not due, not answered, not fill) | An old chart or corrupt store must not crash or take a due slot | Throw, or treat as answered |
| A-5 | `now` and schedule values are not validated. `seed` is validated by `createRandom`. `size` is typed only | Same trust as `dueCards`. Stored values are validated at load in TASK-7.15 | Add runtime RangeErrors |
| A-6 | Advanced with `unlocked = []` returns `[]` without error | No spot is open. The app always has level 1 unlocked | RangeError |
| A-7 | If new and fill pools are both exhausted the deck is shorter than `size`, with no repeats | REQ-025.3 forbids repeats. Unreachable under Q-2 (a) | Repeat or throw |
| A-8 | AC#6 uses decks of 20. AC#5–8 use deck `i` with seed `72_000 + i` | AC#6 gives no size. Consecutive seeds are independent streams | One master stream |
| A-9 | No README change | Nothing a user runs or sees changes | Mention deck building in the `src/core` paragraph |

## Clarifications and decisions
- Q-1 (API shape), auto-accepted: `buildBasicDeck({size, schedules, now, seed})` and `buildAdvancedDeck({size, schedules, unlocked, now, seed})`. Cards are the existing `BasicCard` / `DealtAdvancedCard` plus `key` and `origin` (`due` | `new` | `soonest`). Also `dueShare(size)` and `parseCardKey(key)`.
- Q-2 (what "never answered" means), auto-accepted: a card with no schedule under its key. Answer history is not read. Today's non-deck drills write no schedules, so cards answered there still count as new. This keeps decks full.
- D-3: all card keys are picked first. Suits and prior actions are dealt afterwards from the same seeded stream, in deck order.

## What was built
- `src/core/deck/deck.ts` (new): `dueShare`, `buildBasicDeck`, `buildAdvancedDeck`, and the types `DeckCardOrigin`, `BasicDeckCard`, `AdvancedDeckCard`. A generic `planDeck` handles the key phase: due share, then uniform new draws, then soonest-due fill. The fill reuses `dueCards(schedules, +Infinity)` for its order. Basic draws over never-answered hand classes. Advanced draws a uniform unlocked drillable spot, then a uniform never-answered class in it.
- `src/core/schedule/schedule.ts` (modified): `ParsedCardKey` and `parseCardKey`. It is the inverse of `cardKey` and returns `null` for keys that fail validation against `HAND_CLASSES` and `DRILLABLE_SPOTS`.
- Tests: `src/core/deck/deck.test.ts` (acceptance, AC#1–8), `deck-rules.test.ts`, `src/core/schedule/parse-card-key.test.ts`.
- No new dependency, no stored-format change.

Not wired into the UI yet. These are planned work, not follow-ups:
- TASK-7.3: dealing the deck in the drills.
- TASK-7.15: loading schedules from storage.
- TASK-7.12: Focus decks.
- TASK-7.5: retry cards.
- TASK-7.11: edge mix and re-raise hands.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01..08 | AC#1–8 | `deck.test.ts` (locked) | PASS |
| SPEC-09..13 | Rules | `deck-rules.test.ts` | PASS |
| SPEC-14 | `parseCardKey` | `parse-card-key.test.ts` | PASS |
| SPEC-15..16 | DoD | Lint, typecheck, coverage, tooling | PASS |

- Judge round 1: PASS on 16/16 items, with no findings. `npm run lint && typecheck && npm test && test:tooling` gave 426 tests in 113 files, plus 32 tooling tests. `deck.ts` has 100% line and branch coverage.
- End to end (pure module, so no UI): the judge compared the builders with an independent oracle over 550 random stored states. All matched, decks were full and repeat-free, and keys equal `cardKey(hand, spot)`.
- Mutation check: five mutants were each caught. They were due share of size/2, no level filter, spots from all drillable spots, Basic pool ignoring schedules, and fill in insertion order.
- Gates: build-1 and fix-2 both PASS. The test-integrity check passed.

## Review
Code review round 1: 0 findings. Security review was skipped (pure module, no I/O). No blocking findings.

### Non-blocking review notes
None.

## How to try it
`npm test -- src/core/deck src/core/schedule` runs the deck and key-parsing tests. The full check is `npm run lint && npm run typecheck && npm test && npm run test:tooling`.

## Run metrics
Questions 2 (both auto-accepted) · assumptions logged 9 · review rounds 1 · judge rounds 1 · gate runs 2 · escalations 0 · sendbacks 0 · changed lines 517 (5 files under `src`).

## Known limitations and follow-ups
- Nothing calls the builder yet (see the planned work above). Until TASK-7.3 and TASK-7.15 land, no schedules are written by the drills.
- No follow-ups beyond the planned tasks.

## Lessons for the factory
None. The run had no failures or send-backs.
