---
id: doc-62
title: 'TASK-7.4: See a summary of my deck when it ends'
type: other
created_date: '2026-12-07T09:29:00Z'
updated_date: '2026-12-07T09:29:00Z'
---
# TASK-7.4: See a summary of my deck when it ends

Status: Done · Completed: 2026-12-07 · Epic: TASK-7 — Review the deck · Milestone: m-1 · Requirements: REQ-027.1, REQ-027.2, REQ-027.4, REQ-057.2, REQ-057.3 · Branch: doit/TASK-7.4

## What was asked
When a 20-card deck ends, show a summary under the "Deck complete" heading. It has accuracy with its Acceptable count, the Correct, Acceptable, Wrong and Major counts, and the median answer time. It also lists every Wrong card and offers "Another deck" (same mode) and "Home". Continuing the last card also stores the deck record as `finished` with an end time. Spec: doit/TASK-7.4/spec.md (8 ACs, 8 DoD items, 17 SPEC items).

## Assumptions made without asking — please review
| ID | Assumption | Reversible? | To reverse |
|---|---|---|---|
| A-1 | Summary records = the deck's earlier session answers (by deck id), then every answer this mount accepted, including ones whose write failed. No async store read at the end. | yes | Read `store.readAnswers()` at the end |
| A-2 | Earlier records are told apart from this mount's own by object identity (no new record field). Under 7.4 the earlier part is always empty. It is a hook for 7.6. | yes | Add a sequence number (format change) |
| A-3 | `endedAt` is `Date.now()` on the last Continue. The finished record is put once on the deck's write chain, after the answer and slot writes. | yes | Use the last `answeredAt` |
| A-4 | A failed finished-record write is logged ("Deck progress could not be saved") and the summary still shows. | yes | Show an error on the summary |
| A-5 | "Home" is a link with a literal `href="#/"`, to avoid an import cycle with `routes.ts`. | yes | Import `HOME_HREF` |
| A-6 | The two actions ignore pointer clicks for 500 ms after the summary mounts, so a double tap on the last Continue can't hit "Another deck". Keyboard always works. | yes | Remove the guard |
| A-7 | No programmatic focus move after "Another deck". | yes | Focus the new deck's h1 |
| A-8 | The summary may scroll. The figures and actions fit the first 667 px at 375 px wide (checked by the layout sweep). The Wrong list can be long. | yes | Collapse the Wrong list |
| A-9 | The median counts every record's `answerMs`, time-outs included. | yes | Leave time-outs out |

## Clarifications and decisions
All three questions were auto-accepted (autopilot, Recommended).
- Q-1: Layout and text. Keep the "Deck complete" h1 and "20 / 20". The figures list reads Accuracy "85.0% (2 Acceptable)", Correct, Acceptable, Wrong, Major and Median answer time "1.8 s". The actions come next, then a "Wrong cards" list only when there are Wrong answers. Advanced rows read "KQo · LJ (Middle) unopened" with "Your answer: Call · Chart: Raise". Basic rows read "AA" with "Your pick: Playable · Hand's tier: Premium".
- Q-2: The unfinished-deck slot stays at 20/20 when a deck finishes. Only the deck record changes. A note was added on TASK-7.6: resume only when the record is in-progress and position < total.
- Q-3: AC#3 said the chart answer was Fold. The bundled chart says LJ unopened KQo is Raise, so AC#3 was reworded to Raise on the task.
- D-3: "Another deck" remounts the drill's deck with the next seed.
- D-4: Consecutive decks of one drill screen share one write chain, so the old deck's last writes land before the new deck's first.
- Locked-test edits (no assertion removed): `e2e/deck-end.spec.ts` line 73 re-pinned from `toHaveCount(0)` to `toHaveText(['Another deck'])`, and 2 states appended to `e2e/layout-sweep.spec.ts`.

