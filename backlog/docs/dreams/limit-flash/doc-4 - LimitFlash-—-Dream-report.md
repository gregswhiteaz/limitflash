---
id: doc-4
title: LimitFlash — Dream report
type: specification
created_date: '2026-12-06T05:48:00Z'
updated_date: '2026-12-06T05:48:00Z'
tags:
  - dream-limit-flash
---
# Dream report: LimitFlash
2026-12-05 · Requirements baseline v1.5 approved 2026-12-05 · Final judge verdict PASS after 4 round(s)

Round 4 was an extra round. The user approved it after round 3 failed (Q-45a). In round 4, only E01, E02, E03 and GLOBAL were judged fresh. The E04–E10 judgments were copied forward from round 3 without being judged again: those epics were not edited after round 3, apart from the two new global DoD items. E02 was judged a second time within round 4, after Claude (the coordinator) reworded three of its acceptance criteria. The PASS verdict therefore rests on fresh round-4 judgments for E01, E02 (re-judged), E03 and GLOBAL, plus round-3 judgments for E04–E10.

## The dream in one paragraph
LimitFlash is a flashcard trainer for one decision only: what to do with your two hole cards before the flop at a full-ring, fixed-limit Texas Hold'em table. It reuses TLH Trainer's full-ring chart data, so every answer, tier, lesson and chart view comes from one source. Seven short lessons teach the chart. A Basic drill asks for the hand's tier (Premium, Strong, Playable, Speculative, Trash). An Advanced drill shows an exact seat with its group, plus a concrete prior action, and asks for the legal action (Fold, Check, Call or Raise) across 47 drillable 9-handed spots. Situations unlock in six levels. Every answer is graded Correct, Acceptable or Wrong, with costly mistakes flagged Major, and the feedback shows the reason and the chart. Cards are scheduled with Leitner spaced repetition in 20-card decks that end in a summary. Mastery rolls up into a readiness rank from Novice to Casino-ready. The app is an offline PWA for Mac and iPhone, hosted on GitHub Pages from a public repo. Progress stays on each device, and the code is "all rights reserved" (vision.md, requirements.md v1.5).

## At a glance
| Item | Count |
|---|---|
| Goals | 5 (G-1..G-5) |
| Requirements | 50, all Confirmed. Must 31, Should 18, Could 1 |
| Active clauses | 207 (207/207 covered mechanically; every clause judged "covered" in round 4) |
| Epics | 10 (TASK-1..TASK-10) |
| Milestones | 3: M1 Walking skeleton (m-0), M2 MVP (m-1), M3 Release 1 (m-2) |
| Stories | 103: M1 9, M2 69, M3 25. 88 typed feature, 15 typed task (enablers). Priority: High 79, Medium 23, Low 1 |
| Acceptance criteria | 517 |
| Global DoD items | 8 |
| Judge rounds | 4 (FAIL, FAIL, FAIL, PASS) |
| Questions asked of the user | Q-1..Q-45 (some with sub-questions a–c) |
| Backlog items | 116 (3 milestones, 10 epics, 103 stories): 111 created at first apply, 5 more after round 1 |
| Status of work | 0 of 103 stories done; ready now: TASK-1.1, TASK-5.1 |

Source: `dreamit.py stats`, coverage-4.json, live Backlog.md.

## The journey

