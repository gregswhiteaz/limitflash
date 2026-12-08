# Requirements: LimitFlash

Baseline: v1.6 APPROVED by user on 2026-12-05 (v1.0 approved 2026-12-05)
Dream slug: limit-flash   ·   Vision: dreams/limit-flash/vision.md

## Goals
- G-1: Trustworthy answers — every graded answer and every tier matches the bundled full-ring chart; an automated test over all 47 drillable spots × 169 hand classes and all 169 tiers passes 100%.
- G-2: Casino-ready preflop — the user reaches the Casino-ready rank (≥ 95% accuracy over the last 200 Advanced cards, every drillable situation present, no Major error in the last 100).
- G-3: Mistakes don't repeat — on cards previously answered Wrong, accuracy at the next review is ≥ 80% once the user has finished 10 decks.
- G-4: Fast reps — the next card appears ≤ 100 ms (p95) after the user continues, so a 20-card deck takes about 2 minutes for a practised user.
- G-5: Anywhere, offline — after the first visit the app launches and drills with no network on a Mac (Safari, Chrome) and an iPhone (Safari, Home Screen app).

## Glossary
| Term | Definition |
|---|---|
| Chart | The bundled copy of TLH Trainer's full-ring preflop chart (format `tlh-preflop-chart`, version 1): one 13×13 grid of cells per spot. |
| Cell | One chart entry for a hand class in a spot: an action (Fold, Call, Raise), a borderline flag and, when borderline, an alternative action. |
| Hand class | One of the 169 distinct starting hands: a pair (77), suited (AKs) or offsuit (AKo). |
| Seat | One of the nine 9-handed seats in preflop acting order: UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB. |
| Seat group | Early (UTG, UTG+1), Middle (MP, LJ, HJ), Late (CO, BTN), Blinds (SB, BB). |
| Situation | What happened before the user acts: unopened, limpers, raise, raise-and-calls, re-raise, re-raise-not-mine, blind-defence-early, blind-defence (definitions in REQ-017). |
| Spot | A seat plus a situation; one chart grid. |
| Drillable spot | One of the 47 spots dealt in Advanced mode (REQ-002). |
| Tier | Basic mode's class of a hand: Premium, Strong, Playable, Speculative, Trash (REQ-004). |
| Tier-setting spot | A spot that REQ-004 reads to assign tiers. |
| Boundary hand | A hand class whose cell is borderline in at least one tier-setting spot. |
| Card | One drill question: a hand class (Basic) or a hand class in a drillable spot (Advanced). |
| Deck | A run of cards (default 20) that ends with a summary. |
| Grade | Correct, Acceptable or Wrong; a Wrong answer can also be Major. |
| Accuracy | (Correct + Acceptable) ÷ answered cards, as a percentage with one decimal place. |
| Level | One of 6 Advanced situation levels unlocked in order (REQ-019). |
| Rank | Readiness rank: Novice, Apprentice, Regular, Solid, Casino-ready (REQ-031). |
| Box | A spaced-repetition box 1–5 that sets when a card is next due (REQ-024). |

## User classes and permissions
| User class | Can | Cannot |
|---|---|---|
| Learner | Use every screen; change settings; reset all progress on their own device | See or change progress on another device; reach any server-side data (there is none) |
| Casual visitor (public URL) | Use the app exactly as the Learner, with their own on-device progress | See the Learner's progress (it never leaves the Learner's device) |

## Chart, tiers and grading

### REQ-001: Bundled full-ring chart
- Type: Data
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: The app shall take every answer, tier, lesson example and chart view from one bundled copy of TLH Trainer's full-ring preflop chart.
- Clauses:
  - REQ-001.1: The bundled chart file is a byte-for-byte copy of `limitholdem/src/advice/charts/full-ring.json` (format `tlh-preflop-chart`, version 1), with its source path, version and SHA-256 recorded in a manifest next to it.
  - REQ-001.2: An automated test fails when the bundled file's SHA-256 differs from the manifest value.
  - REQ-001.3: Reading a cell for any spot and hand class returns its action (fold, call or raise), its borderline flag and its alternative action (or none).
  - REQ-001.4: A cell written `X*/Y` in the chart grid reads as action X, borderline, alternative Y; a cell written `X` reads as action X, not borderline, no alternative.
  - REQ-001.5: Reading the chart makes no network request.
- Fit criterion: Unit tests decode all 52 grids × 169 cells and match a fixture of the expected values; the checksum test fails on a one-byte change.
- Rationale: One source of truth so every mode agrees with each other and with TLH Trainer (G-1).
- Source: Q-2, vision principle 1; confirmed Q-33
- Depends on: none

### REQ-002: Drillable spots and seats
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: The app shall deal Advanced cards only at a 9-handed table and only in the 47 drillable spots.
- Clauses:
  - REQ-002.1: The table has exactly nine seats, named in preflop acting order UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB.
  - REQ-002.2: The drillable spots are the 52 chart spots minus UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine.
  - REQ-002.3: Over 10,000 generated Advanced cards, no card uses one of the 5 excluded spots.
- Fit criterion: A test lists the drillable spots (exactly 47) and a seeded 10,000-card run never deals an excluded spot.
- Rationale: At 9 seats a chart-following UTG player never faces a raise, and UTG+1 can never face callers or a cold re-raise; clean seat names (Q-29, Q-42a).
- Source: Q-5, Q-29, Q-42a; confirmed Q-33
- Depends on: REQ-001

### REQ-003: Seat groups
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: The app shall assign every seat to exactly one seat group and show it with the seat name.
- Clauses:
  - REQ-003.1: UTG and UTG+1 are Early; MP, LJ and HJ are Middle; CO and BTN are Late; SB and BB are Blinds.
  - REQ-003.2: A seat is shown as "<seat> (<group>)", for example "UTG+1 (Early)".
- Fit criterion: Unit test of the mapping for all 9 seats; e2e check of the label on an Advanced card.
- Rationale: The user thinks in early/mid/late/blinds; the chart needs exact seats (Q-9).
- Source: Q-9, seed idea; confirmed Q-33
- Depends on: REQ-002

### REQ-004: Tiers derived from the chart
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: The app shall assign each of the 169 hand classes exactly one tier computed from the chart by the rules in this requirement.
- Clauses:
  - REQ-004.1: Premium = the hand's action is raise in the UTG+1 raise spot.
  - REQ-004.2: Strong = not Premium, and the hand's action is raise in the UTG unopened spot.
  - REQ-004.3: Playable = not Premium or Strong, and the hand's action is raise in the HJ unopened spot.
  - REQ-004.4: Speculative = none of the above, and the hand's action is call or raise in the CO unopened spot, the BTN unopened spot, or any limpers spot from UTG+1 to BTN.
  - REQ-004.5: Trash = every other hand class.
  - REQ-004.6: For chart version 1 the tier counts are Premium 6, Strong 14, Playable 21, Speculative 32, Trash 96.
  - REQ-004.7: A boundary hand is a hand class whose cell is borderline in at least one tier-setting spot named in REQ-004.1–REQ-004.4.
  - REQ-004.8: Every tier has a one-line definition shown wherever tiers are taught: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds outside the big blind" (changed from "folds everywhere" by TASK-3.13, 2026-12-08: every trash hand checks or calls in the big blind).
