# Q&A log: LimitFlash

## Q-1 (Setup) Backlog.md location
Options: Init here (Recommended) / Move folder first / Don't init yet.
Answer: Init here. backlog init run in ~/Documents/claudeworkspaces/limitflash (git init too). iCloud-sync risk noted.

## Q-2 (Vision) Relation to TLH Trainer
Options: Standalone, reuse charts (Recommended) / A mode inside TLH Trainer / Standalone, fresh charts.
Answer: Standalone app, reusing TLH Trainer's chart data so the advice matches.

## Q-3 (Vision) Ranking system for Basic mode
Options: Tiers from our charts (Recommended) / Sklansky-Malmuth groups / Chen formula / Selectable in app.
Answer: Tiers derived from our charts (plain-English tiers from the chart hand order), so Basic and Advanced always agree.

## Q-4 (Vision) Platform
Options: Mac and iPhone (Recommended) / Mac only / iPhone first.
Answer: Mac and iPhone: statically hosted offline PWA.

## Q-5 (Vision) Table sizes
Options: Full ring first, 6-max too (Recommended) / Full ring only / Full ring, 6-max, heads-up.
Answer: Full ring only. 6-max and heads-up are out of scope for now.

## Q-6 (Vision) Answer scoring
Options: Correct / Acceptable / Wrong (Recommended) / Right or wrong only / Graded like the trainer.
Answer: Correct / Acceptable / Wrong: the chart action is Correct, a borderline alternative is Acceptable (partial credit), anything else is Wrong, and costly mistakes are flagged Major.

## Q-7 (Vision) Card selection
Options: Spaced repetition (Recommended) / Random weighted to mistakes / Pure random.
Answer: Spaced repetition.

## Q-8 (Vision) Tutorial shape
Options: Short lessons then quiz (Recommended) / Chart viewer only / Full course.
Answer: Short lessons, each ending in practice cards, plus a chart viewer for reference.

## Q-9 (Vision) Position display in Advanced mode
Options: Exact seat plus group (Recommended) / Groups only / Groups first, seats later.
Answer: Exact seat plus group, e.g. "UTG+1 (Early)", answered against that seat's chart, with a small table diagram.

## Q-10 (Vision) Situations dealt in Advanced mode
Options: All, unlocked by level (Recommended) / All from the start / Simple set only.
Answer: All situations, unlocked by level: folded to you, limpers, one raise, raise and callers, 3-bet and blind defence.

## Q-11 (Vision) Form of the player ranking
Options: Mastery % and readiness rank (Recommended) / Accuracy stats only / Points and streaks.
Answer: Mastery % per mode, position and situation, rolled up into a readiness rank (Novice ... Casino-ready) earned by sustained recent accuracy.

## Q-12 (Vision) Answer speed
Options: Optional timer (Recommended) / Always timed / Never timed.
Answer: Optional timer: untimed by default; a "Table speed" setting adds a countdown, and time-outs count as wrong.

## Q-13 (Vision) Progress across devices
Options: Export/import file (Recommended) / Separate per device / Cloud sync.
Answer: Separate per device. No transfer between Mac and iPhone.

## Q-14 (Vision) Session shape
Options: Short decks with a summary (Recommended) / Endless stream / Daily goal.
Answer: Short decks (default 20 cards, adjustable) followed by a summary; the user can keep going.

## Q-15 (Vision) Per-card feedback
Options: Grade, answer, reason and chart (Recommended) / Grade and answer only / Full explanation.
Answer: Grade, chart action, one-line plain-English reason, and the 13x13 chart with the hand highlighted; tap to advance.

## Q-16 (Vision) Definition of "Casino-ready"
Options: 95% on all full-ring spots (Recommended) / 90% accuracy / Speed and accuracy.
Answer: At least 95% Correct-or-Acceptable over the last 200 Advanced cards, covering every situation, with no Major errors in the last 100.

## Q-17 (Vision) Basic mode card question
Options: Pick the tier (Recommended) / Tier + "which is stronger?" / Play or fold.
Answer: Pick the tier: Premium / Strong / Playable / Speculative / Trash.

