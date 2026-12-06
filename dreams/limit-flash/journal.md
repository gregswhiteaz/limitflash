# Journal: LimitFlash

## Setup — 2026-12-05
Seed idea (verbatim):

> I'd like to create a flashcard-style training application that just deals with the hole cards:  I would like a tutorial on the ring charts, and several modes of play:
>
> 1. Basic hand identification - Rank your hand appropriately: Is it a premium hand? Garbage? Which chart style/hand rankiing system should we use? Dunno.
> 2. Advanced hand analysis - Give the player a position (early, mid, late, blinds) and how many players have bet, and then options for check, call, raise, fold.
>
> Player is ranked on how well he plays according to what the charts say he should do for successful long term play.  Let's kick this around.

- Slug chosen: limit-flash (working title "LimitFlash", from the folder name).
- Prior art in the user's workspace: ../limitholdem (TLH Trainer v1.0) already has full-ring, 6-max and heads-up preflop charts (169 hand classes x position x situation, with borderline flags and justifications) and a hand-order ranking.

## Interrogate — 2026-12-05
- Covered: problem, goals, user classes, journey, scope, platform, constraints, glossary, assumptions, risks, needs vs solutions (Q-1..Q-20).
- Decisions by user: standalone app reusing TLH Trainer chart data (Q-2); chart-derived tiers for Basic mode (Q-3); Mac + iPhone via GitHub Pages public repo (Q-4, Q-18); full ring only (Q-5); Correct/Acceptable/Wrong + Major (Q-6); spaced repetition (Q-7); lessons + chart viewer (Q-8); exact seat plus group (Q-9); situations unlocked by level (Q-10); mastery % + readiness rank (Q-11); optional timer (Q-12); progress separate per device, no transfer (Q-13); 20-card decks with summary (Q-14); full per-card feedback (Q-15); Casino-ready = 95% over last 200 Advanced cards, all situations, no Major in last 100 (Q-16); Basic card = pick tier (Q-17); just the user (Q-19); TLH Trainer family look (Q-20).
- Rejected: Sklansky-Malmuth / Chen ranking (would disagree with Advanced mode); cloud sync and export/import (user chose separate per device); 6-max/heads-up (later).
- Divergent methods: pre-mortem, stakeholder round table, prior-art scan (see vision).
- Open: tier derivation rule (A-2), Major definition, rank ladder, licence for public repo.
- G1: vision APPROVED by user on 2026-12-05.

## Solidify — 2026-12-05
- Grounded in TLH Trainer chart data: 52 full-ring spots; strictly nested opening ranges; tier rule verified (6/14/21/32/96).
- Decisions by user: Major = costly direction (Q-21); Basic near-miss Acceptable only for boundary hands (Q-22); accuracy = (C+A)/n (Q-23); edge-focused new cards, obvious folds <= 20% (Q-24); unlock at 90% over last 50 (Q-25); Focus drill (Q-26); rank ladder, current can drop, highest kept (Q-27); timer 3/5/10 s default 5 (Q-28); 9-handed, 49 spots (Q-29); concrete prior action (Q-30); resumable decks (Q-31); licence all rights reserved, user chose over recommended MIT (Q-32).
- All areas confirmed in bulk (Q-33..Q-39). Self-review produced 5 Claude fixes and 3 user decisions (Q-40: retries are practice only; "Missed-card recall" on Progress; 100 ms speed check local, CI bound 500 ms - lesson from TLH TASK-1.20).
- Counts: 49 requirements, 193 clauses; Must 29 (59%), Should 19, Could 1. Gates: 15/15 Clear. TBD register empty.
- G2: baseline v1.0 APPROVED by user on 2026-12-05.

## Weave 3a (map) — 2026-12-05
- MAP weaver: 10 epics, 3 milestones (M1 skeleton, M2 MVP, M3 Release 1), 5 waves (E01 | E02 E04 E05 E08 | E06 E10 | E07 | E03 E09).
- Weaver raised 3 requirement questions; user answered (Q-41): REQ-003 -> Must, placeholder icons (REQ-011.4), deck record (REQ-042.4, REQ-057). Baseline v1.1 (50 reqs, 198 clauses), republished doc-2.
- Map revised: check-map 198/198 assigned, 0 errors.

## Weave 3b waves 1-2 — 2026-12-05
- Wave 1: E01 12 stories (seeded random source split into M1 story E01-S12 so the skeleton deal is seeded). Glossary cross-refs fixed (editorial).
- Wave 2: E02 14, E04 4, E05 12, E08 4 stories.
- Claude decisions (within existing requirements, no baseline change): Home entries appear as each screen ships, each epic adds its own entry tagged REQ-010.1; REQ-043.4 reset asks for confirmation and keeps readable settings; Tiers view cells show tier number 1-5 (REQ-046.2); Basic draw uniform per REQ-025.4.
- User decisions (Q-42, baseline v1.2): 47 drillable spots; SB completion counts as BB limper; no limpers before a blind-defence raise. E01/E08/story-map text updated to 47 by Claude; E05 revised by its weaver.

## Weave 3b wave 3 — 2026-12-05
- E06 9 stories, E10 6 stories (all M3).
- Claude decisions (no baseline change): REQ-046.2 built in M2 with the screens; "also OK" stays chart-cell only; reason names exact seat "Facing a raise in HJ (Middle), ..."; pair wording follows TLH ("a pair of sevens"); Focus chooser defaults Any + Any; locked-and-empty combos show "No spots"; map.json stale "49" fixed to 47.

