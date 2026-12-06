---
id: doc-33
title: >-
  TASK-5.8: Drill an Advanced card in an unopened spot and see my hand, the
  table and my seat
type: other
created_date: '2026-12-06T21:59:00Z'
updated_date: '2026-12-06T21:59:00Z'
---
# TASK-5.8: Drill an Advanced card in an unopened spot and see my hand, the table and my seat

Status: Done · Completed: 2026-12-06 · Epic: TASK-5 — Drill Advanced: make the play · Milestone: m-1 · Requirements: REQ-003.2, REQ-010.1, REQ-016.1–016.3, REQ-017.1, REQ-017.9 (DoD: REQ-046.1, 046.4, 047.2, 047.3, 048.2, 048.4, 049.1) · Branch: doit/TASK-5.8 (build commit aff4eb0, branch CI run 47706635674 green)

## What was asked
The first Advanced-drill slice (tracer bullet). A learner opens "Advanced drill" from Home and gets one card in an unopened spot (level 1: UTG to BTN and SB). The card shows two code-drawn hole cards, a compact 9-seat table with the learner's seat highlighted, the dealer button on the BTN, the SB and BB blinds posted, and the label "<seat> (<group>)". Prior-action markers and text (TASK-5.9) and answer buttons (TASK-5.10) are out of scope. Spec: doit/TASK-5.8/spec.md.

**Flag for the user:** the deployed Home now lists "Advanced drill". It opens a card with no answer buttons and no next card until TASK-5.10. The story asked for this and it was accepted as scope.

## Assumptions made without asking — please review
Autopilot run (`/doit auto 500`): no user was asked. Q-1 and Q-2 below are auto-accepted recommended answers, not user decisions.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 (auto-accepted, USER-VISIBLE) | Table look and text: learner at bottom centre, other seats clockwise in acting order; outlined oval felt 184 px tall with 9 small seat boxes; round "D" dealer button on BTN; blind chips "½ BB" (SB) and "1 BB" (BB); felt centre shows "Your seat" above bold "<seat> (<group>)"; highlight = 3 px border + bold text (`aria-current="true"`), no colour | yes | Palette is TASK-2.15; REQ-046.2 wants non-colour cues; no TLH art copied | Edit `src/ui/TableDiagram.tsx` and the `.table-*` rules in `src/ui/app.css` |
| Q-2 (auto-accepted) | Add-only edits to locked tests of other stories, unlocked under TASK-2.1/2.7/2.9/3.1/4.1/6.1/1.1/2.2: layout sweep gets one state, smoke counts 2→3 and links gain "Advanced drill", BasicDrill/Learn expected Home lists gain Advanced drill | yes | The new Home entry changes those exact lists. No assertion removed or loosened | Revert the four test edits together with the route |
| A-1 | Route `{id:'advanced', label:'Advanced drill', path:'/advanced', order:3}` | yes | Fixed by `ACTIVITIES`; path follows `/<id>` convention | change path |
| A-2 | `AdvancedDrill` has one optional test prop `seed` (default `clockSeed()`); one stream per mount, one card dealt | yes | Same as `BasicDrill`; no next card until TASK-5.10 | inject a `Random` |
| A-3 | Test-only fixtures (`src/ui/advanced-fixtures.ts`): all AKo as Ah Kd; UTG..SB unopened, BB a one-limper card (MP limps) | yes | AC#5 names AKo; BB cannot be dealt unopened. A test classifies each fixture back to its situation | other hands per seat |
| A-4 | Hole-card markup same as Basic (`ul.hole-cards`, two `li` with `PlayingCard`, deal order) | yes | Reuses existing component and CSS | shared `HoleCards` component |
| A-5 | Test hooks: `li[data-seat]` in `ul[aria-label="Table"]`, `aria-current="true"` on learner only, `[data-part="dealer" / "blind" / "your-seat"]` | yes | Stable hooks; highlight CSS keys off `aria-current` | class names |
| A-6 | Diagram fixed 184 px tall, full width; seat/button/chip stay inside seat boxes, so layout is identical for all 9 learner seats | yes | Card is about 480 px at 375x667, leaving about 185 px for TASK-5.10 answers; one sweep state represents all seats | fixed seat positions |
| A-7 | CSS is layout only: borders, weights, `Canvas`/`CanvasText`; no brand colours | yes | Palette is TASK-2.15 | add TLH green later |
| A-8 | Layout sweep reaches the state via Home click "Advanced drill", normal clock; `check` runs `expectInView` on seats | yes | Same as Basic drill states | fix the clock |
| A-9 | AC#7 e2e renders fixtures as a server-rendered page with real `app.css` via new `screenFixtureHtml` in `e2e/support/home-fixture.ts` | yes | App cannot deal a BB limpers card; same technique as TASK-2.9 | URL hook injecting a fixture |

## Clarifications and decisions
- Q-1 and Q-2: see above (auto-accepted). Full text in doit/TASK-5.8/qa.md.
- D-3: `SeatAction {seat, kind}` with kinds fold, limp, complete, call, raise, re-raise is the display-side model. `toClassifierActions` maps it onto the TASK-5.1 classifier's `PriorAction`, which is untouched.
- D-4: `dealAdvancedCard` draws spot, then hand class, then the concrete deal, from one seeded stream in that fixed order (pinned by a replay test).
- Scope note: deploying the Advanced entry before answers exist was accepted by the orchestrator.

