# Requirements traceability matrix

Clauses covered: 207/207

| Clause | Requirement text | Covered by |
|---|---|---|
| REQ-001.1 | The bundled chart file is a byte-for-byte copy of `limitholdem/src/advice/charts/full-ring.json` (format `tlh-preflop-chart`, version 1), with its source path, version and SHA-256 recorded in a manifest next to it. | TASK-1.2#AC1 |
| REQ-001.2 | An automated test fails when the bundled file's SHA-256 differs from the manifest value. | TASK-1.2#AC2 |
| REQ-001.3 | Reading a cell for any spot and hand class returns its action (fold, call or raise), its borderline flag and its alternative action (or none). | TASK-1.2#AC3 |
| REQ-001.4 | A cell written `X*/Y` in the chart grid reads as action X, borderline, alternative Y; a cell written `X` reads as action X, not borderline, no alternative. | TASK-1.2#AC4, TASK-1.2#AC5 |
| REQ-001.5 | Reading the chart makes no network request. | TASK-1.2#AC6 |
| REQ-002.1 | The table has exactly nine seats, named in preflop acting order UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB. | TASK-1.6#AC1 |
| REQ-002.2 | The drillable spots are the 52 chart spots minus UTG raise, UTG raise-and-calls, UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine. | TASK-1.6#AC2 |
| REQ-002.3 | Over 10,000 generated Advanced cards, no card uses one of the 5 excluded spots. | TASK-1.6#AC3, TASK-5.7#AC3 |
| REQ-003.1 | UTG and UTG+1 are Early; MP, LJ and HJ are Middle; CO and BTN are Late; SB and BB are Blinds. | TASK-1.10#AC1 |
| REQ-003.2 | A seat is shown as "<seat> (<group>)", for example "UTG+1 (Early)". | TASK-1.10#AC2, TASK-5.8#AC7, TASK-5.8#AC8, TASK-6.3#AC1, TASK-6.3#AC2 |
| REQ-004.1 | Premium = the hand's action is raise in the UTG+1 raise spot. | TASK-1.3#AC1, TASK-1.3#AC6 |
| REQ-004.2 | Strong = not Premium, and the hand's action is raise in the UTG unopened spot. | TASK-1.3#AC2, TASK-1.3#AC6 |
| REQ-004.3 | Playable = not Premium or Strong, and the hand's action is raise in the HJ unopened spot. | TASK-1.3#AC3, TASK-1.3#AC6 |
| REQ-004.4 | Speculative = none of the above, and the hand's action is call or raise in the CO unopened spot, the BTN unopened spot, or any limpers spot from UTG+1 to BTN. | TASK-1.3#AC4, TASK-1.3#AC6 |
| REQ-004.5 | Trash = every other hand class. | TASK-1.3#AC5, TASK-1.3#AC6 |
| REQ-004.6 | For chart version 1 the tier counts are Premium 6, Strong 14, Playable 21, Speculative 32, Trash 96. | TASK-1.3#AC6 |
| REQ-004.7 | A boundary hand is a hand class whose cell is borderline in at least one tier-setting spot named in REQ-004.1–REQ-004.4. | TASK-1.4#AC1 |
| REQ-004.8 | Every tier has a one-line definition shown wherever tiers are taught: Premium "re-raises even an early raise", Strong "opens from under the gun", Playable "opens from the middle seats", Speculative "plays only from late seats or behind limpers", Trash "folds everywhere". | TASK-1.3#AC7, TASK-3.1#AC8, TASK-8.4#AC3 |
| REQ-005.1 | In the BB limpers spot the answers are Check and Raise. | TASK-1.7#AC1, TASK-1.7#AC5, TASK-5.10#AC1 |
| REQ-005.2 | In every other drillable spot the answers are Fold, Call and Raise. | TASK-1.7#AC2, TASK-1.7#AC5, TASK-5.10#AC2 |
| REQ-005.3 | In the BB limpers spot the chart's call action is shown and graded as Check. | TASK-1.7#AC3, TASK-1.7#AC4, TASK-1.7#AC5, TASK-1.8#AC6, TASK-8.1#AC6, TASK-5.10#AC3, TASK-6.3#AC3, TASK-6.5#AC4, TASK-8.2#AC3 |
| REQ-005.4 | Answers appear in the order Fold, Check or Call, Raise. | TASK-1.7#AC1, TASK-1.7#AC2, TASK-5.10#AC1, TASK-5.10#AC2 |
| REQ-006.1 | The answer equal to the cell's action is Correct. | TASK-1.8#AC1, TASK-1.8#AC7 |
| REQ-006.2 | The answer equal to a borderline cell's alternative is Acceptable. | TASK-1.8#AC2, TASK-1.8#AC7 |
| REQ-006.3 | Every other answer is Wrong. | TASK-1.8#AC3, TASK-1.8#AC7 |
| REQ-006.4 | A Wrong answer is Major when the cell's action is raise and the answer is Fold. | TASK-1.8#AC4, TASK-1.8#AC7 |
| REQ-006.5 | A Wrong answer is Major when the hand's tier is Trash and the answer is Call or Raise. | TASK-1.8#AC5, TASK-1.8#AC6, TASK-1.8#AC7 |
| REQ-006.6 | A Check is never Major. | TASK-1.8#AC6, TASK-1.8#AC7, TASK-1.8#AC8 |
| REQ-007.1 | The hand's tier is Correct. | TASK-1.4#AC2, TASK-1.4#AC7 |
| REQ-007.2 | A tier one step away is Acceptable when the hand is a boundary hand. | TASK-1.4#AC3, TASK-1.4#AC4, TASK-1.4#AC7 |
| REQ-007.3 | A tier one step away is Wrong when the hand is not a boundary hand. | TASK-1.4#AC5, TASK-1.4#AC7, TASK-4.1#AC7 |
| REQ-007.4 | A tier two or more steps away is Wrong and Major. | TASK-1.4#AC6, TASK-1.4#AC7 |
| REQ-008.1 | A timed-out card is recorded as Wrong, not Major, with the answer "Time-out". | TASK-1.9#AC5, TASK-1.9#AC6, TASK-10.4#AC4, TASK-10.4#AC5 |
| REQ-008.2 | The feedback for a timed-out card shows "Time's up" and the chart answer. | TASK-6.8#AC1, TASK-6.8#AC2 |
| REQ-009.1 | Accuracy is shown as a percentage with one decimal place. | TASK-1.11#AC1, TASK-1.11#AC2 |
| REQ-009.2 | Time-outs count as answered Wrong cards. | TASK-1.11#AC3 |
| REQ-009.3 | Wherever accuracy is shown, the Acceptable count is shown next to it. | TASK-1.11#AC1, TASK-1.11#AC5 |
| REQ-009.4 | An accuracy over zero answered cards is shown as "—". | TASK-1.11#AC4 |
| REQ-010.1 | Home has the entries Learn, Basic drill, Advanced drill, Focus drill, Chart, Progress and Settings. | TASK-2.1#AC1, TASK-2.1#AC2, TASK-4.1#AC8, TASK-2.9#AC1, TASK-2.9#AC2, TASK-2.9#AC3, TASK-2.9#AC4, TASK-3.1#AC1, TASK-5.8#AC1, TASK-8.1#AC8, TASK-9.1#AC1, TASK-10.2#AC1, TASK-10.7#AC1 |
| REQ-010.2 | Home shows the current rank. | TASK-9.7#AC1, TASK-9.7#AC2, TASK-9.7#AC3, TASK-9.7#AC4, TASK-9.8#AC5 |
| REQ-010.3 | While an unfinished deck exists, Home shows "Resume deck" with its mode and cards remaining. | TASK-7.6#AC1, TASK-7.6#AC4, TASK-7.12#AC5 |
| REQ-010.4 | While no lesson is completed and no card is answered, Home marks Learn "Start here". | TASK-3.5#AC1, TASK-3.5#AC2, TASK-3.5#AC4, TASK-3.5#AC5, TASK-3.9#AC3 |
| REQ-010.5 | "Start here" disappears once any card is answered, lesson practice cards included. | TASK-3.5#AC2, TASK-3.5#AC3, TASK-3.5#AC5 |
| REQ-011.1 | The web app manifest names the app "LimitFlash", sets display standalone and provides icons at 192 and 512 px plus an Apple touch icon at 180 px. | TASK-2.3#AC1, TASK-2.3#AC3 |
| REQ-011.2 | Chrome on macOS offers Install for the deployed site. | TASK-2.3#DoD1 |
| REQ-011.3 | Safari on macOS adds the site with File > Add to Dock, and Safari on iOS with Share > Add to Home Screen; both open without browser controls. | TASK-2.3#DoD2, TASK-2.3#DoD3 |
| REQ-011.4 | Until the REQ-055 logo icons exist, placeholder icons (the text "LF" on the app colour) are present at 180, 192 and 512 px so the app installs. | TASK-2.3#AC2 |
| REQ-012.1 | The lessons, in order, are: 1 Hand tiers, 2 Position and seat groups, 3 Folded to you, 4 Behind limpers, 5 Facing a raise (its practice cards use raise and raise-and-calls spots), 6 Re-raises, 7 Playing the blinds. | TASK-3.1#AC2, TASK-3.6#AC1, TASK-3.8#AC1 |
| REQ-012.2 | Each lesson has 3 to 6 pages of text, each page at most 120 words, and at least one chart example per lesson. | TASK-3.1#AC2, TASK-3.1#AC6, TASK-3.1#AC7, TASK-3.6#AC2, TASK-3.7#AC1, TASK-3.8#AC2 |
| REQ-012.3 | Each lesson ends with 5 practice cards drawn from its own scope (lesson 1: Basic cards; lessons 2 and 3: Advanced unopened cards; lessons 4–7: Advanced cards in that lesson's situations). | TASK-3.2#AC1, TASK-3.2#AC2, TASK-3.2#AC6, TASK-3.6#AC3, TASK-3.6#AC4, TASK-3.7#AC2, TASK-3.7#AC3, TASK-3.7#AC4, TASK-3.8#AC3, TASK-3.8#AC4, TASK-3.8#AC5 |
| REQ-012.4 | Finishing a lesson's practice cards marks the lesson completed with a tick on the Learn screen. | TASK-3.3#AC1, TASK-3.3#AC2, TASK-3.3#AC3, TASK-3.3#AC4, TASK-3.3#AC5, TASK-3.4#AC3, TASK-3.6#AC6, TASK-3.8#AC5 |
| REQ-012.5 | A lesson can be reopened and replayed at any time. | TASK-3.4#AC1, TASK-3.4#AC2, TASK-3.4#AC3, TASK-3.4#AC4, TASK-3.4#AC5 |
| REQ-013.1 | Lesson text is stored as data with each chart example written as a structured reference (seat, situation, hand class) and not as free text. | TASK-3.1#AC3, TASK-3.6#AC2, TASK-3.7#AC1, TASK-3.8#AC2 |
| REQ-013.2 | An automated test resolves every structured example against the chart and fails when a stated action or tier differs. | TASK-3.1#AC4, TASK-3.1#AC5, TASK-3.6#AC2, TASK-3.7#AC1, TASK-3.8#AC2 |
| REQ-014.1 | Basic, Advanced and Focus drills open on a fresh install with no lesson completed. | TASK-3.9#AC1, TASK-3.9#AC2, TASK-3.9#AC3, TASK-3.10#AC1, TASK-3.10#AC2 |
| REQ-014.2 | Lesson practice cards are graded, recorded and scheduled like drill cards. | TASK-3.2#AC3, TASK-3.2#AC4, TASK-3.2#AC5, TASK-3.4#AC2, TASK-3.6#AC5, TASK-3.7#AC5, TASK-3.8#AC5, TASK-3.12#AC4 |
| REQ-014.3 | Lesson practice cards are left out of accuracy figures, level unlocks, mastery, rank and the cards-answered total; a lesson card answered Wrong still counts toward missed-card recall when it is next reviewed in a drill. | TASK-3.12#AC1, TASK-3.12#AC2, TASK-3.12#AC3, TASK-3.12#AC4 |
| REQ-015.1 | The two cards are a concrete deal of the card's hand class with suits chosen at random (two suits differ for offsuit and pairs, match for suited). | TASK-4.1#AC1, TASK-4.1#AC2, TASK-4.1#AC3, TASK-4.2#AC2 |
| REQ-015.2 | The answers are Premium, Strong, Playable, Speculative and Trash, in that order. | TASK-4.1#AC4 |
| REQ-015.3 | No seat or table is shown. | TASK-4.1#AC6 |
| REQ-015.4 | The Basic card set is the 169 hand classes. | TASK-4.2#AC1, TASK-4.2#AC3 |
| REQ-016.1 | The card shows the two hole cards as a concrete deal of the hand class (REQ-015.1 suit rules). | TASK-5.8#AC4, TASK-5.8#AC5 |
| REQ-016.2 | The card shows a 9-seat table diagram with the user's seat highlighted, the dealer button on BTN and the blinds posted. | TASK-5.8#AC6 |
| REQ-016.3 | The card shows the user's seat as "<seat> (<group>)". | TASK-5.8#AC7, TASK-5.8#AC8 |
| REQ-016.4 | Each prior action appears on its seat in the diagram (fold, limp, call, raise, re-raise) and as one line of text, for example "MP limps, HJ limps. You're on the CO." | TASK-5.9#AC1, TASK-5.9#AC2, TASK-5.9#AC3, TASK-5.9#AC4, TASK-5.9#AC5, TASK-5.9#AC6, TASK-5.9#AC7, TASK-5.2#AC5, TASK-5.3#AC5, TASK-5.4#AC4, TASK-5.5#AC5 |
| REQ-016.5 | The answer buttons are those of REQ-005. | TASK-5.10#AC1, TASK-5.10#AC2, TASK-5.10#AC3 |
| REQ-017.1 | unopened: every seat before the user folds. | TASK-5.8#AC2, TASK-5.8#AC3 |
| REQ-017.2 | limpers: 1 to 3 seats before the user call the big blind, no seat raises, the rest fold; for BB, an SB completion counts as one of the 1 to 3 limpers, so the SB alone completing is a valid limpers card. | TASK-5.4#AC1, TASK-5.4#AC2, TASK-5.4#AC3, TASK-5.4#AC4 |
| REQ-017.3 | raise: exactly one seat before the user raises, no seat between the raiser and the user calls, and no seat re-raises; seats before the raiser fold or limp. | TASK-5.2#AC1, TASK-5.2#AC2, TASK-5.2#AC4, TASK-5.2#AC5 |
| REQ-017.4 | raise-and-calls: exactly one raise, then 1 to 2 seats call before the user. | TASK-5.2#AC3, TASK-5.2#AC4, TASK-5.2#AC5 |
| REQ-017.5 | re-raise: for UTG to SB, the user raised first in, one later seat re-raised, the rest folded, and the action is back on the user; for BB, 1 to 3 seats limped, the user raised, one limper re-raised, the other limpers folded, and the action is back on the user. | TASK-5.3#AC1, TASK-5.3#AC2, TASK-5.3#AC4, TASK-5.3#AC5 |
| REQ-017.6 | re-raise-not-mine: one seat before the user raised and a later seat before the user re-raised; the user has not acted. | TASK-5.3#AC3, TASK-5.3#AC4, TASK-5.3#AC5 |
| REQ-017.7 | blind-defence-early: the user is SB or BB facing a single raise from UTG, UTG+1, MP or LJ; every other seat before the user folds (no limpers, no callers). | TASK-5.5#AC1, TASK-5.5#AC4, TASK-5.5#AC5 |
| REQ-017.8 | blind-defence: the user is SB or BB facing a single raise from HJ, CO, BTN or (for BB) SB; every other seat before the user folds (no limpers, no callers). | TASK-5.5#AC2, TASK-5.5#AC3, TASK-5.5#AC4, TASK-5.5#AC5 |
| REQ-017.9 | A classifier with the same rules as TLH Trainer's `situationOf` returns the card's situation for every generated prior action. | TASK-5.1#AC1, TASK-5.1#AC2, TASK-5.1#AC3, TASK-5.1#AC4, TASK-5.1#AC5, TASK-5.1#AC6, TASK-5.8#AC3, TASK-5.2#AC4, TASK-5.3#AC4, TASK-5.4#AC3, TASK-5.5#AC4 |
| REQ-018.1 | For UTG to BTN and SB, the hand's action is raise in that seat's unopened spot. | TASK-5.11#AC1, TASK-5.11#AC3, TASK-7.11#AC6 |
| REQ-018.2 | For BB, the hand's action is raise in the BB limpers spot. | TASK-5.11#AC2, TASK-7.11#AC6 |
| REQ-019.1 | Level 1 is unopened; 2 limpers; 3 raise; 4 raise-and-calls; 5 re-raise and re-raise-not-mine; 6 blind-defence-early and blind-defence. | TASK-5.6#AC1, TASK-5.7#AC1, TASK-5.7#AC2, TASK-5.7#AC3, TASK-5.7#AC4 |
| REQ-019.2 | Level 1 is unlocked on a fresh install. | TASK-5.6#AC2, TASK-5.6#AC7, TASK-5.7#AC1 |
| REQ-019.3 | When accuracy over the last 50 answered cards in the newest unlocked level reaches 90.0% or more, the next level unlocks. | TASK-5.6#AC3, TASK-5.6#AC4, TASK-5.7#AC4, TASK-7.5#AC8 |
| REQ-019.4 | With fewer than 50 answered cards in the newest level, no level unlocks. | TASK-5.6#AC5 |
| REQ-019.5 | An unlocked level never locks again, except after a progress reset. | TASK-5.6#AC6, TASK-5.6#AC7 |
| REQ-019.6 | When a level unlocks, the feedback or summary shows "Level <n> unlocked: <situations>". | TASK-7.8#AC1, TASK-7.8#AC2, TASK-7.8#AC3, TASK-7.8#AC4 |
| REQ-020.1 | The user chooses a seat group (Any, Early, Middle, Late, Blinds) and a level (Any unlocked level, or one unlocked level). | TASK-10.7#AC2, TASK-10.7#AC3, TASK-10.1#AC1, TASK-10.1#AC2, TASK-10.1#AC3, TASK-10.1#AC4 |
| REQ-020.2 | Locked levels are shown disabled. | TASK-10.6#AC1, TASK-10.6#AC5, TASK-10.6#AC6 |
| REQ-020.3 | A combination with no drillable spot (for example Early with level 6) is disabled with the note "No spots". | TASK-10.6#AC2, TASK-10.6#AC3, TASK-10.6#AC4, TASK-10.6#AC5, TASK-10.6#AC6, TASK-10.6#AC7 |
| REQ-020.4 | Focus cards count toward accuracy, levels, mastery and rank as Advanced cards. | TASK-9.11#AC1, TASK-9.11#AC2, TASK-9.11#AC3, TASK-9.11#AC4, TASK-9.11#AC5, TASK-9.11#AC6 |
| REQ-020.5 | A combination that is both locked and has no drillable spot shows "No spots", disabled. | TASK-10.6#AC5 |
| REQ-021.1 | The grade shows as text (Correct, Acceptable, Wrong) with a colour and an icon, and "Major" appears next to a Major Wrong. | TASK-6.1#AC1, TASK-6.1#AC2, TASK-6.1#AC3, TASK-6.1#AC8, TASK-6.2#AC1, TASK-6.2#AC2, TASK-6.2#AC3, TASK-6.2#AC4 |
| REQ-021.2 | The feedback shows the user's answer and the chart answer; for a borderline cell it also shows the alternative as "also OK". | TASK-6.1#AC1, TASK-6.1#AC2, TASK-6.1#AC3, TASK-6.5#AC1, TASK-6.5#AC2, TASK-6.5#AC3, TASK-6.5#AC4 |
| REQ-021.3 | The feedback shows one reason sentence of at most 200 characters (REQ-022). | TASK-6.3#AC4, TASK-6.3#AC5, TASK-6.6#AC1, TASK-6.6#AC4 |
| REQ-021.4 | An Advanced card's feedback shows the spot's 13×13 grid with the hand's cell highlighted. | TASK-6.4#AC1, TASK-6.4#AC2, TASK-6.4#AC3, TASK-6.4#DoD1 |
| REQ-021.5 | A Basic card's feedback shows the 13×13 tier grid with the hand's cell highlighted. | TASK-6.7#AC1, TASK-6.7#AC2, TASK-6.7#DoD1 |
| REQ-021.6 | The next card appears only when the user taps Continue (or anywhere on the feedback), or presses Enter or Space on a keyboard. | TASK-6.1#AC4, TASK-6.1#AC5, TASK-6.1#AC6, TASK-6.1#AC7, TASK-6.1#AC8, TASK-6.2#AC6 |
| REQ-021.7 | Basic feedback for a boundary hand shows only the picked tier and the hand's tier; no "also OK" tier is shown. | TASK-6.1#AC3 |
| REQ-022.1 | An Advanced reason names the situation, the seat, the chart action and the hand in words, for example "Facing a raise in a middle seat, re-raise with ace-king suited." | TASK-6.3#AC1, TASK-6.3#AC2, TASK-6.3#AC3 |
| REQ-022.2 | A Basic reason names the tier and its REQ-004.8 definition, for example "Strong: opens from under the gun." | TASK-6.6#AC1, TASK-6.6#AC2, TASK-6.6#AC3 |
| REQ-022.3 | Every template fills without empty slots for all 47 × 169 Advanced cells and 169 Basic cards. | TASK-6.3#AC4, TASK-6.6#AC4 |
| REQ-023.1 | The deck size is the Settings value: 10, 20 (default), 30 or 50 cards. | TASK-7.3#AC1, TASK-7.3#AC6, TASK-7.13#AC1, TASK-7.13#AC2, TASK-7.13#AC3, TASK-7.13#AC4 |
| REQ-023.2 | A progress indicator shows "<answered> / <total>", where total is the deck size plus the extra cards added so far. | TASK-7.3#AC1, TASK-7.3#AC2, TASK-7.5#AC1, TASK-7.13#AC4 |
| REQ-023.3 | An "End deck" control ends the deck at once and shows the summary of the answered cards. | TASK-7.7#AC1, TASK-7.7#AC2, TASK-7.7#AC4 |
| REQ-023.4 | A card answered Wrong comes back once in the same deck after 3 other cards, as an extra retry card; a deck has at most 5 retry cards. | TASK-7.5#AC1, TASK-7.5#AC2, TASK-7.5#AC3, TASK-7.5#AC4, TASK-7.16#AC2 |
| REQ-023.5 | A retry card is graded and shown in the summary marked "Retry", and it does not change accuracy, mastery, levels, rank or the card's box. | TASK-7.5#AC5, TASK-7.5#AC6, TASK-7.5#AC7, TASK-7.5#AC8, TASK-7.5#DoD1 |
| REQ-023.6 | A card answered Wrong with fewer than 3 cards left in the deck gets its retry at the end of the deck. | TASK-7.5#AC2 |
| REQ-023.7 | Retry cards are left out of the summary's Correct, Acceptable, Wrong and Major counts, its median time and the cards-answered total, and are listed separately marked "Retry". | TASK-7.5#AC6, TASK-9.5#AC5 |
| REQ-024.1 | A card answered for the first time goes to box 2 if Correct, box 1 otherwise. | TASK-7.1#AC1, TASK-7.3#AC4, TASK-7.3#AC5 |
| REQ-024.2 | Correct moves a card up one box (at most box 5); Acceptable keeps its box; Wrong moves it to box 1. | TASK-7.1#AC2, TASK-7.1#AC3 |
| REQ-024.3 | A card is due again after: box 1 at once, box 2 after 1 day, box 3 after 3 days, box 4 after 7 days, box 5 after 21 days. | TASK-7.1#AC4, TASK-7.1#AC5, TASK-7.3#AC4, TASK-7.3#AC5 |
| REQ-024.4 | A card in Basic mode is a hand class; a card in Advanced mode is a hand class in a drillable spot. | TASK-7.1#AC6 |
| REQ-024.5 | Scheduling uses the device clock; a clock moved backwards makes no card due earlier than it was. | TASK-7.1#AC7, TASK-7.1#AC8 |
| REQ-025.1 | Due cards of the deck's mode, oldest due first, fill up to 60% of the deck (rounded down); for Advanced and Focus decks only cards in unlocked levels that pass the Focus filter count. | TASK-7.2#AC1, TASK-7.2#AC2, TASK-7.2#AC3, TASK-7.3#AC3, TASK-7.13#AC2, TASK-7.12#AC1 |
| REQ-025.2 | New cards fill the rest; when new cards run out, cards due soonest fill the remainder. | TASK-7.2#AC1, TASK-7.2#AC2, TASK-7.2#AC4, TASK-7.3#AC3 |
| REQ-025.3 | No card appears twice in a deck except a REQ-023.4 extra card. | TASK-7.2#AC5, TASK-7.2#AC6 |
| REQ-025.4 | Basic new cards are drawn uniformly from hand classes never answered. | TASK-7.2#AC4, TASK-7.2#AC5, TASK-7.2#AC8 |
| REQ-025.5 | Advanced new cards pick a drillable spot uniformly from the allowed levels (and Focus filter), then a hand class by REQ-026. | TASK-7.2#AC6, TASK-7.12#AC2 |
| REQ-025.6 | Deck building uses a seeded random source; the same seed and stored state give the same deck. | TASK-7.2#AC7 |
| REQ-026.1 | In a spot, an edge hand is one whose action is call or raise, or whose tier is the weakest tier the spot plays or one tier weaker. | TASK-7.11#AC1, TASK-7.11#AC2 |
| REQ-026.2 | Every other hand in the spot is an obvious fold. | TASK-7.11#AC1, TASK-7.11#AC2 |
| REQ-026.3 | Obvious folds make up at most 20% (rounded down) of the new Advanced cards in a deck. | TASK-7.11#AC3, TASK-7.11#AC4 |
| REQ-026.4 | Edge hands are drawn uniformly within the spot. | TASK-7.11#AC5 |
| REQ-027.1 | The summary shows accuracy, counts of Correct, Acceptable, Wrong and Major, and the median answer time in seconds with one decimal place. | TASK-7.4#AC1, TASK-7.4#AC2, TASK-7.4#AC5, TASK-7.5#AC6 |
| REQ-027.2 | The summary lists every Wrong card with the hand, the spot (Advanced), the user's answer and the chart answer. | TASK-7.4#AC3, TASK-7.4#AC4, TASK-7.4#AC5 |
| REQ-027.3 | The summary names any level unlocked and any rank change during the deck. | TASK-7.8#AC2, TASK-9.10#AC1, TASK-9.10#AC2, TASK-9.10#AC3, TASK-9.10#AC4, TASK-9.10#AC5 |
| REQ-027.4 | The summary offers "Another deck" (same mode and filter) and "Home". | TASK-7.4#AC6, TASK-7.12#AC4 |
| REQ-028.1 | Each answer is saved before its feedback is shown. | TASK-7.15#AC2, TASK-7.15#AC3, TASK-7.6#AC2 |
| REQ-028.2 | "Resume deck" on Home continues with the next unanswered card of the same deck. | TASK-7.6#AC2, TASK-7.6#AC3, TASK-7.6#AC5 |
| REQ-028.3 | Starting a new deck while one is unfinished asks "Discard the unfinished deck?"; on Yes the unfinished deck ends without a summary and its answers stay recorded. | TASK-7.9#AC1, TASK-7.9#AC2, TASK-7.9#AC4, TASK-7.9#AC5 |
| REQ-029.1 | The user picks a seat and a situation; only drillable spots can be picked. | TASK-8.1#AC1, TASK-8.1#AC2, TASK-8.1#AC3 |
| REQ-029.2 | Each cell shows its hand class and action letter (R, C, F; K for check in BB limpers) on a colour per action, with a mark on borderline cells. | TASK-8.1#AC4, TASK-8.1#AC5, TASK-8.1#AC6, TASK-8.1#AC7 |
| REQ-029.3 | Tapping a cell shows the hand, the action, the alternative (if any) and its tier. | TASK-8.2#AC1, TASK-8.2#AC2, TASK-8.2#AC3, TASK-8.2#AC4, TASK-8.2#AC5 |
| REQ-029.4 | The spot's chart justification text appears under the grid. | TASK-8.3#AC1, TASK-8.3#AC2, TASK-8.3#AC3 |
| REQ-029.5 | A "Tiers" view shows the 169 hands coloured by tier with the tier legend and definitions. | TASK-8.4#AC1, TASK-8.4#AC2, TASK-8.4#AC3, TASK-8.4#AC4, TASK-8.4#AC5 |
| REQ-030.1 | Mastery for a category is the accuracy over its last 50 answered cards (or all, if fewer), shown with the number of cards it is based on. | TASK-9.1#AC3, TASK-9.1#AC4, TASK-9.1#AC5, TASK-9.1#AC7, TASK-9.1#DoD1 |
| REQ-030.2 | Categories are Basic, Advanced overall, each seat group and each level. | TASK-9.1#AC2, TASK-9.1#AC5, TASK-9.1#AC8 |
| REQ-030.3 | A category with fewer than 10 answered cards shows "Not enough cards yet". | TASK-9.1#AC2, TASK-9.1#AC5, TASK-9.1#AC6, TASK-9.1#DoD1 |
| REQ-030.4 | A line chart shows the accuracy of each of the last 30 decks. | TASK-9.5#AC1, TASK-9.5#AC2, TASK-9.5#AC3, TASK-9.5#AC4, TASK-9.5#AC6 |
| REQ-030.5 | Totals show cards answered and decks finished. | TASK-9.5#AC4, TASK-9.5#AC5, TASK-9.5#AC6 |
| REQ-030.6 | The screen states "Progress is stored on this device only." | TASK-9.1#AC2 |
| REQ-030.7 | The screen shows "Missed-card recall": accuracy on the first scheduled review of each card after it was answered Wrong, excluding retry cards, with the number of reviews it is based on. | TASK-9.4#AC1, TASK-9.4#AC2, TASK-9.4#AC3, TASK-9.4#AC4, TASK-9.4#AC5, TASK-9.4#AC6, TASK-9.4#AC8 |
| REQ-030.8 | The screen shows the warning text "Safari can clear this data when the app goes unopened for weeks." | TASK-9.1#AC2 |
| REQ-030.9 | Missed-card recall is shown with its 80% target and marked "Target met" or "Below target". | TASK-9.4#AC7 |
| REQ-031.1 | Novice: no rule (starting rank). | TASK-9.2#AC1, TASK-9.8#AC6 |
| REQ-031.2 | Apprentice: accuracy ≥ 85.0% over the last 100 Basic cards, with at least 100 Basic cards answered. | TASK-9.2#AC2, TASK-9.2#AC3, TASK-9.2#AC4, TASK-9.2#AC5, TASK-9.2#AC6, TASK-9.2#DoD1 |
| REQ-031.3 | Regular: Apprentice met, levels 1–3 unlocked, and accuracy ≥ 85.0% over the last 100 Advanced cards. | TASK-9.2#AC7, TASK-9.2#AC8, TASK-9.2#DoD1 |
| REQ-031.4 | Solid: Regular met, all 6 levels unlocked, and accuracy ≥ 90.0% over the last 200 Advanced cards. | TASK-9.3#AC1, TASK-9.3#AC2, TASK-9.3#DoD1 |
| REQ-031.5 | Casino-ready: Solid met, accuracy ≥ 95.0% over the last 200 Advanced cards, each of the 8 drillable situations appears in those 200 cards, and no Major error in the last 100 Advanced cards. | TASK-9.3#AC3, TASK-9.3#AC4, TASK-9.3#AC5, TASK-9.3#AC6, TASK-9.3#DoD1 |
| REQ-031.6 | The current rank can drop when its rule stops being met; the highest rank ever reached is stored and shown beside it. | TASK-9.8#AC1, TASK-9.8#AC2, TASK-9.8#AC3, TASK-9.8#AC4, TASK-9.8#AC5, TASK-9.8#AC6 |
| REQ-031.7 | Progress shows, for the next rank, each condition with its current value. | TASK-9.9#AC1, TASK-9.9#AC2, TASK-9.9#AC3, TASK-9.9#AC4, TASK-9.9#AC5, TASK-9.9#AC6 |
| REQ-032.1 | Reset asks for confirmation naming what will be deleted; Cancel deletes nothing. | TASK-9.12#AC1, TASK-9.12#AC2, TASK-9.12#AC3 |
| REQ-032.2 | After reset, Home shows rank Novice, level 1 only, and "Start here" on Learn. | TASK-9.12#AC3, TASK-9.12#AC4, TASK-9.12#AC5, TASK-9.12#AC7 |
| REQ-032.3 | Settings values are kept after a reset. | TASK-9.12#AC6 |
| REQ-033.1 | Deck size: 10, 20, 30 or 50 (default 20). | TASK-10.2#AC2, TASK-10.2#AC3, TASK-10.2#AC5 |
| REQ-033.2 | Answer timer: Off (default), 3 s, 5 s or 10 s. | TASK-10.3#AC1, TASK-10.3#AC2, TASK-10.3#AC4, TASK-10.4#AC7, TASK-7.16#AC1 |
| REQ-033.3 | Settings survive closing the app. | TASK-10.2#AC4, TASK-10.3#AC3, TASK-10.3#AC4 |
| REQ-034.1 | The countdown starts when the card appears and shows whole seconds remaining. | TASK-10.4#AC1, TASK-10.4#AC2, TASK-10.4#AC7 |
| REQ-034.2 | At zero the card is graded by REQ-008. | TASK-10.4#AC3, TASK-10.4#AC4, TASK-10.4#AC5, TASK-10.4#AC6 |
| REQ-034.3 | The countdown pauses while the app is hidden and resumes when shown. | TASK-10.5#AC1, TASK-10.5#AC2, TASK-10.5#AC3 |
| REQ-034.4 | Lesson practice cards are never timed. | TASK-3.11#AC1, TASK-3.11#AC2, TASK-3.11#AC3, TASK-3.11#AC4 |
| REQ-042.1 | The record holds time, mode (Basic, Advanced, Focus, Lesson), hand class, concrete cards, spot (Advanced), the user's answer, grade, Major flag, answer time in ms and whether it timed out. | TASK-1.9#AC1, TASK-1.9#AC2, TASK-1.9#AC3, TASK-1.9#AC4, TASK-10.1#AC5 |
| REQ-042.2 | The record also holds the chart version used. | TASK-1.9#AC1 |
| REQ-042.3 | Records are kept until a progress reset. | TASK-2.5#AC1, TASK-2.5#AC5 |
| REQ-042.4 | The record holds the id of the deck or lesson it was answered in. | TASK-1.9#AC1, TASK-1.9#AC3, TASK-1.9#AC4, TASK-3.2#AC4, TASK-7.15#AC2, TASK-7.15#AC3, TASK-3.6#AC5 |
| REQ-043.1 | Stored data survives closing the app and restarting the device. | TASK-2.5#AC1, TASK-2.5#AC2, TASK-2.5#AC3 |
| REQ-043.2 | The app requests persistent storage (`navigator.storage.persist`) on first launch. | TASK-2.5#AC4 |
| REQ-043.3 | Stored data carries a schema version; on an app update with a newer schema the data is migrated without losing records. | TASK-2.6#AC1, TASK-2.6#AC2, TASK-2.6#AC3, TASK-2.6#AC4 |
| REQ-043.4 | If stored data cannot be read, then the app shows "Your progress couldn't be loaded" with a choice of Retry or Reset, and does not crash. | TASK-2.7#AC1, TASK-2.7#AC2, TASK-2.7#AC3 |
| REQ-043.5 | If storage is unavailable, then the app shows "Progress won't be saved on this device" and drills still work. | TASK-2.7#AC7, TASK-2.7#AC8 |
| REQ-043.6 | Progress is never sent off the device. | TASK-2.5#AC6 |
| REQ-043.7 | Reset on the "couldn't be loaded" message asks for confirmation naming what will be deleted; settings that can be read are kept, otherwise they return to defaults. | TASK-2.7#AC4, TASK-2.7#AC5, TASK-2.7#AC6 |
| REQ-057.1 | The deck record holds an id, mode (Basic, Advanced, Focus), the Focus filter (Focus decks), deck size, start time, end time and status (in progress, finished, discarded). | TASK-7.15#AC1, TASK-7.13#AC1, TASK-7.12#AC3 |
| REQ-057.2 | Ending a deck by its last card or by End deck sets status finished and the end time; discarding it sets status discarded. | TASK-7.4#AC7, TASK-7.7#AC3, TASK-7.9#AC3 |
| REQ-057.3 | Deck records are kept until a progress reset. | TASK-7.4#AC8 |
| REQ-044.1 | Measured over 50 cards in Playwright Chromium and WebKit by `npm run e2e:slow` on the developer's Mac: Continue-to-card p95 ≤ 100 ms. | TASK-7.14#AC1 |
| REQ-044.2 | Same run: answer-to-feedback p95 ≤ 100 ms. | TASK-7.14#AC2 |
| REQ-044.3 | CI runs the same measurement with a 500 ms p95 bound. | TASK-7.14#AC3 |
| REQ-045.1 | A service worker caches every asset the app needs on the first visit. | TASK-2.4#AC1, TASK-2.4#AC3, TASK-2.4#AC4 |
| REQ-045.2 | With the network off, Home is interactive within 2 s of launch (Playwright, cached). | TASK-2.4#AC2 |
| REQ-045.3 | With the network off, a full deck, a lesson, the chart viewer and Progress all work. | TASK-9.6#AC1, TASK-9.6#AC2, TASK-9.6#AC3, TASK-9.6#AC4, TASK-9.6#AC5, TASK-9.6#DoD1 |
| REQ-046.1 | An axe scan of every screen reports zero violations. | DoD-global#4, TASK-2.1#DoD1, TASK-2.9#AC5, TASK-2.13#AC1, TASK-2.13#AC2, TASK-2.13#AC3 |
| REQ-046.2 | Grades, actions and tiers are conveyed by text, not colour alone. | TASK-8.1#AC7, TASK-6.2#AC5, TASK-6.4#AC3, TASK-6.4#AC4, TASK-6.5#AC5, TASK-8.4#AC4, TASK-6.7#AC2, TASK-6.7#AC3 |
| REQ-046.3 | Every control works by keyboard on a Mac; answers have keyboard shortcuts shown on the buttons (F, C or K, R; 1–5 for tiers). | TASK-4.4#AC1, TASK-4.4#AC2, TASK-4.4#AC3, TASK-4.4#AC4, TASK-5.12#AC1, TASK-5.12#AC2, TASK-5.12#AC3, TASK-5.12#AC4 |
| REQ-046.4 | Touch targets are at least 44 × 44 CSS px. | DoD-global#8, TASK-2.12#AC1, TASK-2.12#AC2, TASK-2.12#AC3, TASK-2.12#AC4 |
| REQ-047.1 | The smoke spec and the shared layout sweep run in Chromium and WebKit at 375 × 667, 390 × 844 and 1280 × 800; every other e2e spec runs in Chromium and WebKit at 375 × 667. | TASK-1.1#AC4 |
| REQ-047.2 | No screen scrolls horizontally at widths 320–1440 px. | DoD-global#5, TASK-2.1#DoD1, TASK-2.9#AC4 |
| REQ-047.3 | A drill card fits a 375 × 667 viewport without vertical scrolling. | TASK-4.3#AC3, TASK-4.3#AC4, TASK-5.8#DoD1, TASK-5.10#DoD1, TASK-6.4#DoD2, TASK-6.7#DoD2 |
| REQ-048.1 | A lint rule fails when a pure module imports React, DOM APIs or storage code. | TASK-1.1#AC6 |
| REQ-048.2 | Line coverage is ≥ 90% in pure modules and ≥ 70% overall, enforced in CI. | DoD-global#3, TASK-1.1#AC7 |
| REQ-048.3 | Every random choice goes through a seeded random source. | TASK-1.5#AC1, TASK-1.5#AC2, TASK-1.5#AC3, TASK-4.1#AC5, TASK-4.2#AC4, TASK-5.7#AC5 |
| REQ-048.4 | TypeScript strict mode with no type errors; ESLint and Prettier report zero warnings. | DoD-global#2, TASK-1.1#AC5 |
| REQ-049.1 | No analytics, tracking, fonts or scripts from other origins. | DoD-global#6, TASK-2.1#DoD2, TASK-2.8#AC3, TASK-2.8#AC4, TASK-2.15#AC4 |
| REQ-049.2 | A Content Security Policy limits scripts, styles, images and connections to the app's origin. | TASK-2.8#AC1, TASK-2.8#AC2 |
| REQ-050.1 | Colours and type follow TLH Trainer's palette and font stack. | TASK-2.15#AC1, TASK-2.15#AC2, TASK-2.15#AC3, TASK-2.15#AC4 |
| REQ-050.2 | Playing cards are drawn in code with big corner indices, like TLH Trainer's cards. | TASK-4.3#AC1, TASK-4.3#AC2 |
| REQ-050.3 | The logo is a LimitFlash variant of the TLH Trainer logo, used for the app icons. | TASK-2.11#AC1, TASK-2.11#AC3, TASK-2.11#AC4 |
| REQ-050.4 | Motion is limited to card deal and feedback transitions of at most 200 ms, and is off when the system asks for reduced motion. | TASK-6.9#AC1, TASK-6.9#AC2, TASK-6.9#AC3 |
| REQ-051.1 | The deploy job runs only after lint, typecheck, unit tests and e2e pass on main. | TASK-2.2#AC1, TASK-2.2#AC2, TASK-2.2#AC3 |
| REQ-051.2 | The built app works under the Pages project path (for example `/limitflash/`). | TASK-2.2#AC4, TASK-2.2#AC5, TASK-2.3#AC3, TASK-2.4#AC4 |
| REQ-052.1 | Any failing check fails the run. | TASK-1.1#AC3, TASK-1.1#AC8 |
| REQ-052.2 | Each check runs locally with one npm command that exits non-zero on failure. | TASK-1.1#AC1, TASK-1.1#AC2 |
| REQ-053.1 | When the service worker finds a new version, Home shows "Update available" with a Reload button. | TASK-2.10#AC1, TASK-2.10#AC2, TASK-2.10#AC3 |
| REQ-053.2 | The app never reloads itself during a deck. | TASK-7.10#AC1, TASK-7.10#AC2 |
| REQ-053.3 | Data stored by the older version is kept (REQ-043.3). | TASK-2.10#AC4, TASK-2.10#AC5 |
| REQ-054.1 | A LICENSE file states copyright by the owner with all rights reserved and no licence granted. | TASK-2.14#AC1 |
| REQ-054.2 | The README lists setup, every npm command, and how to install the app on a Mac and on an iPhone. | TASK-2.14#AC2, TASK-2.14#AC3 |
| REQ-055.1 | Icons exist at 180, 192 and 512 px, plus a maskable 512 px icon. | TASK-2.11#AC2, TASK-2.11#AC3 |
| REQ-056.1 | `npm run chart:refresh -- <path>` copies the file and writes its version and SHA-256 to the manifest. | TASK-1.12#AC1 |
| REQ-056.2 | The command fails with a message when the file's format is not `tlh-preflop-chart` version 1. | TASK-1.12#AC2, TASK-1.12#AC3 |