## Weave 3b waves 4-5, merge, apply — 2026-12-05
- Wave 4: E07 14 stories (resume + discard pulled into M2 since REQ-010.3 is Must). Claude clarifications: retry for a late Wrong comes at deck end; retries excluded from summary counts/median; time-out triggers retry.
- Wave 5: E03 11, E09 12 stories. User decision Q-43: lesson cards count for scheduling only -> REQ-014.3, baseline v1.3 (199 clauses). Claude: lessons 4-7 may use locked levels; tier references OK in lesson 1; Casino-ready shows "Top rank reached"; deck chart = finished decks; E05-S06 level window excludes lesson and retry records.
- merge: 10 epics, 98 stories, 199/199 clauses, 0 errors, 6 warnings (C3-NOM1, intended).
- apply: 111 Backlog items created (3 milestones, 10 epics, 98 stories); story map published.

## Judge round 1 — 2026-12-05
- Mechanical: 0 errors, 199/199. Judges: CRITICAL 1, HIGH 10, MEDIUM 26, LOW 22 -> FAIL.
- Main themes: hidden cross-epic dependencies, pure-logic stories without learner value, stale 49-spot text (E01-S05/S07), weak uniformity AC (REQ-025.4).
- User items (Q-44): eviction note REQ-030.8, recall target REQ-030.9, six coordinator decisions confirmed into REQ-010.5, 020.5, 021.7, 023.6, 023.7, 043.7. Baseline v1.4 (207 clauses), republished; map assigns new clauses.
- Claude decision for REVISE: deck-size setting moves to M2 so Must REQ-023.1 ships in the MVP; pure-logic stories may be retyped as task enablers with a stated benefit and a dependent user story.

## Revise after round 1 — 2026-12-05
- All 10 epics revised. New stories: E02-S15 (palette), E03-S12 (lesson exclusion), E07-S15 (timer snapshot), E07-S16 (deck/answer storage), E10-S07 (Focus chooser). Deck size (E10-S01, E07-S11) moved to M2. Pure-logic stories retyped as task enablers with stated benefit. Cross-screen checks driven by route table with stubs.
- Claude decisions: chart viewer seat switch falls back to the seat's first drillable situation; recall with 0 reviews shows "—" with no mark; retry answered Wrong not retried again (REQ-023.4 "once").
- merge 103 stories, 207/207, 0 errors; apply 5 created / 108 updated; doctor clean; check round 2: 0 errors.

## Judge round 2 + revise — 2026-12-05
- Round 2: FAIL. HIGH: GLOBAL hidden deps of M1 TASK-4.1/6.1 on Home/deploy (same in E04, E06 findings); E05 x3 (classifier statement, level window retry dep, REQ-018 not enforced in deck building). No CRITICAL. E01, E02, E03, E07, E08, E09, E10 had no HIGH.
- Claude fixes: waves renumbered (E01 1; E02 2; E04/E05/E08 3; E06/E10 4; E07 5; E03/E09 6) so card stories can depend on Home; deps added E04-S01->E02-S01, E06-S01->E02-S01/S02, E05-S08->E02-S03, E08-S01->E02-S03; E04-S01 AC8 wording; story-map refreshed and republished.
- Weaver revise E05/E07: classifier statement; retry exclusion moved to E07-S06; REQ-018 enforced at deck building in E07-S13.
- merge/apply/doctor clean; check round 3: 0 errors.

## Judge round 3 + extra round 4 — 2026-12-05
- Round 3: FAIL on 3 HIGH (REQ-004.8 lesson 1; E02-S04 hidden dep; REQ-046.4 partial). GLOBAL, E04-E10 had no HIGH.
- User (Q-45): fix and run one more round; lesson 5 title "Facing a raise". Baseline v1.5: DoD adds 44 px touch targets and 320-1440 px scroll check.
- Weaver revise E02/E03; round 4 judged E01, E02, E03, GLOBAL fresh. E04-E10 judgments carried forward unchanged from round 3 into judgments/round-4 (not re-judged; those epics only gained the global DoD items).
- Round 4 found 1 new HIGH (E02-S02#AC4 needed real Basic drill) + 2 MEDIUM; Claude reworded E02-S01 AC1, E02-S02 AC4, E02-S09 AC3 to stub screens; E01-S12 priority raised to High; story map refreshed. E02 re-judged: 0 HIGH.

## Lean CI pass — 2026-12-05 (after report)
- User (Q-46): "go ahead with all three". doit SKILL.md: slow-test rule made project-neutral; new Lean CI rule (parallel jobs, 30-min limits, coverage once, Playwright container not custom scripts, path-gated tooling tests + daily, e2e a few journeys + one shared layout sweep, full matrix only for smoke/sweep); code reviewer told to apply it.
- Requirements v1.6: REQ-047.1 narrowed; global DoD width/44 px checks run in the shared layout sweep.
- E01-S01 (TASK-1.1): AC3 parallel jobs/coverage once, AC4 matrix limited, new AC8 path-gated tooling tests; notes say do not copy TLH tools/ci scripts. E02-S01 DoD: one shared layout sweep incl. 44 px from M1. E04 fit AC uses the sweep.
- Not re-judged (small, user-directed edits); merge/apply/doctor/check clean.