## Q-18 (Vision) Hosting
Options: Public repo + GitHub Pages (Recommended) / Private repo, paid Pages / Other host.
Answer: Public repo + GitHub Pages. Code public; progress stays on the device.

## Q-19 (Vision) Audience
Options: Just me (Recommended) / Me and friends.
Answer: Just the user.

## Q-20 (Vision) Look and feel
Options: TLH Trainer family (Recommended) / Fresh look.
Answer: TLH Trainer family: same calm modern style, big-index cards, sibling logo, mobile-first.

## Q-21 (Grading) Which Advanced Wrong answers are Major
Options: Costly direction only (Recommended) / Like TLH Trainer (every non-borderline Wrong) / No Major flag.
Answer: Costly direction only: Major = folding a hand the chart raises, or putting chips in (call/raise) with a Trash-tier hand. Raise-vs-call mix-ups are plain Wrong.

## Q-22 (Grading) Basic mode near-miss grading
Options: Adjacent = Acceptable at a boundary (Recommended) / Exact or Wrong / Adjacent always Acceptable.
Answer: Exact tier = Correct; one tier off = Acceptable only for a boundary hand (borderline in a tier-setting spot), else Wrong; two or more tiers off = Wrong and Major.

## Q-23 (Progress) Accuracy metric
Options: Correct + Acceptable share (Recommended) / Weighted score.
Answer: Accuracy = (Correct + Acceptable) / answered; Acceptable count shown separately.

## Q-24 (Advanced drill) New-card mix
Options: Focus near the decision edge (Recommended) / Real dealing frequency / Uniform over hand classes.
Answer: Focus near the decision edge: new cards mostly from hands the chart plays in that spot or within one tier of its range edge; obvious folds capped at 20% of a deck.

## Q-25 (Advanced drill) Level unlock rule
Options: 90% over last 50 at the level (Recommended) / 95% over last 50 / After finishing its lesson.
Answer: Next level unlocks at >= 90% accuracy over the last 50 cards in the newest unlocked level; earlier levels stay in the mix.

## Q-26 (Advanced drill) Focus drill
Options: Yes, a Focus drill (Recommended) / Yes, any situation / No.
Answer: Yes: pick a seat group and/or an unlocked situation; Focus cards count toward mastery and rank.

## Q-27 (Progress) Rank ladder and whether rank can drop
Options: Current rank can drop; best kept (Recommended) / Never drops / Change the ladder.
Answer: Ladder accepted as proposed (Novice, Apprentice, Regular, Solid, Casino-ready). Current rank can drop; best rank reached is kept and shown.

## Q-28 (Settings) Timer length
Options: Choice of 3, 5 or 10 s, default 5 (Recommended) / Fixed 5 s / Fixed 10 s.
Answer: Choice of 3, 5 or 10 s, default 5; time-out = Wrong (not Major), card scheduled sooner.

## Q-29 (Advanced drill) 10-handed-only spots
Options: 9-handed only, skip those 3 (Recommended) / 10-handed, keep all 52.
Answer: 9-handed only; the 3 unreachable UTG spots (raise, raise-and-calls, re-raise-not-mine) are never dealt. 49 drillable spots.

## Q-30 (Advanced drill) Presentation of prior action
Options: Concrete action on the table (Recommended) / Abstract label.
Answer: Concrete, randomised action shown on the table diagram, consistent with the situation.

## Q-31 (Decks) Interrupted deck
Options: Resume the deck (Recommended) / Deck ends.
Answer: Each answer is saved immediately; Home offers "Resume deck".

## Q-32 (Operations) Licence for the public repo
Options: MIT (Recommended) / All rights reserved / GPL-3.0.
Answer: All rights reserved.

## Q-33..Q-36 (Requirements review) Areas A-D
Areas: A Chart, tiers and grading (REQ-001..009); B Launch, Learn, Basic (REQ-010..015); C Advanced drill (REQ-016..020); D Feedback and decks (REQ-021..028).
Options per area: Confirm all / Edit some / Defer or reject some.
Answer: Confirm all, for each of the four areas (Q-33 A, Q-34 B, Q-35 C, Q-36 D).

## Q-37..Q-39 (Requirements review) Areas E-F, DoD, assumptions
Answer: Confirm all for Area E (REQ-029..034, Q-37) and Area F (REQ-042..056, Q-38); Definition of Done and assumptions A-1..A-4 confirmed (Q-39).