## What was built
- `src/core/prior-action/seat-action.ts` → `ActionKind`, `SeatAction`, `toClassifierActions`.
- `src/core/deal/advanced-card.ts` → `UNOPENED_SPOTS` (the 8 level-1 spots), `priorActionFor(spot)` (unopened only; other situations throw RangeError until TASK-5.2–5.5), `dealAdvancedCard(random, spots?)`.
- `src/ui/TableDiagram.tsx` → 9-seat diagram, learner highlight, dealer button, blind chips, "Your seat" label, and pure `seatSlot` geometry.
- `src/ui/AdvancedDrill.tsx` → `AdvancedCardView` and the routed `AdvancedDrill` screen.
- `src/ui/advanced-fixtures.ts` → test-only fixture cards for all 9 seats.
- `src/ui/routes.ts` registers the route; `src/ui/app.css` adds the `.table-*`, `.seat`, `.dealer-button`, `.blind-chip` rules.
- `e2e/advanced-card.spec.ts`, `e2e/support/home-fixture.ts` (`screenFixtureHtml`), `README.md` ("Advanced drill" paragraph).
- Re-pinned tests: `App.test.tsx`, `BasicDrill.test.tsx`, `Learn.test.tsx`, `e2e/smoke.spec.ts`; `e2e/layout-sweep.spec.ts` gets one appended state.
- No new dependencies, no CI or tooling changes.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| 01 | Home lists Advanced drill third, opens the screen | `AdvancedDrill.test.tsx`, smoke e2e | PASS | judge round 1 |
| 02, 03, 04 | Folds before the learner; classifier reads `unopened`; suit rules (10,000 cards each) | `advanced-card.test.ts` property tests | PASS | judge round 1 |
| 05, 06, 08, 14 | Ah Kd shown; 9 seats, CO highlighted, D on BTN, blinds; label per seat; screen shows its card | `AdvancedDrill.test.tsx` (happy-dom) | PASS | judge round 1 |
| 07 | "UTG+1 (Early)" and "BB (Blinds)" in Chromium and WebKit | `e2e/advanced-card.spec.ts` | PASS | judge round 1 |
| 09, 10, 11, 12 | Draw order; 8 spots; kind mapping; unsupported spots rejected | unit tests | PASS | judge round 1 |
| 13 | `seatSlot` bottom centre, clockwise | `TableDiagram.test.ts` | PASS | judge round 1 |
| 15 | Layout sweep and fit at 375x667, no cut-off seats 320–1440 px | `layout-sweep.spec.ts` | PASS | judge round 1 |
| 16, 17 | README; zero warnings, coverage holds | grep, lint, typecheck, coverage | PASS | build-log: 236 tests, 99.61% lines |

- Build gate: format, lint (0 warnings), typecheck OK; `npm test` 56 files / 236 tests; `npm run e2e` 128 passed, 22 skipped (probe self-tests), 0 failed. Gates build-1, fix-2, fix-3 all PASS (718 changed lines). Branch CI green.
- Judge round 1: PASS on all 17 SPEC items, all 8 ACs and 9 DoD items proven. The judge checked rendered seat placement for all 9 learner seats in its holdouts and ran end to end on the production build in Chromium and WebKit.

## Review
Round 1: no BLOCKER or MAJOR. Security review: no findings.

### Non-blocking review notes (deliberately not fixed)
- MINOR (code, `src/ui/AdvancedDrill.test.tsx:572`): no committed test checks that `TableDiagram` places each seat at `seatSlot(seat, learner)`. `seatSlot` is tested, but a wrong learner argument or swapped left/top in the rendered style would pass every test. Suggested fix: assert `li.style.left/top` for the learner (50% / 90%) and a neighbour. Tracked as an AC on TASK-5.2.

## How to try it
- `npm test` and `npm run e2e` (full suite); `npm run dev`, open Home, choose "Advanced drill" (`#/advanced`).
- The card is dealt from the clock seed per mount, so reload for a new card. It has no answer buttons yet.

## Run metrics
Questions asked 0 (2 auto-accepted) · assumptions logged 9 (A-1..A-9) · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · send-backs 0 · changed lines 718 (gate count).

## Known limitations and follow-ups
- Deployed Home shows an Advanced card with no answer buttons and no next card until TASK-5.10 (accepted scope).
- No prior-action markers or text on the table until TASK-5.9; only unopened spots can be dealt (other situations throw until TASK-5.2–5.5); the level-aware dealer is TASK-5.7.
- [trainer] Pin the rendered seat positions of `TableDiagram` in a committed test (the MINOR above). Owner: TASK-5.2, added as an AC there (already tracked).
- Not tracked (infra, below the value bar): none.

## Lessons for the factory (proposals — not applied)
- None from a failure: the run had no send-backs, no escalations and one review round. Gate runs 3 times with identical results and changed-line count (718); the logs do not say why the second and third were needed, so a one-line reason in build-log.md would help.