- Fit criterion: A test computes all 169 tiers from the chart and matches a golden table, including counts 6/14/21/32/96.
- Rationale: Basic and Advanced modes can never disagree (Q-3, A-2).
- Source: Q-3, vision A-2 (proposed-by-Claude); confirmed Q-33
- Depends on: REQ-001

### REQ-005: Legal answers per spot
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: The app shall offer in each Advanced card only the actions that are legal in its spot.
- Clauses:
  - REQ-005.1: In the BB limpers spot the answers are Check and Raise.
  - REQ-005.2: In every other drillable spot the answers are Fold, Call and Raise.
  - REQ-005.3: In the BB limpers spot the chart's call action is shown and graded as Check.
  - REQ-005.4: Answers appear in the order Fold, Check or Call, Raise.
- Fit criterion: Unit test over all 47 spots; e2e check of the BB limpers and SB unopened buttons.
- Rationale: Check is only legal preflop for an unraised big blind (vision, Q-1 note).
- Source: proposed-by-Claude; confirmed Q-33
- Depends on: REQ-002

### REQ-006: Grading an Advanced answer
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: When the user answers an Advanced card, the app shall grade the answer against the spot's chart cell.
- Clauses:
  - REQ-006.1: The answer equal to the cell's action is Correct.
  - REQ-006.2: The answer equal to a borderline cell's alternative is Acceptable.
  - REQ-006.3: Every other answer is Wrong.
  - REQ-006.4: A Wrong answer is Major when the cell's action is raise and the answer is Fold.
  - REQ-006.5: A Wrong answer is Major when the hand's tier is Trash and the answer is Call or Raise.
  - REQ-006.6: A Check is never Major.
- Fit criterion: Unit tests cover each rule with examples (AA UTG unopened Fold → Wrong, Major; 72o BTN unopened Raise → Wrong, Major; JJ UTG+1 raise Call → Acceptable; KQo LJ unopened Call → Wrong, not Major) and a property test over all 47 × 169 × legal answers.
- Rationale: Grades follow the chart (G-1); Major marks costly mistakes (Q-21).
- Source: Q-6, Q-21; confirmed Q-33
- Depends on: REQ-001, REQ-004, REQ-005

### REQ-007: Grading a Basic answer
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: When the user picks a tier on a Basic card, the app shall grade it against the hand's tier.
- Clauses:
  - REQ-007.1: The hand's tier is Correct.
  - REQ-007.2: A tier one step away is Acceptable when the hand is a boundary hand.
  - REQ-007.3: A tier one step away is Wrong when the hand is not a boundary hand.
  - REQ-007.4: A tier two or more steps away is Wrong and Major.
- Fit criterion: Unit tests with examples per rule and a property test over 169 hands × 5 tiers.
- Rationale: Partial credit only where the chart itself is borderline (Q-22).
- Source: Q-22; confirmed Q-33
- Depends on: REQ-004

### REQ-008: Timed-out cards
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Should
- Status: Confirmed
- Statement: If the answer timer runs out before the user answers, then the app shall grade the card Wrong and not Major.
- Clauses:
  - REQ-008.1: A timed-out card is recorded as Wrong, not Major, with the answer "Time-out".
  - REQ-008.2: The feedback for a timed-out card shows "Time's up" and the chart answer.
- Fit criterion: Unit test of grading; e2e with a 3 s timer and no tap.
- Rationale: Table speed practice (Q-12, Q-28).
- Source: Q-12, Q-28; confirmed Q-33
- Depends on: REQ-034

### REQ-009: Accuracy
- Type: Business rule
- Area: Chart, tiers and grading
- Priority: Must
- Status: Confirmed
- Statement: The app shall compute every accuracy figure as (Correct + Acceptable) ÷ answered cards.
- Clauses:
  - REQ-009.1: Accuracy is shown as a percentage with one decimal place.
  - REQ-009.2: Time-outs count as answered Wrong cards.
  - REQ-009.3: Wherever accuracy is shown, the Acceptable count is shown next to it.
  - REQ-009.4: An accuracy over zero answered cards is shown as "—".
- Fit criterion: Unit tests: 18 Correct + 1 Acceptable + 1 Wrong → 95.0% with "1 Acceptable".
- Rationale: One number matches the Casino-ready rule (Q-23, Q-16).
- Source: Q-23; confirmed Q-33
- Depends on: REQ-006, REQ-007

## Launch and choose

### REQ-010: Home screen
- Type: Functional
- Area: Launch and choose
- Priority: Must
- Status: Confirmed
- Statement: When the app opens, the app shall show Home with an entry to each activity.
- Clauses:
  - REQ-010.1: Home has the entries Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress and Settings.
  - REQ-010.2: Home shows the current rank.
  - REQ-010.3: While an unfinished deck exists, Home shows "Resume deck" with its mode and cards remaining.
  - REQ-010.4: While no lesson is completed and no card is answered, Home marks Learn "Start here".
  - REQ-010.5: "Start here" disappears once any card is answered, lesson practice cards included.
- Fit criterion: e2e: fresh install shows all entries, rank Novice and "Start here"; after closing mid-deck, "Resume deck" appears.
- Rationale: The journey starts at Home (vision §4).
- Source: vision §4, Q-31, proposed-by-Claude; confirmed Q-34; Q-44
- Depends on: none

### REQ-011: Installable app
- Type: Interface
- Area: Launch and choose
- Priority: Must
- Status: Confirmed
- Statement: The app shall be installable as a standalone app named "LimitFlash" on a Mac and an iPhone.
- Clauses:
  - REQ-011.1: The web app manifest names the app "LimitFlash", sets display standalone and provides icons at 192 and 512 px plus an Apple touch icon at 180 px.
  - REQ-011.2: Chrome on macOS offers Install for the deployed site.
  - REQ-011.3: Safari on macOS adds the site with File > Add to Dock, and Safari on iOS with Share > Add to Home Screen; both open without browser controls.
  - REQ-011.4: Until the REQ-055 logo icons exist, placeholder icons (the text "LF" on the app colour) are present at 180, 192 and 512 px so the app installs.
- Fit criterion: A build test validates the manifest fields and icon files; manual install on both devices is recorded in the release story.
- Rationale: Mac and iPhone use (Q-4).
- Source: Q-4; confirmed Q-34
- Depends on: REQ-055