## What was built
- `src/core/deck/deck-summary.ts` (new): pure `summarizeDeck`, `medianOf`, `formatSeconds` and `wrongRow`. It formats 0 answers as "—" so TASK-7.7 can reuse it.
- `src/ui/deck-run.ts`: `useDeckRun` returns `answers`, writes the finished record (`status: 'finished'`, `endedAt`) once on the last Continue, and takes an optional shared `chain`.
- `src/ui/deck-view.tsx`: new `DeckSummary` (figures, actions, Wrong list). The actions are guarded by a ref flag for 500 ms.
- `src/ui/BasicDrill.tsx`, `src/ui/AdvancedDrill.tsx`: `BasicDecks` and `AdvancedDecks` wrappers with a key counter and shared chain ref. The deck shows `DeckSummary` when it ends.
- `src/ui/app.css`: summary, action (44 px targets) and Wrong list styles. `README.md`: summary and finished-record descriptions.
- No new dependency, schema change or persisted-format change.

## How it was verified
| SPEC item | Covers | Verification | Result |
|---|---|---|---|
| SPEC-01..08 | AC#1–AC#8 | `src/ui/deck-summary.acceptance.test.tsx` (locked, 46 asserts) | pass |
| SPEC-09 | e2e journey | `e2e/deck-summary.spec.ts` (locked, 21 asserts, 375×667) | pass |
| SPEC-10, 11 | core rules, edge cases | `deck-summary.test.ts` (40 asserts) and `deck-drill.test.tsx` | pass |
| SPEC-12..15 | re-pins kept, suites, lint/typecheck/Prettier, coverage | gates (`npm test`, e2e) | pass |
| SPEC-16 | layout sweep | 2 new states in `e2e/layout-sweep.spec.ts` | pass |
| SPEC-17 | README | doc check | pass |

- Gates: 4 runs (build, fix-2, fix-3, fix-4), all PASS. Final changed lines 1475 over 13 files, against a budget of 1150 lines. The doc has no explanation for the overrun.
- Judge round 1: PASS, 17/17 SPEC items, all 8 ACs and 8 DoD items proven, no findings.

## Review
- Round 1 MAJOR: `DeckSummary` set a `data-tap-guard` DOM attribute that a real 500 ms timer removed. That could flake TASK-7.3's locked innerHTML-equality test (`deck-progress.acceptance.test.tsx:319-328`) under load. Fixed in r1: a `useRef` flag now replaces the attribute, and the CSS rule is gone. Round 2 confirmed the fix.
- Security review: no findings in either round.

### Non-blocking review notes
- Round 1 MINOR, fixed: the `ended` const in `next()` shadowed the `ended` state.
- Round 1 MINOR, fixed (comment added): `answers` dedupes by object identity, which relies on `recordAnswer` storing the same object.
- Round 2 NIT, not fixed: the local `isGuardedTap` in `deck-view.tsx` shares a name with the `tap-guard.ts` export but has different semantics. A rename to `isEarlyTap` is optional.

## How to try it
`npm test`, then the e2e run for `e2e/deck-summary.spec.ts` and `e2e/layout-sweep.spec.ts`. In the app, finish a Basic or Advanced deck.

## Run metrics
Questions 3 (auto-accepted) · assumptions 9 · review rounds 2 · judge rounds 1 · gate runs 4 · escalations 0 · sendbacks 0 · changed lines 1475 (13 files).

## Known limitations and follow-ups
- SC-1 (320×667 scroll of the tallest Advanced card): concerns drill cards, not the summary. REQ-047.3 sets the fit at 375×667, so it needs nothing.
- SC-2: Back to Home then a new drill right after a deck end mounts a new chain, so the old deck's last slot write could land late. This is already noted on TASK-7.6 (resume only when the record is in-progress and position < total).
- Owned elsewhere: the unlock notice (7.8), the rank change (9.10), retry cards (7.5), end early (7.7), resume (7.6), discard (7.9).
- No new follow-ups.

## Lessons for the factory (proposals — not applied)
- The spec's AC#3 contradicted the bundled chart (Fold vs Raise). Proposal: the spec step should check chart-dependent ACs against `full-ring.expected.tsv` before approval, so this is not found mid-run.
- A new DOM attribute in a shared component can break another task's locked innerHTML test. Proposal: the spec step should grep locked tests for innerHTML snapshots when a story touches an already-shipped screen.