### 1. Interrogation
**Seed (user's words):** "a flashcard-style training application that just deals with the hole cards: a tutorial on the ring charts, and several modes of play: 1. Basic hand identification ... Which chart style/hand ranking system should we use? Dunno. 2. Advanced hand analysis — position ... how many players have bet ... check, call, raise, fold. Player is ranked on how well he plays according to what the charts say..."

**Prior art Claude found:** the user's own ../limitholdem (TLH Trainer v1.0) already has full-ring, 6-max and heads-up preflop charts (169 hand classes × position × situation, with borderline flags and justifications) and a hand-order ranking.

**Decisions the user made (Q-1..Q-20).**
- Set up Backlog.md in the current folder, with git (Q-1). The iCloud-sync risk was noted.
- Build a standalone app that reuses TLH Trainer's chart data (Q-2).
- Derive the Basic tiers from that chart (Q-3).
- Target Mac and iPhone as a PWA (Q-4).
- Full ring only (Q-5).
- Grade Correct / Acceptable / Wrong, with Major for costly mistakes (Q-6).
- Use spaced repetition (Q-7).
- Teach with short lessons plus a chart viewer (Q-8).
- Show the exact seat plus its group (Q-9).
- Unlock situations by level (Q-10).
- Rank with mastery % and a readiness rank (Q-11).
- Make the timer optional (Q-12).
- Keep progress separate per device, with no transfer (Q-13). Claude had recommended export/import; the user chose separate.
- Use 20-card decks with a summary (Q-14).
- Give full feedback on every card (Q-15).
- Casino-ready = ≥ 95% over the last 200 Advanced cards, covering every situation, with no Major in the last 100 (Q-16).
- A Basic card asks the user to pick the tier (Q-17).
- Host as a public repo on GitHub Pages (Q-18).
- The audience is just the user (Q-19).
- Use the TLH Trainer family look (Q-20).

**Divergent methods (vision.md).**
- *Pre-mortem* surfaced four failure modes:
  - Rote memorisation without understanding. Answered by a reason on every card and by lessons.
  - Progress split across devices. The user accepted this.
  - Drilling becoming a chore. Answered by short decks, summaries and level unlocks.
  - No definition of "done". Answered by the Q-16 threshold.
- *Stakeholder round table* covered three user classes:
  - Learner: wants to use it on the phone, and fast.
  - Builder agents: want one chart source and headless logic.
  - Casual visitor at the public URL: nothing to protect, and no effort spent on them.
- *Prior-art scan:* Sklansky–Malmuth groups, the Chen formula and equity rankings were considered. Chart-derived tiers were chosen so that the modes agree. Leitner/SM-2 style repetition was adopted.

**Ideas rejected:**
- Sklansky–Malmuth or Chen rankings, because they would disagree with Advanced mode.
- Cloud sync and export/import. The user chose separate per-device progress.
- 6-max and heads-up, which are deferred to a later release.

**Pivots:** none recorded beyond the choices above.

**Open at G1:** the tier derivation rule (A-2), the definition of Major, the rank ladder and the licence.

**G1:** the user approved the vision on 2026-12-05.

### 2. Solidification
- **Grounding.** Claude checked TLH Trainer's chart data:
  - 52 full-ring spots.
  - Strictly nested opening ranges.
  - The tier rule produces 6/14/21/32/96 (REQ-004.6).
- **Decisions the user made:**
  - Major = costly direction only (Q-21): folding a hand the chart raises, or putting chips in with a Trash hand. Raise-vs-call mix-ups are plain Wrong.
  - Basic near-miss is Acceptable only for boundary hands (Q-22).
  - Accuracy = (C+A)/n (Q-23).
  - New cards focus on the decision edge, with obvious folds ≤ 20% (Q-24).
  - The next level unlocks at 90% over the last 50 cards (Q-25).
  - Add a Focus drill (Q-26).
  - Rank ladder Novice → Apprentice → Regular → Solid → Casino-ready. The current rank can drop; the best rank is kept (Q-27).
  - Timer of 3/5/10 s, default 5 (Q-28).
  - 9-handed only, initially 49 spots (Q-29).
  - Prior action shown as concrete actions (Q-30).
  - Decks can be resumed (Q-31).
  - **Licence: "All rights reserved". Claude recommended MIT; the user chose otherwise (Q-32).**
- **Bulk review:** the user chose "Confirm all" for Areas A–F, the DoD and assumptions A-1..A-4 (Q-33..Q-39).
- **Self-review (Q-40).** Claude made 5 fixes and showed them to the user: REQ-017.5, 025.1, 012.3, 011 (manifest build test instead of Lighthouse) and 023.2. The user then made 3 decisions:
  - Retries are practice only (REQ-023.5).
  - Add "Missed-card recall" to Progress (REQ-030.7).
  - Run the 100 ms speed check locally (`npm run e2e:slow`), with a 500 ms bound in CI. This follows a lesson from TLH TASK-1.20 (REQ-044).
- **Gates:** all 15 Clear (gates.md). The TBD register is empty. Gate 1's note still reads "Pending user confirmation of REQs", although Q-33..Q-39 later confirmed them.
- **G2:** the user approved baseline v1.0 on 2026-12-05 (49 requirements, 193 clauses; Must 29, Should 19, Could 1).
- **Later baseline changes, all approved by the user:**

| Version | Change | Source |
|---|---|---|
| v1.1 | REQ-003 raised to Must; placeholder icons (REQ-011.4); deck record (REQ-042.4, REQ-057) | Q-41 |
| v1.2 | 47 drillable spots; SB completion counts as a BB limper; no limpers before a blind-defence raise | Q-42 |
| v1.3 | Lesson cards count for scheduling only (REQ-014.3) | Q-43 |
| v1.4 | Safari eviction note (REQ-030.8); recall target (REQ-030.9); six coordinator decisions confirmed | Q-44 |
| v1.5 | Lesson 5 titled "Facing a raise"; DoD adds 44 px touch targets and a 320–1440 px no-scroll check | Q-45 |

  An editorial v1.1 change by Claude fixed glossary cross-references only.

### 3. Weaving
- **Map.** 10 epics, named for user activities:
  - E01 Trust every answer to the chart
  - E02 Launch and choose
  - E03 Learn the chart
  - E04 Drill Basic
  - E05 Drill Advanced
  - E06 Learn from each answer
  - E07 Review the deck
  - E08 Browse the chart
  - E09 Track mastery and rank
  - E10 Tune the drills

  There are 3 milestones: M1 Walking skeleton, M2 MVP (all Must requirements) and M3 Release 1.
- **Walking skeleton (M1, 9 stories):**
  1. Bootstrap and CI (TASK-1.1).
  2. Chart read, tiers and Basic grading (TASK-1.2–1.4), plus the seeded random source (TASK-1.5).
  3. Home with a Basic drill entry (TASK-2.1), then the GitHub Pages deploy (TASK-2.2).
  4. Deal one Basic card (TASK-4.1).
  5. Graded feedback with the tier, then Continue (TASK-6.1).

  The seeded random source was split out into M1 story E01-S12 so that the skeleton deal is seeded.
- **Waves.** The original plan had 5 waves: E01 | E02 E04 E05 E08 | E06 E10 | E07 | E03 E09. After judge round 2 they were renumbered to 6 waves: E01 | E02 | E04 E05 E08 | E06 E10 | E07 | E03 E09. This lets the M1 card stories depend on Home and deploy. The story-map text still says "The map uses five waves" while listing six.
- **Story counts by wave:**
  - E01 12
  - E02 14, then 15 after E02-S15 was added
  - E04 4
  - E05 12
  - E08 4
  - E06 9
  - E10 6, then 7
  - E07 14, then 16
  - E03 11, then 12
  - E09 12
- **Totals:** 98 stories after the first merge (199/199 clauses, 0 errors, 6 intended C3-NOM1 warnings). 103 stories after the round-1 revise.
- **Splitting and placement decisions:**
  - Resume and discard were pulled into M2 because REQ-010.3 is Must.
  - Deck size moved to M2 (TASK-10.2, TASK-7.13) so Must REQ-023.1 ships in the MVP. Claude made this decision.
  - Pure-logic stories were retyped as `task` enablers, each with a stated learner benefit and a dependent user story. Claude made this decision. 15 stories are typed task.
  - New stories after round 1: E02-S15 (palette), E03-S12 (lesson exclusion), E07-S15 (timer snapshot), E07-S16 (deck/answer storage) and E10-S07 (Focus chooser).
- **Enablers and why:**
  - TASK-1.1–1.11: chart, grading and records. Every screen depends on them, and they serve G-1.
  - TASK-5.1: the prior-action classifier, required by REQ-017.9.
  - TASK-7.1 and TASK-7.2: Leitner scheduling and deck composition.

**Decisions Claude made without asking the user, and their status:**

| Decision (journal) | Later confirmed by user? |
|---|---|
| Reset on "couldn't be loaded" asks for confirmation and keeps readable settings | Yes, Q-44c → REQ-043.7 |
| Locked-and-empty Focus combinations show "No spots" | Yes, Q-44c → REQ-020.5 |
| "Also OK" stays chart-cell only (no Basic "also OK" tier) | Yes, Q-44c → REQ-021.7 |
| A retry for a late Wrong comes at the end of the deck | Yes, Q-44c → REQ-023.6 |
| Retries are excluded from summary counts and median | Yes, Q-44c → REQ-023.7 |
| "Start here" disappears once any card is answered | Yes, Q-44c → REQ-010.5 (the journal does not list this as a separate weave decision) |
| Home entries appear as each screen ships; each epic adds its own entry | Not put to the user |
| Tiers view cells show tier number 1–5 | Not put to the user |
| Basic draw is uniform (per REQ-025.4) | Not put to the user (reads existing requirement) |
| REQ-046.2 built in M2 with the screens | Not put to the user |
| Reason names the exact seat, e.g. "Facing a raise in HJ (Middle), ..." | Not put to the user |
| Pair wording follows TLH ("a pair of sevens") | Not put to the user |
| Focus chooser defaults to Any + Any | Not put to the user |
| A time-out triggers a retry | Not put to the user |
| Lessons 4–7 may use locked levels; tier references OK in lesson 1 | Not put to the user |
| Casino-ready shows "Top rank reached" | Not put to the user (still an open LOW: J-E09-TASK-9.9#AC6-scope-creep) |
| The deck chart on Progress plots finished decks only | Not put to the user (still an open user-owned LOW: J-E09-REQ-030.4) |
| The level window excludes lesson and retry records | Not put to the user |
| The chart viewer's seat switch falls back to the seat's first drillable situation | Not put to the user |
| Recall with 0 reviews shows "—" with no mark | Not put to the user |
| A retry answered Wrong is not retried again ("once" in REQ-023.4) | Not put to the user (still an open user-owned LOW: J-E07-REQ-023.4) |
| Deck size moved to M2; pure-logic stories retyped as task enablers | Not put to the user |
| Waves renumbered; deps added after round 2; E02 ACs reworded to stub screens in round 4; E01-S12 (TASK-1.5) raised to High | Not put to the user |

### 4. Judgment
PASS rule: 0 mechanical errors, 0 CRITICAL and 0 HIGH findings, and every epic judged.

| Round | Mechanical | CRITICAL | HIGH | MEDIUM | LOW | Verdict |
|---|---|---|---|---|---|---|
| 1 | 0 errors, 6 warnings, 199/199 | 1 | 10 | 26 | 22 | FAIL |
| 2 | 0 errors, 6 warnings, 207/207 | 0 | 6 | 10 | 18 | FAIL |
| 3 | 0 errors, 6 warnings, 207/207 | 0 | 3 | 8 | 23 | FAIL |
| 4 | 0 errors, 6 warnings, 207/207 | 0 | 0 | 7 | 24 | PASS |

**Round 1.**
- CRITICAL J-E07-REQ-025.4: the uniform Basic draw was not tested; a biased draw would pass.
- HIGH findings:
  - Two problems with 49-spot text in E01-S05 and E01-S07. One AC said "48" other spots where 46 was right.
  - Hidden cross-epic dependencies in E02-S09, E02-S12, E02-S13, E03-S02, E03-S05 and TASK-9.6.
  - Non-vertical pure-logic stories: TASK-5.1 and TASK-7.1.
- User-owned items went back to the user as Q-44, giving baseline v1.4 (207 clauses).
- Fixes: all 10 epics were revised and 5 new stories added. Deck size moved to M2. Cross-screen checks now run from a route table with stubs. The result was 103 stories with 207/207 covered.

**Round 2.**
- 6 HIGH findings:
  - GLOBAL: M1 TASK-4.1 and TASK-6.1 had hidden dependencies on Home and deploy. E04 and E06 reported the same issue.
  - Three in E05: the classifier had no user-story statement; the level window depended on the retry flag; REQ-018 was not enforced at deck building.
- Claude's fixes: renumbered the waves; added deps E04-S01→E02-S01, E06-S01→E02-S01/S02, E05-S08→E02-S03 and E08-S01→E02-S03; reworded E04-S01 AC8.
- Weaver revisions to E05 and E07: a classifier statement; the retry exclusion moved to E07-S06; REQ-018 enforced in E07-S13.
- No requirement change.

**Round 3.**
- 3 HIGH findings:
  - REQ-004.8: tier definitions were not shown on lesson 1.
  - E02-S04 (TASK-2.5) had a hidden dependency on an answer-saving drill.
  - REQ-046.4 (44 px touch targets) was only partly covered.
- The user chose "Fix them, one more round" (Q-45a) over accepting the gaps or fixing without re-judging. The user also set the lesson 5 title (Q-45b). This produced baseline v1.5, with the new 44 px DoD item and the 320–1440 px scroll check.
- The weaver revised E02 and E03.

**Round 4 (extra round, approved by the user).**
- Judged fresh: E01, E02, E03 and GLOBAL.
- Carried forward unchanged from round 3: E04–E10. Their files in `judgments/round-4/` still say `"round": 3`.
- The first E02 judgment found 1 new HIGH (E02-S02#AC4 needed a real Basic drill) and 2 MEDIUM.
- Claude reworded E02-S01 AC1, E02-S02 AC4 and E02-S09 AC3 to use stub screens, raised E01-S12 to High and refreshed the story map.
- The second E02 judgment found 0 HIGH and 3 LOW. No requirement change came out of round 4.
- GLOBAL ran a script over all 103 stories and found no dependency on a missing task, a later ordinal or a later milestone.

**Residual gaps accepted at PASS:** 7 MEDIUM and 24 LOW findings (listed under "Assumptions, risks and open concerns"). The artifacts record no user decision about them.

## Backlog structure
Stories are listed in ordinal (build) order within each milestone, grouped by parent epic. All are "To Do". IDs are taken from the live Backlog.md files.

### M1 Walking skeleton (m-0): 9 stories

**TASK-1 Trust every answer to the chart**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 1000 | TASK-1.1 | E01-S01 | High | task | Bootstrap a self-checking project with CI | — |
| 2000 | TASK-1.2 | E01-S02 | High | task | Read any chart cell from the bundled full-ring chart | TASK-1.1 |
| 3000 | TASK-1.3 | E01-S03 | High | task | Compute every hand's tier from the chart | TASK-1.2 |
| 4000 | TASK-1.4 | E01-S04 | High | task | Grade a Basic tier answer | TASK-1.3 |
| 5000 | TASK-1.5 | E01-S12 | High | task | Provide one seeded random source for every random choice | TASK-1.1 |

**TASK-2 Launch and choose**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 6000 | TASK-2.1 | E02-S01 | High | feature | Open Home and start a Basic drill | TASK-1.1 |
| 7000 | TASK-2.2 | E02-S02 | High | feature | Reach the app on GitHub Pages after every green push to main | TASK-1.1, TASK-2.1 |

**TASK-4 Drill Basic: name the tier**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 8000 | TASK-4.1 | E04-S01 | High | feature | Deal one Basic card with five tier answers | TASK-1.4, TASK-1.5, TASK-2.1 |

**TASK-6 Learn from each answer**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 9000 | TASK-6.1 | E06-S01 | High | feature | See my Basic answer graded with the hand's tier, then continue | TASK-4.1, TASK-1.4, TASK-2.1, TASK-2.2 |

### M2 MVP (m-1): 69 stories

**TASK-1 Trust every answer to the chart**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 13000 | TASK-1.6 | E01-S05 | High | task | Deal Advanced spots only from the 47 drillable spots | TASK-1.2, TASK-1.5 |
| 14000 | TASK-1.7 | E01-S07 | High | task | Offer only the legal answers in each Advanced spot | TASK-1.6 |
| 15000 | TASK-1.8 | E01-S08 | High | task | Grade an Advanced answer with Major mistakes flagged | TASK-1.4, TASK-1.7 |
| 17000 | TASK-1.9 | E01-S10 | High | task | Build the answer record for every answered card | TASK-1.8 |
| 24000 | TASK-1.10 | E01-S06 | High | task | Name every seat with its seat group | TASK-1.6 |
| 25000 | TASK-1.11 | E01-S09 | High | task | Compute accuracy with its Acceptable count | TASK-1.4 |

**TASK-2 Launch and choose**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 10000 | TASK-2.3 | E02-S07 | High | feature | Install LimitFlash as an app on my Mac and iPhone | TASK-2.2 |
| 11000 | TASK-2.4 | E02-S08 | High | feature | Launch the app with no network after the first visit | TASK-2.2, TASK-1.2 |
| 18000 | TASK-2.5 | E02-S04 | High | feature | Keep my progress on this device across restarts | TASK-1.9 |
| 19000 | TASK-2.6 | E02-S05 | High | feature | Keep my progress when the app's data format changes | TASK-2.5 |
| 20000 | TASK-2.7 | E02-S06 | High | feature | Keep drilling when my stored progress cannot be loaded or saved | TASK-2.5 |
| 21000 | TASK-2.8 | E02-S09 | Medium | feature | Block every request to another origin | TASK-2.2 |
| 27000 | TASK-2.9 | E02-S03 | High | feature | Choose any shipped activity from Home | TASK-2.1 |
| 40000 | TASK-2.15 | E02-S15 | Medium | feature | See LimitFlash in TLH Trainer's colours and type | TASK-2.1 |

**TASK-3 Learn the chart**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 28000 | TASK-3.1 | E03-S01 | High | feature | Read lesson 1 Hand tiers from the Learn screen | TASK-2.9, TASK-1.3 |
| 29000 | TASK-3.2 | E03-S02 | High | feature | Practise 5 Basic cards at the end of lesson 1 | TASK-3.1, TASK-4.2, TASK-6.1, TASK-1.9, TASK-2.5, TASK-7.1 |
| 31000 | TASK-3.3 | E03-S03 | High | feature | See a tick on a lesson once I finish its practice cards | TASK-3.2, TASK-2.5 |
| 41000 | TASK-3.4 | E03-S04 | High | feature | Replay a lesson at any time | TASK-3.3 |
| 47000 | TASK-3.6 | E03-S06 | High | feature | Learn position and folded-to-you play in lessons 2 and 3 | TASK-3.3, TASK-5.4, TASK-5.10, TASK-6.2, TASK-1.10, TASK-7.1 |
| 48000 | TASK-3.7 | E03-S07 | High | feature | Learn play behind limpers and facing a raise in lessons 4 and 5 | TASK-3.6, TASK-5.4, TASK-5.2 |
| 49000 | TASK-3.8 | E03-S08 | High | feature | Learn re-raises and blind play in lessons 6 and 7 | TASK-3.6, TASK-3.7, TASK-5.3, TASK-5.5 |
| 54000 | TASK-3.12 | E03-S12 | High | feature | Keep lesson practice out of my accuracy, levels, mastery, rank and totals | TASK-3.2, TASK-7.5, TASK-5.6, TASK-7.3 |
| 60000 | TASK-3.5 | E03-S05 | High | feature | See Learn marked "Start here" until I have learned or answered any card | TASK-3.3, TASK-4.1, TASK-2.5, TASK-7.3 |
| 61000 | TASK-3.9 | E03-S09 | High | feature | Open the Basic and Advanced drills without doing any lesson | TASK-3.5, TASK-7.3, TASK-5.10 |

**TASK-4 Drill Basic: name the tier**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 22000 | TASK-4.2 | E04-S02 | High | feature | Practise every one of the 169 hand classes in the Basic drill | TASK-4.1 |
| 23000 | TASK-4.3 | E04-S03 | High | feature | Show code-drawn hole cards that fit a phone screen | TASK-4.1 |
| 42000 | TASK-4.4 | E04-S04 | Medium | feature | Answer a Basic card with number keys | TASK-4.1 |

**TASK-5 Drill Advanced: make the play**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 12000 | TASK-5.1 | E05-S01 | High | task | Classify a prior action into its situation with TLH Trainer's rules | — |
| 26000 | TASK-5.6 | E05-S06 | High | task | Unlock the next situation level at 90% accuracy on the newest level | TASK-1.11, TASK-1.9 |
| 30000 | TASK-5.8 | E05-S08 | High | feature | Drill an Advanced card in an unopened spot and see my hand, the table and my seat | TASK-5.1, TASK-1.6, TASK-1.10, TASK-2.9 |
| 32000 | TASK-5.9 | E05-S09 | High | feature | Show the action before me on the table and as one line of text | TASK-5.8 |
| 33000 | TASK-5.2 | E05-S03 | High | feature | Drill raise and raise-and-calls spots with a realistic story before my seat | TASK-5.9, TASK-5.1, TASK-1.6 |
| 34000 | TASK-5.3 | E05-S04 | High | feature | Drill re-raise and re-raise-not-mine spots with a realistic story | TASK-5.9, TASK-5.1, TASK-1.6 |
| 35000 | TASK-5.4 | E05-S02 | High | feature | Drill limpers spots with a realistic limp story before my seat | TASK-5.9, TASK-5.1, TASK-1.6 |
| 36000 | TASK-5.5 | E05-S05 | High | feature | Drill blind-defence spots with a realistic raise into my blind | TASK-5.9, TASK-5.1, TASK-1.6 |
| 37000 | TASK-5.7 | E05-S07 | High | feature | Deal Advanced cards only from the levels I have unlocked | TASK-5.4, TASK-5.2, TASK-5.3, TASK-5.5, TASK-5.6 |
| 43000 | TASK-5.10 | E05-S10 | High | feature | Answer an Advanced card with only the legal actions | TASK-5.8, TASK-1.7, TASK-1.8, TASK-1.9 |

**TASK-6 Learn from each answer**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 44000 | TASK-6.2 | E06-S02 | High | feature | See the grade of an Advanced answer with colour, icon and Major flag | TASK-6.1, TASK-5.10 |
| 50000 | TASK-6.3 | E06-S04 | High | feature | Read why the chart plays an Advanced hand this way | TASK-6.2, TASK-1.10 |
| 51000 | TASK-6.4 | E06-S06 | High | feature | See the spot's chart grid with my hand highlighted after an Advanced answer | TASK-6.2, TASK-8.1 |
| 62000 | TASK-6.5 | E06-S03 | High | feature | Compare my answer with the chart answer and its also-OK alternative | TASK-6.2 |
| 63000 | TASK-6.6 | E06-S05 | High | feature | Read what a Basic hand's tier means | TASK-6.1, TASK-1.3 |
| 70000 | TASK-6.7 | E06-S07 | High | feature | See the tier grid with my hand highlighted after a Basic answer | TASK-6.1, TASK-8.4 |

**TASK-7 Review the deck**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 16000 | TASK-7.1 | E07-S01 | High | task | Schedule each card in five Leitner boxes | TASK-1.4, TASK-1.8, TASK-1.6 |
| 38000 | TASK-7.2 | E07-S02 | High | task | Build a deck with due cards first, then new cards | TASK-7.1, TASK-4.2, TASK-5.7, TASK-5.6, TASK-1.5 |
| 45000 | TASK-7.15 | E07-S16 | High | feature | Keep my deck and each answer stored as I play | TASK-7.1, TASK-7.2, TASK-2.5, TASK-2.9, TASK-6.1, TASK-6.2, TASK-1.9 |
| 46000 | TASK-7.3 | E07-S03 | High | feature | Play a 20-card deck with a progress count | TASK-7.15, TASK-7.2, TASK-7.1 |
| 52000 | TASK-7.4 | E07-S04 | High | feature | See a summary of my deck when it ends | TASK-7.3, TASK-7.15, TASK-1.11, TASK-1.10 |
| 53000 | TASK-7.5 | E07-S06 | High | feature | Retry a card I got wrong later in the same deck | TASK-7.4, TASK-5.6 |
| 55000 | TASK-7.6 | E07-S08 | High | feature | Resume an unfinished deck from Home | TASK-7.4, TASK-7.5 |
| 64000 | TASK-7.7 | E07-S05 | High | feature | End a deck early and see the summary so far | TASK-7.4 |
| 65000 | TASK-7.8 | E07-S07 | High | feature | Hear when a new situation level unlocks | TASK-7.4, TASK-5.6, TASK-6.2 |
| 66000 | TASK-7.9 | E07-S09 | High | feature | Choose to discard an unfinished deck when starting a new one | TASK-7.6 |
| 78000 | TASK-7.13 | E07-S11 | High | feature | Get decks of the size I chose in Settings | TASK-10.2, TASK-7.3, TASK-7.15 |

**TASK-8 Browse the chart**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 39000 | TASK-8.1 | E08-S01 | High | feature | View the chart grid for a chosen seat and situation | TASK-1.6, TASK-1.7, TASK-2.9 |
| 67000 | TASK-8.2 | E08-S02 | High | feature | See a chart cell's details | TASK-8.1, TASK-1.3 |
| 68000 | TASK-8.3 | E08-S03 | High | feature | Read the chart's justification for a spot | TASK-8.1 |
| 69000 | TASK-8.4 | E08-S04 | High | feature | View all 169 hands coloured by tier | TASK-8.1, TASK-1.3 |

**TASK-9 Track mastery and rank**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 56000 | TASK-9.1 | E09-S01 | High | feature | See my mastery per category on Progress | TASK-2.9, TASK-2.5, TASK-1.11, TASK-1.10, TASK-5.6, TASK-7.5 |
| 57000 | TASK-9.2 | E09-S04 | High | feature | Earn the Apprentice and Regular ranks | TASK-9.1, TASK-1.11, TASK-5.6, TASK-7.5 |
| 58000 | TASK-9.3 | E09-S05 | High | feature | Reach the Solid and Casino-ready ranks | TASK-9.2 |
| 59000 | TASK-9.4 | E09-S03 | High | feature | See how well I recall cards I once missed | TASK-9.1, TASK-7.5 |
| 71000 | TASK-9.5 | E09-S02 | High | feature | See my last 30 decks and my totals on Progress | TASK-9.1, TASK-7.4, TASK-7.7, TASK-7.5, TASK-7.9 |
| 72000 | TASK-9.6 | E09-S10 | High | feature | Use a deck, a lesson, the chart and Progress with no network | TASK-2.4, TASK-7.4, TASK-8.1, TASK-8.4, TASK-9.1, TASK-9.5, TASK-3.3, TASK-7.3 |
| 73000 | TASK-9.7 | E09-S08 | High | feature | See my current rank on Home | TASK-9.2, TASK-2.9, TASK-7.7 |
| 74000 | TASK-9.8 | E09-S06 | High | feature | Keep my best rank when my current rank drops | TASK-9.2, TASK-9.7, TASK-2.5 |
| 75000 | TASK-9.9 | E09-S07 | High | feature | See what I need for the next rank | TASK-9.3, TASK-9.8 |
| 76000 | TASK-9.10 | E09-S09 | High | feature | See a rank change in the deck summary | TASK-9.2, TASK-7.4, TASK-7.7, TASK-7.8 |

**TASK-10 Tune the drills**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 77000 | TASK-10.2 | E10-S01 | High | feature | Choose my deck size in Settings | TASK-2.9, TASK-2.5 |

### M3 Release 1 (m-2): 25 stories

**TASK-1 Trust every answer to the chart**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 82000 | TASK-1.12 | E01-S11 | Low | feature | Refresh the bundled chart from TLH Trainer with one command | TASK-1.2 |

**TASK-2 Launch and choose**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 79000 | TASK-2.10 | E02-S11 | Medium | feature | Update to a new version without losing progress | TASK-2.6, TASK-2.4 |
| 83000 | TASK-2.11 | E02-S10 | Medium | feature | Recognise LimitFlash by its own logo icon | TASK-2.3 |
| 84000 | TASK-2.12 | E02-S12 | Medium | feature | Tap every control comfortably on an iPhone | TASK-2.9 |
| 85000 | TASK-2.13 | E02-S13 | Medium | feature | Use every screen with assistive technology | TASK-2.9, TASK-2.7, TASK-2.10 |
| 86000 | TASK-2.14 | E02-S14 | Medium | feature | Read how to set up and install LimitFlash | TASK-2.3 |

**TASK-3 Learn the chart**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 95000 | TASK-3.11 | E03-S10 | Medium | feature | Answer lesson practice cards without a countdown | TASK-10.4, TASK-3.7 |
| 101000 | TASK-3.10 | E03-S11 | Medium | feature | Open the Focus drill without doing any lesson | TASK-10.1, TASK-3.9 |

**TASK-5 Drill Advanced: make the play**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 87000 | TASK-5.11 | E05-S11 | Medium | feature | Deal re-raise cards only with hands my open-raise could hold | TASK-5.7, TASK-5.3 |
| 89000 | TASK-5.12 | E05-S12 | Medium | feature | Answer Advanced cards from the keyboard | TASK-5.10 |

**TASK-6 Learn from each answer**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 90000 | TASK-6.8 | E06-S08 | Medium | feature | See Time's up and the chart answer when a card times out | TASK-6.5, TASK-1.9 |
| 91000 | TASK-6.9 | E06-S09 | Medium | feature | Keep card and feedback motion short and off when I ask for reduced motion | TASK-6.2 |

**TASK-7 Review the deck**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 80000 | TASK-7.10 | E07-S10 | Medium | feature | Keep my deck running when an app update arrives | TASK-2.10, TASK-7.3 |
| 81000 | TASK-7.14 | E07-S14 | Medium | feature | Get the next card and the feedback without waiting | TASK-7.13 |
| 88000 | TASK-7.11 | E07-S13 | Medium | feature | Favour hands near the decision edge in new Advanced cards | TASK-7.2, TASK-1.3, TASK-5.11 |
| 96000 | TASK-7.16 | E07-S15 | High | feature | Keep the answer timer fixed for the whole deck | TASK-10.4, TASK-7.13, TASK-7.5 |
| 99000 | TASK-7.12 | E07-S12 | High | feature | Play Focus drills as decks | TASK-10.1, TASK-7.9, TASK-7.2 |

**TASK-9 Track mastery and rank**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 100000 | TASK-9.11 | E09-S11 | Medium | feature | Count Focus cards toward my levels, mastery and rank | TASK-10.1, TASK-7.12, TASK-5.6, TASK-9.5, TASK-9.4, TASK-9.3 |
| 103000 | TASK-9.12 | E09-S12 | Medium | feature | Reset my progress to a fresh start | TASK-10.2, TASK-10.3, TASK-10.6, TASK-7.6, TASK-7.13, TASK-9.8, TASK-9.5, TASK-3.3, TASK-3.5 |

**TASK-10 Tune the drills**

| Ord | Task | Plan ID | Priority | Type | Title | Depends on |
|---|---|---|---|---|---|---|
| 92000 | TASK-10.3 | E10-S02 | Medium | feature | Choose an answer timer in Settings | TASK-10.2 |
| 93000 | TASK-10.4 | E10-S03 | Medium | feature | Answer against a countdown that times the card out at zero | TASK-10.3, TASK-4.1, TASK-5.10, TASK-1.9 |
| 94000 | TASK-10.5 | E10-S04 | Medium | feature | Pause the countdown while the app is hidden | TASK-10.4 |
| 97000 | TASK-10.7 | E10-S07 | High | feature | Open the Focus drill chooser from Home | TASK-2.9, TASK-5.6 |
| 98000 | TASK-10.1 | E10-S05 | High | feature | Start a Focus drill dealt only from my chosen seat group and level | TASK-10.7, TASK-2.5, TASK-5.7, TASK-5.10 |
| 102000 | TASK-10.6 | E10-S06 | Medium | feature | See which Focus choices are locked or have no spots | TASK-10.1, TASK-10.7, TASK-1.6 |


## Traceability summary
The full clause-level matrix is in [rtm.md](rtm.md): 207/207 clauses covered, each traced to story acceptance criteria. In round 4, every clause in every judged scope was given the verdict "covered" (E04–E10 verdicts are carried forward from round 3).

| Requirement | Stories |
|---|---|
| REQ-001 Bundled chart | TASK-1.2 |
| REQ-002 Drillable spots | TASK-1.6, TASK-5.7 |
| REQ-003 Seat groups | TASK-1.10, TASK-5.8, TASK-6.3 |
| REQ-004 Tiers | TASK-1.3, TASK-1.4, TASK-3.1, TASK-8.4 |
| REQ-005 Legal answers | TASK-1.7, TASK-1.8, TASK-5.10, TASK-6.3, TASK-6.5, TASK-8.1, TASK-8.2 |
| REQ-006 Advanced grading | TASK-1.8 |
| REQ-007 Basic grading | TASK-1.4, TASK-4.1 |
| REQ-008 Timed-out cards | TASK-1.9, TASK-6.8, TASK-10.4 |
| REQ-009 Accuracy | TASK-1.11 |
| REQ-010 Home | TASK-2.1, 2.9, 3.1, 3.5, 3.9, 4.1, 5.8, 7.6, 7.12, 8.1, 9.1, 9.7, 9.8, 10.2, 10.7 |
| REQ-011 Installable | TASK-2.3 |
| REQ-012 Lessons | TASK-3.1, 3.2, 3.3, 3.4, 3.6, 3.7, 3.8 |
| REQ-013 Lesson examples match chart | TASK-3.1, 3.6, 3.7, 3.8 |
| REQ-014 Lessons never block drills | TASK-3.2, 3.4, 3.6, 3.7, 3.8, 3.9, 3.10, 3.12 |
| REQ-015 Basic card | TASK-4.1, 4.2 |
| REQ-016 Advanced card | TASK-5.2, 5.3, 5.4, 5.5, 5.8, 5.9, 5.10 |
| REQ-017 Concrete prior action | TASK-5.1, 5.2, 5.3, 5.4, 5.5, 5.8 |
| REQ-018 Reachable re-raise hands | TASK-5.11, 7.11 |
| REQ-019 Situation levels | TASK-5.6, 5.7, 7.5, 7.8 |
| REQ-020 Focus drill | TASK-9.11, 10.1, 10.6, 10.7 |
| REQ-021 Answer feedback | TASK-6.1–6.7 |
| REQ-022 Reason text | TASK-6.3, 6.6 |
| REQ-023 Decks | TASK-7.3, 7.5, 7.7, 7.13, 7.16, 9.5 |
| REQ-024 Spaced repetition | TASK-7.1, 7.3 |
| REQ-025 Deck composition | TASK-7.2, 7.3, 7.12, 7.13 |
| REQ-026 Advanced new-card mix | TASK-7.11 |
| REQ-027 Deck summary | TASK-7.4, 7.5, 7.8, 7.12, 9.10 |
| REQ-028 Resume deck | TASK-7.6, 7.9, 7.15 |
| REQ-029 Chart viewer | TASK-8.1–8.4 |
| REQ-030 Progress | TASK-9.1, 9.4, 9.5 |
| REQ-031 Readiness rank | TASK-9.2, 9.3, 9.8, 9.9 |
| REQ-032 Reset progress | TASK-9.12 |
| REQ-033 Settings | TASK-7.16, 10.2, 10.3, 10.4 |
| REQ-034 Answer timer | TASK-3.11, 10.4, 10.5 |
| REQ-042 Answer record | TASK-1.9, 2.5, 3.2, 3.6, 7.15, 10.1 |
| REQ-043 On-device storage | TASK-2.5, 2.6, 2.7 |
| REQ-057 Deck record | TASK-7.4, 7.7, 7.9, 7.12, 7.13, 7.15 |
| REQ-044 Card speed | TASK-7.14 |
| REQ-045 Offline launch | TASK-2.4, 9.6 |
| REQ-046 Accessibility | TASK-2.1, 2.9, 2.12, 2.13, 4.4, 5.12, 6.2, 6.4, 6.5, 6.7, 8.1, 8.4 + global DoD |
| REQ-047 Screen sizes | TASK-1.1, 2.1, 2.9, 4.3, 5.8, 5.10, 6.4, 6.7 + global DoD |
| REQ-048 Testable pure logic | TASK-1.1, 1.5, 4.1, 4.2, 5.7 + global DoD |
| REQ-049 Privacy | TASK-2.1, 2.8, 2.15 + global DoD |
| REQ-050 Look and feel | TASK-2.11, 2.15, 4.3, 6.9 |
| REQ-051 Hosting | TASK-2.2, 2.3, 2.4 |
| REQ-052 CI | TASK-1.1 |
| REQ-053 App updates | TASK-2.10, 7.10 |
| REQ-054 Licence and README | TASK-2.14 |
| REQ-055 App icons | TASK-2.11 |
| REQ-056 Chart refresh tool | TASK-1.12 |

Mechanically, no clause is uncovered. These coverage gaps are still flagged by open judge findings:
- REQ-011.2 and REQ-011.3 (installing on Mac and iPhone) are covered only by manual release checks in the DoD of TASK-2.3.
- REQ-018 is a Should, but it is enforced only from M3 (TASK-5.11, TASK-7.11). Until then, M2 deals level-5 re-raise cards with uniformly drawn hands.
- REQ-014.3: the exclusion from mastery and rank is proved only at the shared counted-answers selector.
- REQ-010.1 (Must) lists a Focus drill entry, but that entry ships in M3 (TASK-10.7).

## Where to start
**Ready now** (`backlog task list --ready -l dream-limit-flash`):
- TASK-1.1 Bootstrap a self-checking project with CI (M1, High, no dependencies)
- TASK-5.1 Classify a prior action into its situation with TLH Trainer's rules (M2, High, no dependencies)

**First 5 stories in build order (M1, by ordinal):**
1. **TASK-1.1** Bootstrap a self-checking project with CI. Every other story depends on it: strict TS, lint, Vitest, Playwright and GitHub Actions.
2. **TASK-1.2** Read any chart cell from the bundled full-ring chart. It is the single source of truth (G-1) and comes with a manifest checksum test.
3. **TASK-1.3** Compute every hand's tier from the chart. Basic mode, lesson 1 and the Tiers view all use it (6/14/21/32/96).
4. **TASK-1.4** Grade a Basic tier answer. It is the grading rule the skeleton's feedback shows.
5. **TASK-1.5** Provide one seeded random source for every random choice. TASK-4.1 needs it for seeded suits, and the Advanced draws and deck composition need it too.

The skeleton then continues with TASK-2.1 (Home), TASK-2.2 (Pages deploy), TASK-4.1 (deal a Basic card) and TASK-6.1 (graded feedback, Continue). (The vision names Claude Code agents working via /doit as the builders.)

## Deferred, out of scope and waiting room
**Out of scope (requirements.md):**
- 6-max and heads-up charts (later release).
- Post-flop decisions, full hands and bots.
- Accounts, servers, cloud sync and moving progress between devices (Q-13).
- No-limit, tournaments and stack depth.
- 10-handed tables and the 5 spots unreachable at 9 seats (Q-29, Q-42a).
- Onboarding for other users (Q-19).

**Waiting room:**
- "Which hand is stronger?" comparison cards.
- Export/import of progress.
- Daily goal and streaks.
- A shared chart package for LimitFlash and TLH Trainer.

**Deferred within the plan (M3, 25 stories):**
- Real logo icons (M2 ships placeholder "LF" icons).
- Update notice.
- 44 px audit tooling (TASK-2.12) and the all-screen axe scan.
- LICENSE and README.
- Reachable re-raise hands and edge-weighted new cards.
- Keyboard shortcuts.
- The timer and Time's-up feedback.
- Reduced motion.
- The Focus drill and its chooser.
- Focus counting toward rank.
- Reset progress.
- The chart refresh tool (Could).

## Assumptions, risks and open concerns
**Assumptions (requirements.md):**

| ID | Assumption | Owner |
|---|---|---|
| A-1 | TLH Trainer's full-ring chart is sound enough to teach as correct long-term play | User |
| A-2 | The derived tiers (6/14/21/32/96) are acceptable plain-English classes | User |
| A-3 | iPhone Safari keeps an installed PWA's IndexedDB data during active use | Claude |
| A-4 | Each spot's answer depends only on seat and situation, not on how many limpers or callers there are | Claude |

**Risks (vision.md):**

| ID | Risk | Mitigation |
|---|---|---|
| R-1 | Rote memorisation | Reasons, lessons and the chart shown after each answer |
| R-2 | The chart copy drifts from TLH Trainer | Recorded version, checksum test and refresh tool |
| R-3 | Drilling becomes a chore | Short decks, summaries, level unlocks |
| R-4 | Progress is separate per device | Accepted by the user; Progress says so |
| R-5 | Safari evicts storage | Installed PWA; the REQ-030.8 warning; export stays in the waiting room |
| R-6 | Some chart spots are rare or odd | Resolved by the 47-spot rule |

**Known workspace risk: the iCloud folder.** The project lives in `~/Documents/claudeworkspaces/limitflash`, which is an iCloud-synced folder. This brings the same conflict-copy risk that TLH Trainer documented (vision §7). It was noted at Q-1 when the user chose "Init here", and no mitigation is recorded. Conflict copies of `backlog/tasks/*.md` or `.git` files could corrupt the backlog or the repo.

**Open findings at PASS (round 4), 7 MEDIUM:**

| ID | Owner | Issue |
|---|---|---|
| J-E04-E04-S02#AC3 | weaver | The e2e uses "a fixed test seed", but no story defines how an e2e test injects a seed. It also depends on the TASK-6.1 Continue control without declaring that dependency. Open since round 2. |
| J-E05-TASK-5.1 | weaver | Still typed task, with function-level ACs only. Downgraded from HIGH. |
| J-E05-TASK-5.8 | weaver | Too big: 5 requirements in one story. |
| J-E07-TASK-7.5 | weaver | Bundles the cross-epic counted-answers selector. TASK-5.6's retry exclusion has to be retrofitted. |
| J-E07-TASK-7.15 | weaver | Not vertical: its ACs check storage only. AC1 says "Advanced (or Basic)". |
| J-E10-TASK-10.7 | **user** | REQ-010.1 (Must) includes the Focus entry, but TASK-10.7 ships in M3. TASK-10.7 and TASK-10.1 are High although REQ-020 is Should. The deviation is not stated. Raised since round 2 and never put to the user. |
| J-E10-TASK-10.1 | weaver | Hidden dependency on the answer/next-card loop (TASK-6.2, TASK-7.12). |

**Open findings at PASS, 24 LOW:**
- E01:
  - E01-S02#AC1 hard-codes the chart SHA, which breaks after a refresh.
  - E01-S12's benefit is worded clumsily.
- E02:
  - The width sample sets in the DoD are inconsistent.
  - The install checks are manual.
  - E02-S01's Covers list is incomplete.
- E03:
  - E03-S12's exclusion is proved only at the selector.
  - E03-S09#AC3 has a tagging problem.
  - E03-S06 and E03-S01 are too large.
- E04: the "Ace of spades" text label has no AC.
- E05:
  - TASK-5.11 milestone gap (REQ-018 is enforced only in M3).
  - TASK-5.7 declares only transitive dependencies.
- E06: TASK-6.4's 375×667 fit has no AC.
- E07:
  - **J-E07-REQ-023.4 (user-owned):** whether a retry answered Wrong is retried again.
  - TASK-7.2 has an REQ-018 gap in the MVP.
- E08: E08-S01 is too large.
- E09:
  - "Top rank reached" is not in REQ-031.7.
  - **J-E09-REQ-030.4 (user-owned):** the last-30-decks chart plots finished decks only.
  - TASK-9.7#AC4 tagging, and a missing dependency on TASK-9.3.
- E10:
  - TASK-10.4 does not test Focus timing.
  - TASK-10.6#AC1 does not name the group.
- GLOBAL:
  - TASK-1.5 priority. Since fixed: the live backlog shows High.
  - story-map.md is stale. The header now reads v1.5, but the release grid still puts resume deck, deck size and the full offline e2e in M3, although the live backlog has them in M2. The map says the grid is indicative only.
  - The 44 px measuring helper (TASK-2.12) arrives late, in M3, so M1 and M2 stories must measure touch targets ad hoc.

**Concerns about the process (from the artifacts):**
- PASS for E04–E10 rests on round-3 judgments that were not re-run in round 4. Those epics did get the new global DoD items (44 px, 320–1440 px). GLOBAL judged those items consistent, but no per-epic judge re-checked E04–E10 against them.
- The final E02 judgment came after Claude reworded three ACs. The user did not review those edits.
- Three findings are owned by the user (J-E10-TASK-10.7, J-E07-REQ-023.4, J-E09-REQ-030.4). They stand on Claude's interpretations, with no user decision recorded.

## Artifact index
**Dream folder:** `/Users/gregwhite/Documents/claudeworkspaces/limitflash/dreams/limit-flash/`

| File | What it holds |
|---|---|
| `state.json` | Stage "report", baseline 1.5, judge_round 4, notes on round 4 |
| `journal.md` | Stage-by-stage log |
| `qa-log.md` | Q-1..Q-45 |
| `gates.md` | 15 coverage gates |
| `vision.md` | Approved vision (G1) |
| `requirements.md` | Baseline v1.5 |
| `story-map.md` | Backbone, release grid, waves |
| `rtm.md` | Traceability matrix, 207/207 |
| `coverage-1.json` .. `coverage-4.json` | Mechanical check per round |
| `judgment-1.md` .. `judgment-4.md` | Verdict and findings per round |
| `judgments/round-1/` .. `judgments/round-4/` | `E01.json`..`E10.json`, `GLOBAL.json`. In round 4, E04–E10 carry `"round": 3` |
| `plan/map.json` | Epics, milestones, global DoD |
| `plan/epics/E01.json` .. `plan/epics/E10.json` | Woven stories per epic |
| `plan/weave-plan.json`, `plan/check-plan.json` | Merged plan and check input |
| `plan/id-map.json` | Plan IDs → Backlog IDs |
| `report.md` | This report |

**Backlog.md** (`/Users/gregwhite/Documents/claudeworkspaces/limitflash/backlog/`):
- Milestones: m-0 M1 Walking skeleton, m-1 M2 MVP, m-2 M3 Release 1.
- Epics: TASK-1..TASK-10.
- Stories: TASK-n.m, label `dream-limit-flash`.
- Docs:
  - doc-1 "LimitFlash — Vision"
  - doc-2 "LimitFlash — Requirements v1.5"
  - doc-3 "LimitFlash — Story map"

  All three are under `backlog/docs/dreams/limit-flash/`.