## Learn the chart

### REQ-012: Lessons
- Type: Functional
- Area: Learn the chart
- Priority: Must
- Status: Confirmed
- Statement: The app shall provide 7 short lessons, each ending in practice cards.
- Clauses:
  - REQ-012.1: The lessons, in order, are: 1 Hand tiers, 2 Position and seat groups, 3 Folded to you, 4 Behind limpers, 5 Facing a raise (its practice cards use raise and raise-and-calls spots), 6 Re-raises, 7 Playing the blinds.
  - REQ-012.2: Each lesson has 3 to 6 pages of text, each page at most 120 words, and at least one chart example per lesson.
  - REQ-012.3: Each lesson ends with 5 practice cards drawn from its own scope (lesson 1: Basic cards; lessons 2 and 3: Advanced unopened cards; lessons 4–7: Advanced cards in that lesson's situations).
  - REQ-012.4: Finishing a lesson's practice cards marks the lesson completed with a tick on the Learn screen.
  - REQ-012.5: A lesson can be reopened and replayed at any time.
- Fit criterion: e2e completes lesson 1 and sees its tick; content test checks the page and word limits.
- Rationale: Teach, then drill (Q-8, vision principle 2; R-1).
- Source: Q-8; confirmed Q-34
- Depends on: REQ-006, REQ-007

### REQ-013: Lesson examples match the chart
- Type: Business rule
- Area: Learn the chart
- Priority: Should
- Status: Confirmed
- Statement: The app shall state in lessons only chart actions and tiers that match the bundled chart.
- Clauses:
  - REQ-013.1: Lesson text is stored as data with each chart example written as a structured reference (seat, situation, hand class) and not as free text.
  - REQ-013.2: An automated test resolves every structured example against the chart and fails when a stated action or tier differs.
- Fit criterion: Changing one referenced cell in a test chart makes the test fail.
- Rationale: Trust before cleverness (G-1).
- Source: proposed-by-Claude; confirmed Q-34
- Depends on: REQ-001, REQ-004

### REQ-014: Lessons never block drills
- Type: Business rule
- Area: Learn the chart
- Priority: Should
- Status: Confirmed
- Statement: The app shall keep every drill available whether or not lessons are completed.
- Clauses:
  - REQ-014.1: Basic, Advanced and Focus drills open on a fresh install with no lesson completed.
  - REQ-014.2: Lesson practice cards are graded, recorded and scheduled like drill cards.
  - REQ-014.3: Lesson practice cards are left out of accuracy figures, level unlocks, mastery, rank and the cards-answered total; a lesson card answered Wrong still counts toward missed-card recall when it is next reviewed in a drill.
- Fit criterion: e2e on a fresh install opens each drill.
- Rationale: Reps matter; the user decides when to learn (proposed).
- Source: proposed-by-Claude, Q-43; confirmed Q-34
- Depends on: REQ-012

## Basic drill

### REQ-015: Basic card
- Type: Functional
- Area: Basic drill
- Priority: Must
- Status: Confirmed
- Statement: While a Basic deck is running, the app shall show each card as two hole cards and five tier answers.
- Clauses:
  - REQ-015.1: The two cards are a concrete deal of the card's hand class with suits chosen at random (two suits differ for offsuit and pairs, match for suited).
  - REQ-015.2: The answers are Premium, Strong, Playable, Speculative and Trash, in that order.
  - REQ-015.3: No seat or table is shown.
  - REQ-015.4: The Basic card set is the 169 hand classes.
- Fit criterion: Property test of suit rules over 10,000 deals; e2e answers one Basic card.
- Rationale: Recognise hand strength instantly (Q-17).
- Source: Q-17; confirmed Q-34
- Depends on: REQ-004

## Advanced drill

### REQ-016: Advanced card
- Type: Functional
- Area: Advanced drill
- Priority: Must
- Status: Confirmed
- Statement: While an Advanced or Focus deck is running, the app shall show each card as the hand, the table and the action before the user.
- Clauses:
  - REQ-016.1: The card shows the two hole cards as a concrete deal of the hand class (REQ-015.1 suit rules).
  - REQ-016.2: The card shows a 9-seat table diagram with the user's seat highlighted, the dealer button on BTN and the blinds posted.
  - REQ-016.3: The card shows the user's seat as "<seat> (<group>)".
  - REQ-016.4: Each prior action appears on its seat in the diagram (fold, limp, call, raise, re-raise) and as one line of text, for example "MP limps, HJ limps. You're on the CO."
  - REQ-016.5: The answer buttons are those of REQ-005.
- Fit criterion: e2e renders a limpers card and checks diagram markers and text agree.
- Rationale: Concrete, realistic spots (Q-9, Q-30).
- Source: Q-9, Q-30; confirmed Q-35
- Depends on: REQ-003, REQ-005, REQ-017

### REQ-017: Concrete prior action per situation
- Type: Business rule
- Area: Advanced drill
- Priority: Must
- Status: Confirmed
- Statement: When the app builds an Advanced card, the app shall generate a random prior action that matches the card's situation.
- Clauses:
  - REQ-017.1: unopened: every seat before the user folds.
  - REQ-017.2: limpers: 1 to 3 seats before the user call the big blind, no seat raises, the rest fold; for BB, an SB completion counts as one of the 1 to 3 limpers, so the SB alone completing is a valid limpers card.
  - REQ-017.3: raise: exactly one seat before the user raises, no seat between the raiser and the user calls, and no seat re-raises; seats before the raiser fold or limp.
  - REQ-017.4: raise-and-calls: exactly one raise, then 1 to 2 seats call before the user.
  - REQ-017.5: re-raise: for UTG to SB, the user raised first in, one later seat re-raised, the rest folded, and the action is back on the user; for BB, 1 to 3 seats limped, the user raised, one limper re-raised, the other limpers folded, and the action is back on the user.
  - REQ-017.6: re-raise-not-mine: one seat before the user raised and a later seat before the user re-raised; the user has not acted.
  - REQ-017.7: blind-defence-early: the user is SB or BB facing a single raise from UTG, UTG+1, MP or LJ; every other seat before the user folds (no limpers, no callers).
  - REQ-017.8: blind-defence: the user is SB or BB facing a single raise from HJ, CO, BTN or (for BB) SB; every other seat before the user folds (no limpers, no callers).
  - REQ-017.9: A classifier with the same rules as TLH Trainer's `situationOf` returns the card's situation for every generated prior action.
- Fit criterion: Seeded property test: 10,000 cards per situation all classify back to their situation.
- Rationale: The spot's answer depends on the situation only; the story makes it real (Q-30).
- Source: Q-30, Q-42b, Q-42c, proposed-by-Claude; confirmed Q-35
- Depends on: REQ-002

### REQ-018: Reachable hands in re-raise spots
- Type: Business rule
- Area: Advanced drill
- Priority: Should
- Status: Confirmed
- Statement: When the app deals a re-raise card, the app shall deal only a hand that the user's earlier raise could have come from.
- Clauses:
  - REQ-018.1: For UTG to BTN and SB, the hand's action is raise in that seat's unopened spot.
  - REQ-018.2: For BB, the hand's action is raise in the BB limpers spot.
- Fit criterion: Property test over 10,000 re-raise cards.
- Rationale: A chart-following player never holds 72o after opening (realism, R-6).
- Source: proposed-by-Claude; confirmed Q-35
- Depends on: REQ-017

### REQ-019: Situation levels
- Type: Business rule
- Area: Advanced drill
- Priority: Must
- Status: Confirmed
- Statement: The app shall deal Advanced cards only from unlocked levels, unlocking levels in order.
- Clauses:
  - REQ-019.1: Level 1 is unopened; 2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and blind-defence.
  - REQ-019.2: Level 1 is unlocked on a fresh install.
  - REQ-019.3: When accuracy over the last 50 answered cards in the newest unlocked level reaches 90.0% or more, the next level unlocks.
  - REQ-019.4: With fewer than 50 answered cards in the newest level, no level unlocks.
  - REQ-019.5: An unlocked level never locks again, except after a progress reset.
  - REQ-019.6: When a level unlocks, the feedback or summary shows "Level <n> unlocked: <situations>".
- Fit criterion: Unit tests at 44/50 (88%: locked) and 45/50 (90%: unlocks).
- Rationale: Build up from simple spots (Q-10, Q-25).
- Source: Q-10, Q-25; confirmed Q-35
- Depends on: REQ-009

### REQ-020: Focus drill
- Type: Functional
- Area: Advanced drill
- Priority: Should
- Status: Confirmed
- Statement: When the user starts a Focus drill, the app shall deal Advanced cards only from the chosen seat group and situation level.
- Clauses:
  - REQ-020.1: The user chooses a seat group (Any, Early, Middle, Late, Blinds) and a level (Any unlocked level, or one unlocked level).
  - REQ-020.2: Locked levels are shown disabled.
  - REQ-020.3: A combination with no drillable spot (for example Early with level 6) is disabled with the note "No spots".
  - REQ-020.4: Focus cards count toward accuracy, levels, mastery and rank as Advanced cards.
  - REQ-020.5: A combination that is both locked and has no drillable spot shows "No spots", disabled.
- Fit criterion: e2e drills "Late + Level 2" and every card is a CO or BTN limpers spot.
- Rationale: Target weak areas on purpose (Q-26).
- Source: Q-26; confirmed Q-35; Q-44
- Depends on: REQ-019

## Feedback after each answer

### REQ-021: Answer feedback
- Type: Functional
- Area: Feedback after each answer
- Priority: Must
- Status: Confirmed
- Statement: When the user answers a card, the app shall show the grade, the chart answer, a reason and the chart before the next card.
- Clauses:
  - REQ-021.1: The grade shows as text (Correct, Acceptable, Wrong) with a colour and an icon, and "Major" appears next to a Major Wrong.
  - REQ-021.2: The feedback shows the user's answer and the chart answer; for a borderline cell it also shows the alternative as "also OK".
  - REQ-021.3: The feedback shows one reason sentence of at most 200 characters (REQ-022).
  - REQ-021.4: An Advanced card's feedback shows the spot's 13×13 grid with the hand's cell highlighted.
  - REQ-021.5: A Basic card's feedback shows the 13×13 tier grid with the hand's cell highlighted.
  - REQ-021.6: The next card appears only when the user taps Continue (or anywhere on the feedback), or presses Enter or Space on a keyboard.
  - REQ-021.7: Basic feedback for a boundary hand shows only the picked tier and the hand's tier; no "also OK" tier is shown.
- Fit criterion: e2e checks each element for one Correct, one Acceptable and one Major card.
- Rationale: Teach, don't just grade; the magic moment (Q-15, R-1).
- Source: Q-15; confirmed Q-36; Q-44
- Depends on: REQ-006, REQ-007

### REQ-022: Reason text
- Type: Business rule
- Area: Feedback after each answer
- Priority: Must
- Status: Confirmed
- Statement: The app shall build each reason sentence from a template filled with the card's data.
- Clauses:
  - REQ-022.1: An Advanced reason names the situation, the seat, the chart action and the hand in words, for example "Facing a raise in a middle seat, re-raise with ace-king suited."
  - REQ-022.2: A Basic reason names the tier and its REQ-004.8 definition, for example "Strong: opens from under the gun."
  - REQ-022.3: Every template fills without empty slots for all 47 × 169 Advanced cells and 169 Basic cards.
- Fit criterion: Test generates all reasons and checks length ≤ 200 and no unfilled slot.
- Rationale: One-line explanation (Q-15).
- Source: Q-15, proposed-by-Claude; confirmed Q-36
- Depends on: REQ-004

## Decks and spaced repetition

### REQ-023: Decks
- Type: Functional
- Area: Decks and spaced repetition
- Priority: Must
- Status: Confirmed
- Statement: When the user starts a drill, the app shall deal a deck of the chosen size and end it with a summary.
- Clauses:
  - REQ-023.1: The deck size is the Settings value: 10, 20 (default), 30 or 50 cards.
  - REQ-023.2: A progress indicator shows "<answered> / <total>", where total is the deck size plus the extra cards added so far.
  - REQ-023.3: An "End deck" control ends the deck at once and shows the summary of the answered cards.
  - REQ-023.4: A card answered Wrong comes back once in the same deck after 3 other cards, as an extra retry card; a deck has at most 5 retry cards.
  - REQ-023.5: A retry card is graded and shown in the summary marked "Retry", and it does not change accuracy, mastery, levels, rank or the card's box.
  - REQ-023.6: A card answered Wrong with fewer than 3 cards left in the deck gets its retry at the end of the deck.
  - REQ-023.7: Retry cards are left out of the summary's Correct, Acceptable, Wrong and Major counts, its median time and the cards-answered total, and are listed separately marked "Retry".
- Fit criterion: e2e plays a 10-card deck with one deliberate Wrong and sees 11 cards then the summary.
- Rationale: Short sessions with a natural end (Q-14).
- Source: Q-14, Q-40a; confirmed Q-36; Q-44
- Depends on: REQ-034

### REQ-024: Spaced-repetition schedule
- Type: Business rule
- Area: Decks and spaced repetition
- Priority: Must
- Status: Confirmed
- Statement: The app shall schedule each card with 5 Leitner boxes.
- Clauses:
  - REQ-024.1: A card answered for the first time goes to box 2 if Correct, box 1 otherwise.
  - REQ-024.2: Correct moves a card up one box (at most box 5); Acceptable keeps its box; Wrong moves it to box 1.
  - REQ-024.3: A card is due again after: box 1 at once, box 2 after 1 day, box 3 after 3 days, box 4 after 7 days, box 5 after 21 days.
  - REQ-024.4: A card in Basic mode is a hand class; a card in Advanced mode is a hand class in a drillable spot.
  - REQ-024.5: Scheduling uses the device clock; a clock moved backwards makes no card due earlier than it was.
- Fit criterion: Unit tests with a fake clock for every transition.
- Rationale: Mistakes come back sooner (Q-7, G-3).
- Source: Q-7; confirmed Q-36
- Depends on: REQ-006, REQ-007

### REQ-025: Deck composition
- Type: Business rule
- Area: Decks and spaced repetition
- Priority: Must
- Status: Confirmed
- Statement: When the app builds a deck, the app shall fill it with due cards first and then new cards.
- Clauses:
  - REQ-025.1: Due cards of the deck's mode, oldest due first, fill up to 60% of the deck (rounded down); for Advanced and Focus decks only cards in unlocked levels that pass the Focus filter count.
  - REQ-025.2: New cards fill the rest; when new cards run out, cards due soonest fill the remainder.
  - REQ-025.3: No card appears twice in a deck except a REQ-023.4 extra card.
  - REQ-025.4: Basic new cards are drawn uniformly from hand classes never answered.
  - REQ-025.5: Advanced new cards pick a drillable spot uniformly from the allowed levels (and Focus filter), then a hand class by REQ-026.
  - REQ-025.6: Deck building uses a seeded random source; the same seed and stored state give the same deck.
- Fit criterion: Seeded unit tests of composition.
- Rationale: Spaced repetition with realistic variety (Q-7).
- Source: Q-7, proposed-by-Claude; confirmed Q-36
- Depends on: REQ-024

### REQ-026: Advanced new-card mix
- Type: Business rule
- Area: Decks and spaced repetition
- Priority: Should
- Status: Confirmed
- Statement: When the app picks a hand class for a new Advanced card, the app shall favour hands near the spot's decision edge.
- Clauses:
  - REQ-026.1: In a spot, an edge hand is one whose action is call or raise, or whose tier is the weakest tier the spot plays or one tier weaker, except that a Trash hand that folds is never an edge hand (narrowed by TASK-7.18, 2026-12-08: as first written, every hand was an edge hand in 25 of 47 spots).
  - REQ-026.2: Every other hand in the spot is an obvious fold.
  - REQ-026.3: Obvious folds make up at most 20% (rounded down) of the new Advanced cards in a deck.
  - REQ-026.4: Edge hands are drawn uniformly within the spot.
- Fit criterion: Seeded test over 1,000 decks: obvious folds ≤ 20% of new cards in every deck.
- Rationale: Avoid a flood of trivial folds (Q-24).
- Source: Q-24; confirmed Q-36
- Depends on: REQ-004, REQ-025

### REQ-027: Deck summary
- Type: Functional
- Area: Decks and spaced repetition
- Priority: Must
- Status: Confirmed
- Statement: When a deck ends, the app shall show a summary of the deck.
- Clauses:
  - REQ-027.1: The summary shows accuracy, counts of Correct, Acceptable, Wrong and Major, and the median answer time in seconds with one decimal place.
  - REQ-027.2: The summary lists every Wrong card with the hand, the spot (Advanced), the user's answer and the chart answer.
  - REQ-027.3: The summary names any level unlocked and any rank change during the deck.
  - REQ-027.4: The summary offers "Another deck" (same mode and filter) and "Home".
- Fit criterion: e2e after a deck with known answers checks every figure.
- Rationale: Review and decide to keep going (Q-14).
- Source: Q-14; confirmed Q-36
- Depends on: REQ-009, REQ-023

### REQ-028: Resume an unfinished deck
- Type: Functional
- Area: Decks and spaced repetition
- Priority: Should
- Status: Confirmed
- Statement: When the app closes during a deck, the app shall keep every answer given and allow the rest of the deck to be resumed.
- Clauses:
  - REQ-028.1: Each answer is saved before its feedback is shown.
  - REQ-028.2: "Resume deck" on Home continues with the next unanswered card of the same deck.
  - REQ-028.3: Starting a new deck while one is unfinished asks "Discard the unfinished deck?"; on Yes the unfinished deck ends without a summary and its answers stay recorded.
- Fit criterion: e2e kills the page after 5 answers, reopens, resumes at card 6.
- Rationale: Phone sessions get interrupted (Q-31).
- Source: Q-31; confirmed Q-36
- Depends on: REQ-023, REQ-043

## Browse the chart

### REQ-029: Chart viewer
- Type: Functional
- Area: Browse the chart
- Priority: Must
- Status: Confirmed
- Statement: When the user opens Chart, the app shall show the 13×13 grid for a chosen seat and situation.
- Clauses:
  - REQ-029.1: The user picks a seat and a situation; only drillable spots can be picked.
  - REQ-029.2: Each cell shows its hand class and action letter (R, C, F; K for check in BB limpers) on a colour per action, with a mark on borderline cells.
  - REQ-029.3: Tapping a cell shows the hand, the action, the alternative (if any) and its tier.
  - REQ-029.4: The spot's chart justification text appears under the grid.
  - REQ-029.5: A "Tiers" view shows the 169 hands coloured by tier with the tier legend and definitions.
- Fit criterion: e2e opens CO limpers, taps 22 and checks the details.
- Rationale: A reference to study (Q-8).
- Source: Q-8; confirmed Q-37
- Depends on: REQ-001, REQ-004

## Track mastery and rank

### REQ-030: Progress screen
- Type: Functional
- Area: Track mastery and rank
- Priority: Must
- Status: Confirmed
- Statement: When the user opens Progress, the app shall show accuracy by mode, seat group and level, the levels unlocked and the rank.
- Clauses:
  - REQ-030.1: Mastery for a category is the accuracy over its last 50 answered cards (or all, if fewer), shown with the number of cards it is based on.
  - REQ-030.2: Categories are Basic, Advanced overall, each seat group and each level.
  - REQ-030.3: A category with fewer than 10 answered cards shows "Not enough cards yet".
  - REQ-030.4: A line chart shows the accuracy of each of the last 30 decks.
  - REQ-030.5: Totals show cards answered and decks finished.
  - REQ-030.6: The screen states "Progress is stored on this device only."
  - REQ-030.7: The screen shows "Missed-card recall": accuracy on the first scheduled review of each card after it was answered Wrong, excluding retry cards, with the number of reviews it is based on.
  - REQ-030.8: The screen shows the warning text "Safari can clear this data when the app goes unopened for weeks."
  - REQ-030.9: Missed-card recall is shown with its 80% target and marked "Target met" or "Below target".
- Fit criterion: Unit tests of mastery figures; e2e with seeded history.
- Rationale: Honest measurement (Q-11).
- Source: Q-11, Q-13, Q-40b; confirmed Q-37; Q-44
- Depends on: REQ-009

### REQ-031: Readiness rank
- Type: Business rule
- Area: Track mastery and rank
- Priority: Must
- Status: Confirmed
- Statement: The app shall compute the current rank as the highest rank whose rule is met, re-evaluated after every answer.
- Clauses:
  - REQ-031.1: Novice: no rule (starting rank).
  - REQ-031.2: Apprentice: accuracy ≥ 85.0% over the last 100 Basic cards, with at least 100 Basic cards answered.
  - REQ-031.3: Regular: Apprentice met, levels 1–3 unlocked, and accuracy ≥ 85.0% over the last 100 Advanced cards.
  - REQ-031.4: Solid: Regular met, all 6 levels unlocked, and accuracy ≥ 90.0% over the last 200 Advanced cards.
  - REQ-031.5: Casino-ready: Solid met, accuracy ≥ 95.0% over the last 200 Advanced cards, each of the 8 drillable situations appears in those 200 cards, and no Major error in the last 100 Advanced cards.
  - REQ-031.6: The current rank can drop when its rule stops being met; the highest rank ever reached is stored and shown beside it.
  - REQ-031.7: Progress shows, for the next rank, each condition with its current value.
- Fit criterion: Unit tests at every threshold edge, including a drop and the kept best rank.
- Rationale: Know objectively when ready (Q-11, Q-16, Q-27, G-2).
- Source: Q-11, Q-16, Q-27; confirmed Q-37
- Depends on: REQ-009, REQ-019

### REQ-032: Reset progress
- Type: Functional
- Area: Track mastery and rank
- Priority: Should
- Status: Confirmed
- Statement: When the user confirms Reset progress in Settings, the app shall delete all answers, schedules, levels, ranks, lesson ticks and any unfinished deck.
- Clauses:
  - REQ-032.1: Reset asks for confirmation naming what will be deleted; Cancel deletes nothing.
  - REQ-032.2: After reset, Home shows rank Novice, level 1 only, and "Start here" on Learn.
  - REQ-032.3: Settings values are kept after a reset.
- Fit criterion: e2e reset from a seeded history.
- Rationale: A fresh start (proposed).
- Source: proposed-by-Claude; confirmed Q-37
- Depends on: REQ-043

## Tune the drills

### REQ-033: Settings
- Type: Functional
- Area: Tune the drills
- Priority: Should
- Status: Confirmed
- Statement: When the user changes a setting, the app shall save it at once and apply it from the next deck.
- Clauses:
  - REQ-033.1: Deck size: 10, 20, 30 or 50 (default 20).
  - REQ-033.2: Answer timer: Off (default), 3 s, 5 s or 10 s.
  - REQ-033.3: Settings survive closing the app.
- Fit criterion: e2e changes both settings, reloads, starts a deck and sees the new size and timer.
- Rationale: Tune practice (Q-12, Q-28, Q-14).
- Source: Q-12, Q-14, Q-28; confirmed Q-37
- Depends on: REQ-043

### REQ-034: Answer timer
- Type: Functional
- Area: Tune the drills
- Priority: Should
- Status: Confirmed
- Statement: While the answer timer is on, the app shall show a countdown on each card and time the card out at zero.
- Clauses:
  - REQ-034.1: The countdown starts when the card appears and shows whole seconds remaining.
  - REQ-034.2: At zero the card is graded by REQ-008.
  - REQ-034.3: The countdown pauses while the app is hidden and resumes when shown.
  - REQ-034.4: Lesson practice cards are never timed.
- Fit criterion: e2e with a 3 s timer: time-out at 3.0 s ± 0.2 s.
- Rationale: Table speed (Q-12).
- Source: Q-12, Q-28; confirmed Q-37
- Depends on: REQ-033

## Data and storage

### REQ-042: Stored answer record
- Type: Data
- Area: Data and storage
- Priority: Must
- Status: Confirmed
- Statement: When a card is answered, the app shall store an answer record on the device.
- Clauses:
  - REQ-042.1: The record holds time, mode (Basic, Advanced, Focus, Lesson), hand class, concrete cards, spot (Advanced), the user's answer, grade, Major flag, answer time in ms and whether it timed out.
  - REQ-042.2: The record also holds the chart version used.
  - REQ-042.3: Records are kept until a progress reset.
  - REQ-042.4: The record holds the id of the deck or lesson it was answered in.
- Fit criterion: Unit test of the record shape; storage test round-trips 1,000 records.
- Rationale: Mastery, rank and summaries come from history (Q-11).
- Source: proposed-by-Claude; confirmed Q-38
- Depends on: none

### REQ-043: On-device storage
- Type: Data
- Area: Data and storage
- Priority: Must
- Status: Confirmed
- Statement: The app shall store answers, schedules, levels, highest rank reached, lesson ticks, settings and any unfinished deck in IndexedDB on the device.
- Clauses:
  - REQ-043.1: Stored data survives closing the app and restarting the device.
  - REQ-043.2: The app requests persistent storage (`navigator.storage.persist`) on first launch.
  - REQ-043.3: Stored data carries a schema version; on an app update with a newer schema the data is migrated without losing records.
  - REQ-043.4: If stored data cannot be read, then the app shows "Your progress couldn't be loaded" with a choice of Retry or Reset, and does not crash.
  - REQ-043.5: If storage is unavailable, then the app shows "Progress won't be saved on this device" and drills still work.
  - REQ-043.6: Progress is never sent off the device.
  - REQ-043.7: Reset on the "couldn't be loaded" message asks for confirmation naming what will be deleted; settings that can be read are kept, otherwise they return to defaults.
- Fit criterion: Tests with fake-indexeddb for migration, corruption and unavailability; e2e restart test.
- Rationale: Separate per device, private (Q-13, vision principle 5).
- Source: Q-13, proposed-by-Claude; confirmed Q-38; Q-44
- Depends on: none

### REQ-057: Stored deck record
- Type: Data
- Area: Data and storage
- Priority: Must
- Status: Confirmed
- Statement: When a deck starts, the app shall store a deck record on the device and update it when the deck ends.
- Clauses:
  - REQ-057.1: The deck record holds an id, mode (Basic, Advanced, Focus), the Focus filter (Focus decks), deck size, start time, end time and status (in progress, finished, discarded).
  - REQ-057.2: Ending a deck by its last card or by End deck sets status finished and the end time; discarding it sets status discarded.
  - REQ-057.3: Deck records are kept until a progress reset.
- Fit criterion: Storage tests round-trip deck records through start, finish and discard.
- Rationale: Progress shows the last 30 decks and decks finished (REQ-030.4, REQ-030.5).
- Source: Q-41c (raised by Weaver)
- Depends on: REQ-043

## Non-functional requirements

### REQ-044: Card speed
- Type: NFR:Performance efficiency
- Area: Non-functional
- Priority: Should
- Status: Confirmed
- Statement: The app shall show the next card within 100 ms (p95) of Continue, and the feedback within 100 ms (p95) of an answer.
- Clauses:
  - REQ-044.1: Measured over 50 cards in Playwright Chromium and WebKit by `npm run e2e:slow` on the developer's Mac: Continue-to-card p95 ≤ 100 ms.
  - REQ-044.2: Same run: answer-to-feedback p95 ≤ 100 ms.
  - REQ-044.3: CI runs the same measurement with a 500 ms p95 bound.
- Fit criterion: The slow speed e2e reports both p95 values and fails above 100 ms; the CI run fails above 500 ms.
- Rationale: G-4.
- Source: G-4, Q-40c; confirmed Q-38
- Depends on: REQ-021

### REQ-045: Offline launch
- Type: NFR:Reliability
- Area: Non-functional
- Priority: Must
- Status: Confirmed
- Statement: After the first visit, the app shall launch and run every screen with no network.
- Clauses:
  - REQ-045.1: A service worker caches every asset the app needs on the first visit.
  - REQ-045.2: With the network off, Home is interactive within 2 s of launch (Playwright, cached).
  - REQ-045.3: With the network off, a full deck, a lesson, the chart viewer and Progress all work.
- Fit criterion: e2e with the context offline after first load.
- Rationale: G-5.
- Source: Q-4, G-5; confirmed Q-38
- Depends on: REQ-011

### REQ-046: Accessibility
- Type: NFR:Usability
- Area: Non-functional
- Priority: Should
- Status: Confirmed
- Statement: The app shall meet WCAG 2.1 AA on every screen.
- Clauses:
  - REQ-046.1: An axe scan of every screen reports zero violations.
  - REQ-046.2: Grades, actions and tiers are conveyed by text, not colour alone.
  - REQ-046.3: Every control works by keyboard on a Mac; answers have keyboard shortcuts shown on the buttons (F, C or K, R; 1–5 for tiers).
  - REQ-046.4: Touch targets are at least 44 × 44 CSS px.
- Fit criterion: axe in e2e; keyboard-only e2e deck.
- Rationale: Usable on both devices; speed on a Mac.
- Source: proposed-by-Claude; confirmed Q-38
- Depends on: none

### REQ-047: Screen sizes and browsers
- Type: NFR:Compatibility
- Area: Non-functional
- Priority: Must
- Status: Confirmed
- Statement: The app shall work in Safari 17+ on iOS and macOS and in current Chrome on macOS at viewport widths 320–1440 px.
- Clauses:
  - REQ-047.1: The smoke spec and the shared layout sweep run in Chromium and WebKit at 375 × 667, 390 × 844 and 1280 × 800; every other e2e spec runs in Chromium and WebKit at 375 × 667.
  - REQ-047.2: No screen scrolls horizontally at widths 320–1440 px.
  - REQ-047.3: A drill card fits a 375 × 667 viewport without vertical scrolling.
- Fit criterion: Screenshot and scroll-width checks in e2e.
- Rationale: Mac and iPhone (Q-4), mobile-first (Q-20).
- Source: Q-4, Q-20; confirmed Q-38
- Depends on: none

### REQ-048: Testable pure logic
- Type: NFR:Maintainability
- Area: Non-functional
- Priority: Should
- Status: Confirmed
- Statement: The app shall keep chart reading, tiers, grading, prior-action generation, scheduling, deck building, mastery and rank in pure modules with no DOM or storage imports.
- Clauses:
  - REQ-048.1: A lint rule fails when a pure module imports React, DOM APIs or storage code.
  - REQ-048.2: Line coverage is ≥ 90% in pure modules and ≥ 70% overall, enforced in CI.
  - REQ-048.3: Every random choice goes through a seeded random source.
  - REQ-048.4: TypeScript strict mode with no type errors; ESLint and Prettier report zero warnings.
- Fit criterion: CI enforces each threshold.
- Rationale: Simple to build and prove (vision principle 6).
- Source: vision §7; confirmed Q-38
- Depends on: none

### REQ-049: Privacy
- Type: NFR:Security
- Area: Non-functional
- Priority: Should
- Status: Confirmed
- Statement: The app shall make no network request other than loading and updating its own files from its own origin.
- Clauses:
  - REQ-049.1: No analytics, tracking, fonts or scripts from other origins.
  - REQ-049.2: A Content Security Policy limits scripts, styles, images and connections to the app's origin.
- Fit criterion: e2e records all requests during a deck and finds only same-origin ones.
- Rationale: Private and self-contained (vision principle 5).
- Source: vision §6, Q-18; confirmed Q-38
- Depends on: none

### REQ-050: Look and feel
- Type: NFR:Look and feel
- Area: Non-functional
- Priority: Should
- Status: Confirmed
- Statement: The app shall use TLH Trainer's visual style and a sibling logo.
- Clauses:
  - REQ-050.1: Colours and type follow TLH Trainer's palette and font stack.
  - REQ-050.2: Playing cards are drawn in code with big corner indices, like TLH Trainer's cards.
  - REQ-050.3: The logo is a LimitFlash variant of the TLH Trainer logo, used for the app icons.
  - REQ-050.4: Motion is limited to card deal and feedback transitions of at most 200 ms, and is off when the system asks for reduced motion.
- Fit criterion: Visual snapshot tests of a card and Home; user sign-off on the logo.
- Rationale: TLH family look (Q-20).
- Source: Q-20; confirmed Q-38
- Depends on: none

## Operations

### REQ-051: Hosting and deployment
- Type: Constraint
- Area: Operations
- Priority: Must
- Status: Confirmed
- Statement: The app shall be built by GitHub Actions and deployed to GitHub Pages from a public repository on every push to main whose checks pass.
- Clauses:
  - REQ-051.1: The deploy job runs only after lint, typecheck, unit tests and e2e pass on main.
  - REQ-051.2: The built app works under the Pages project path (for example `/limitflash/`).
- Fit criterion: A push to main publishes a site that passes the offline e2e against the deployed URL.
- Rationale: Free hosting reachable from the iPhone (Q-4, Q-18).
- Source: Q-4, Q-18; confirmed Q-38
- Depends on: REQ-052

### REQ-052: Continuous integration
- Type: Constraint
- Area: Operations
- Priority: Must
- Status: Confirmed
- Statement: The repository shall run lint, typecheck, unit tests with coverage and e2e in Chromium and WebKit with axe on every push and pull request.
- Clauses:
  - REQ-052.1: Any failing check fails the run.
  - REQ-052.2: Each check runs locally with one npm command that exits non-zero on failure.
- Fit criterion: A deliberately failing test fails CI.
- Rationale: Same proven tooling as TLH Trainer (vision §7).
- Source: vision §7; confirmed Q-38
- Depends on: none

### REQ-053: App updates
- Type: Functional
- Area: Operations
- Priority: Should
- Status: Confirmed
- Statement: When a new version is deployed, the app shall offer an update without interrupting a deck.
- Clauses:
  - REQ-053.1: When the service worker finds a new version, Home shows "Update available" with a Reload button.
  - REQ-053.2: The app never reloads itself during a deck.
  - REQ-053.3: Data stored by the older version is kept (REQ-043.3).
- Fit criterion: e2e serves two builds in turn and checks the notice and kept data.
- Rationale: Updates reach both devices safely.
- Source: proposed-by-Claude; confirmed Q-38
- Depends on: REQ-045

### REQ-054: Licence and README
- Type: Constraint
- Area: Operations
- Priority: Should
- Status: Confirmed
- Statement: The repository shall state that all rights are reserved and document setup, commands and installation.
- Clauses:
  - REQ-054.1: A LICENSE file states copyright by the owner with all rights reserved and no licence granted.
  - REQ-054.2: The README lists setup, every npm command, and how to install the app on a Mac and on an iPhone.
- Fit criterion: Files exist with that content.
- Rationale: Public repo, all rights reserved (Q-32).
- Source: Q-32; confirmed Q-38
- Depends on: none

### REQ-055: App icons and manifest assets
- Type: Interface
- Area: Operations
- Priority: Should
- Status: Confirmed
- Statement: The app shall ship icon files generated from the LimitFlash logo for every size the manifest and Apple touch icon name.
- Clauses:
  - REQ-055.1: Icons exist at 180, 192 and 512 px, plus a maskable 512 px icon.
- Fit criterion: Build test checks each file and size.
- Rationale: Installable on both devices (REQ-011).
- Source: proposed-by-Claude; confirmed Q-38
- Depends on: REQ-050

### REQ-056: Chart refresh tool
- Type: Functional
- Area: Operations
- Priority: Could
- Status: Confirmed
- Statement: When the developer runs the chart refresh command with a path to TLH Trainer, the tool shall copy the full-ring chart and update the manifest.
- Clauses:
  - REQ-056.1: `npm run chart:refresh -- <path>` copies the file and writes its version and SHA-256 to the manifest.
  - REQ-056.2: The command fails with a message when the file's format is not `tlh-preflop-chart` version 1.
- Fit criterion: Tooling test with a temp copy.
- Rationale: Keeps the copy in step with TLH Trainer (R-2).
- Source: proposed-by-Claude; confirmed Q-38
- Depends on: REQ-001

## Definition of Done (applies to every story)
- All acceptance criteria are met and covered by automated tests (unit, property or e2e) that pass in CI.
- Lint, typecheck and Prettier pass with zero warnings [REQ-048.4]
- Pure-module coverage stays ≥ 90% lines and overall ≥ 70% [REQ-048.2]
- Every new or changed screen passes the axe scan with zero violations [REQ-046.1]
- Every new or changed screen and screen state is registered in the shared layout sweep, which checks no horizontal scroll at widths 320, 375, 768, 1024 and 1440 px and that a drill card fits 375 × 667; no story adds its own e2e for these checks [REQ-047.2]
- Every new or changed control (answer buttons, Continue, summary and resume actions included) measures at least 44 × 44 CSS px in the shared layout sweep [REQ-046.4]
- No new request to another origin is added [REQ-049.1]
- README or docs updated when a command, setting or behaviour visible to the user changes.

## Out of scope
- 6-max and heads-up charts (later release).
- Post-flop decisions, full hands and bots.
- Accounts, servers, cloud sync and moving progress between devices (Q-13).
- No-limit, tournaments and stack-depth play.
- 10-handed tables and the 5 spots unreachable at 9 seats (Q-29, Q-42a).
- Onboarding aimed at other users (Q-19).

## Waiting room (deferred)
- "Which hand is stronger?" comparison cards.
- Export/import of progress.
- Daily goal and streaks.
- A shared chart package used by both LimitFlash and TLH Trainer.

## Assumptions
| ID | Assumption | Impact if wrong | Owner |
|---|---|---|---|
| A-1 | TLH Trainer's full-ring chart is sound enough to teach as correct long-term play. | Drills teach mistakes. | User |
| A-2 | The tier rules in REQ-004 produce tiers the user accepts as plain-English strength classes (6/14/21/32/96). | Basic mode feels wrong. | User |
| A-3 | iPhone Safari keeps an installed PWA's IndexedDB data during active use. | Progress lost on the phone. | Claude |
| A-4 | Every spot's answer depends only on seat and situation, not on the number of limpers or callers. | Concrete stories could imply a different answer than the chart. | Claude |

## TBD register
| ID | Question | Owner | Blocking? |
|---|---|---|---|

## Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 1.0 | 2026-12-05 | Initial baseline: 49 requirements, 193 clauses | User (G2) |
| 1.1 | 2026-12-05 | REQ-003 raised to Must; REQ-011.4 placeholder icons; REQ-042.4 deck id on answers; new REQ-057 deck record (Weaver questions, Q-41) | User |
| 1.6 | 2026-12-05 | Lean CI: REQ-047.1 limits the full browser × viewport matrix to the smoke spec and layout sweep; DoD width and 44 px checks run in the shared sweep (Q-46) | User |
| 1.5 | 2026-12-05 | Lesson 5 title "Facing a raise" (Q-45b); DoD widens scroll check to 320-1440 px and adds 44 px touch targets (judge round 3) | User |
| 1.4 | 2026-12-05 | Judge round 1 user items (Q-44): REQ-010.5, 020.5, 021.7, 023.6, 023.7, 030.8, 030.9, 043.7 | User |
| 1.3 | 2026-12-05 | REQ-014.3: lesson practice cards count for scheduling only, not accuracy, levels, mastery, rank or totals (Weaver question, Q-43) | User |
| 1.2 | 2026-12-05 | 47 drillable spots (UTG+1 raise-and-calls and re-raise-not-mine unreachable at 9 seats); REQ-017.2 SB completion counts as a BB limper; REQ-017.7/.8 no limpers before a blind-defence raise (Weaver questions, Q-42) | User |
| 1.1 (editorial) | 2026-12-05 | Glossary cross-references corrected (REQ-017, 019, 031, 024); no clause changed | Claude (editorial) |