## Q-40 (Self-review: tester / developer / user)
Claude fixes shown to user: REQ-017.5 BB re-raise story (BB raised limpers, then re-raised); REQ-025.1 due cards honour levels and Focus filter; REQ-012.3 lessons 2-3 use unopened cards; REQ-011 fit criterion uses a manifest build test (Lighthouse has no installability check); REQ-023.2 progress counter includes retry cards.
- Q-40a Retry cards counting. Options: No, practice only (Recommended) / Yes, count it. Answer: No, practice only -> REQ-023.5.
- Q-40b Visible figure for G-3. Options: Add "Missed-card recall" (Recommended) / Measure only. Answer: Add it -> REQ-030.7.
- Q-40c 100 ms speed check placement (TLH TASK-1.20 lesson). Options: Local slow suite (Recommended) / Strict in CI. Answer: Local `npm run e2e:slow` at 100 ms; CI with 500 ms bound -> REQ-044.

## Q-41 (Weave, raised by Weaver MAP) Requirement gaps
- Q-41a REQ-016.3 (Must) needs REQ-003 (Should). Options: Make REQ-003 Must (Recommended) / Keep Should. Answer: REQ-003 -> Must.
- Q-41b Install (Must) needs icons (Should). Options: Placeholder icons in MVP (Recommended) / Make icons and logo Must. Answer: placeholder icons -> REQ-011.4.
- Q-41c Deck history needs deck identity. Options: Store a deck record (Recommended) / Deck id on answers only. Answer: deck record -> REQ-042.4, REQ-057.
Baseline bumped to v1.1.

## Q-42 (Weave, raised by Weaver E05) Prior-action generation gaps
- Q-42a UTG+1 raise-and-calls and UTG+1 re-raise-not-mine are unreachable at 9 seats. Options: Drop them, 47 spots (Recommended) / Keep 49 somehow. Answer: Drop -> REQ-002.2 (47 spots).
- Q-42b Does a lone SB completion count as a BB limper? Options: Yes, SB counts (Recommended) / No, SB extra. Answer: Yes -> REQ-017.2.
- Q-42c May seats limp before a blind-defence raise? Options: No, raiser only (Recommended) / Yes, like raise spots. Answer: No -> REQ-017.7, REQ-017.8.
Baseline bumped to v1.2.

## Q-43 (Weave, raised by Weavers E03/E09) Do lesson practice cards count toward stats?
Options: Scheduling only (Recommended) / Count everywhere.
Answer: Scheduling only -> REQ-014.3. Baseline bumped to v1.3.

## Q-44 (Judge round 1, user-owned findings)
- Q-44a Safari eviction note on Progress. Options: Add the note (Recommended) / Skip. Answer: Add -> REQ-030.8.
- Q-44b Show G-3 target. Options: Show 'target 80%' (Recommended) / Figure only. Answer: Show -> REQ-030.9.
- Q-44c Confirm six coordinator decisions made during weaving. Answer: Confirm all six -> REQ-043.7, REQ-020.5, REQ-023.6, REQ-023.7, REQ-021.7, REQ-010.5.
Baseline bumped to v1.4.

## Q-45 (Judge round 3)
- Q-45a Round 3 failed on 3 HIGH. Options: Fix them, one more round (Recommended) / Accept as known gaps / Fix without re-judging. Answer: Fix, one more round (E01, E02, E03 + GLOBAL).
- Q-45b Lesson 5 title. Options: "Facing a raise" (Recommended) / Keep the long title. Answer: "Facing a raise" -> REQ-012.1.
Baseline bumped to v1.5 (DoD also gains 44 px item and 320-1440 px scroll check).

## Q-46 (After report) Lean CI
User asked whether doit includes their CI-tooling corrections. Proposal: (1) doit gets a project-neutral slow-test rule and a Lean CI rule; (2) TASK-1.1 builds the TASK-1.50 CI shape, and REQ-047.1 limits the full 6-project matrix to the smoke spec and layout sweep; (3) copy TLH CI memories into this project.
Answer: "go ahead with all three". Baseline -> v1.6.
