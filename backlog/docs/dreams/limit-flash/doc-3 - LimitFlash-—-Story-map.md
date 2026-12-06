---
id: doc-3
title: LimitFlash — Story map
type: specification
created_date: '2026-12-06T05:19:00Z'
updated_date: '2026-12-06T05:48:00Z'
tags:
  - dream-limit-flash
---
# Story map: LimitFlash

Baseline: requirements v1.5 (50 requirements, 207 active clauses). The live backlog (103 stories) is the authority for each story's milestone; the release grid below is the original map and is indicative only. Plan: `plan/map.json`.

## Backbone (epics, left to right)

| Key | Epic (user activity) | Wave | Clauses |
|---|---|---|---|
| E01 | Trust every answer to the chart | 1 | REQ-001–007, 008.1, 009, 042.1–2, 042.4, 047.1, 048, 052, 056 |
| E02 | Launch and choose | 2 | REQ-010.1, 011 (incl. 011.4), 042.3, 043, 045.1–2, 046.1, 046.4, 047.2, 049, 050.1, 050.3, 051, 053.1, 053.3, 054, 055 |
| E03 | Learn the chart | 6 | REQ-010.4, 012, 013, 014, 034.4 |
| E04 | Drill Basic: name the tier | 3 | REQ-015, 046.3, 047.3, 050.2 |
| E05 | Drill Advanced: make the play | 3 | REQ-016, 017, 018, 019.1–5, 046.3 |
| E06 | Learn from each answer | 4 | REQ-008.2, 021, 022, 046.2, 050.4 |
| E07 | Review the deck | 5 | REQ-010.3, 019.6, 023, 024, 025, 026, 027 (except .3), 028, 044, 053.2, 057 |
| E08 | Browse the chart | 3 | REQ-029 |
| E09 | Track mastery and rank | 6 | REQ-010.2, 020.4, 027.3, 030, 031, 032, 045.3 |
| E10 | Tune the drills | 4 | REQ-020.1–3, 033, 034.1–3 |

E01 comes first. It is named for what the learner relies on: every tier, grade and chart view comes from one verified chart (vision principle 1, G-1). It also holds the project bootstrap, because every other activity builds on it. E02–E10 follow the vision's journey order: Launch, Learn, Basic, Advanced, Feedback, Decks, Browse, Mastery, Tune.

## Release grid

| | E01 Trust the chart | E02 Launch and choose | E03 Learn the chart | E04 Drill Basic | E05 Drill Advanced | E06 Learn from each answer | E07 Review the deck | E08 Browse the chart | E09 Mastery and rank | E10 Tune the drills |
|---|---|---|---|---|---|---|---|---|---|---|
| **M1 Walking skeleton** | Bootstrap: strict TS, Vite/React, Vitest, Playwright (Chromium+WebKit), one npm command per check, CI. Bundle chart + manifest, decode cells, compute tiers, grade a Basic answer | Home with Basic drill entry, TLH palette; deploy to GitHub Pages under the project path after checks pass | — | Deal one Basic card (random suits, 5 tier answers) | — | Show the grade and the chart tier for a Basic answer, then Continue | — | — | — | — |
| **M2 MVP** | Checksum test; 47 drillable spots on 9 seats; legal answers (BB limpers Check/Raise); Advanced grading with Major rules; seat groups and "<seat> (<group>)" label; accuracy figure; answer record shape with deck/lesson id; pure-module lint rule + seeded RNG | All Home entries; IndexedDB storage with persist, migration, unreadable/unavailable errors; manifest + placeholder "LF" icons at 180/192/512 px + install on Mac/iPhone; service worker offline launch ≤ 2 s; CSP/no third-party requests | 7 lessons as data with structured chart examples; 5 practice cards per lesson; tick on completion; replay; drills never blocked; "Start here" | Card set of 169 classes; code-drawn cards; tier shortcuts 1–5; fits 375×667 | Advanced card with table diagram, highlighted seat labelled "<seat> (<group>)", prior-action markers + text; prior-action generator for all 8 situations + classifier; level rules 1–6 | Full feedback: grade text/colour/icon + Major, user vs chart answer + "also OK", reason templates (Advanced + Basic), 13×13 spot grid and tier grid with highlight | Leitner boxes 1–5 with fake-clock tests; stored deck record (id, mode, filter, size, times, status in progress/finished/discarded); deck of 20 with progress, End deck, retry cards (max 5); due-first composition, seeded; summary; level-unlock notice | Seat/situation picker (drillable only), cell letters/colours/borderline mark, cell details, justification text, Tiers view | Progress: mastery per category (last 50, "Not enough cards yet"), last-30-decks chart, totals, per-device note, missed-card recall; rank ladder Novice→Casino-ready with drop + best; next-rank conditions; rank on Home; rank change in summary | — |
| **M3 Release 1** | `npm run chart:refresh` tool (Could) | Logo icons 180/192/512 + maskable replacing the placeholders; "Update available" notice that keeps data; touch targets ≥ 44 px; all-screen axe scan; LICENSE + README | Lesson practice cards never timed | — | Reachable hands in re-raise spots; action shortcuts F/C/K/R | Time's up feedback; text not colour alone; ≤ 200 ms motion, reduced-motion off | Edge-weighted new Advanced cards (≤ 20% obvious folds); resume unfinished deck + discard prompt (deck record status discarded); no reload during a deck; speed budget (100 ms local / 500 ms CI p95) | — | Reset progress (confirm, keeps settings); Focus cards count toward mastery/rank; full offline e2e (deck, lesson, chart, Progress) | Settings: deck size 10/20/30/50, timer Off/3/5/10 s; countdown with pause when hidden, time-out at zero; Focus drill chooser (seat group × level, locked/"No spots" disabled) |

v1.1 (Q-41): REQ-003 is now Must, so seat groups and the "<seat> (<group>)" label are in M2. Placeholder "LF" icons (REQ-011.4) let the M2 MVP install. The real logo icons (REQ-055) stay in M3. Answer records carry their deck or lesson id (REQ-042.4), and deck records (REQ-057) feed Progress's last-30-decks chart and decks-finished total.

## Walking-skeleton path (M1)

1. E01: bootstrap the repo (strict TS, ESLint/Prettier, Vitest, Playwright, `npm run` lint/typecheck/test/e2e, GitHub Actions CI).
2. E01: bundle `full-ring.json` with its manifest, decode cells and compute the 169 tiers. Grade a Basic answer (REQ-007).
3. E02: Home with a Basic drill entry. The deploy job publishes to GitHub Pages under `/limitflash/` once checks pass.
4. E04: Basic drill deals one card (a concrete deal of a hand class) with the five tier answers.
5. E06: the answer is graded and the feedback shows the grade and the chart tier. Continue deals the next card.

## Waves (order in which epics are written; deps may only point to earlier waves)

- **Wave 1:** E01. Chart, seats, tiers, legal answers, grading, accuracy, record shape, bootstrap/CI.
- **Wave 2:** E02. App shell, Home route table, storage, deploy.
- **Wave 3:** E04, E05, E08. The two card types and the chart viewer; each registers its Home entry (needs E02).
- **Wave 4:** E06, E10. Feedback needs both card types. Settings and the timer need storage and cards. The Focus chooser needs the level rules from E05.
- **Wave 5:** E07. The deck loop needs feedback and Continue (E06), deck size and the Focus filter (E10), storage (E02) and levels (E05).
- **Wave 6:** E03, E09. Lesson practice cards are graded, recorded and scheduled like deck cards, and are never timed (E07, E10). Progress and rank need deck history and the summary (E07). Reset clears decks and lesson ticks.
(Waves renumbered after judge round 2 so the M1 Basic drill and feedback stories can declare their dependency on Home and deploy.)

The map uses six waves, more than the usual 1–3. Each wave boundary is a real build dependency: card → feedback → deck loop → mastery/lessons. Folding them together would mean either hidden cross-epic dependencies or epics named after layers.

## Ordering rationale

- The skeleton comes first and proves the riskiest integration end to end: chart data, tier derivation, grading, UI and Pages deploy.
- Within M2, the riskiest pure logic is built first because every screen depends on it: chart decode, Advanced grading, prior-action generation with its classifier, and Leitner scheduling with deck composition.
- Clause placement keeps dependencies pointing at earlier waves. The level rules (REQ-019.1–5) sit with Advanced drill, so Focus (E10) and decks (E07) can use them. The level-unlock notice (REQ-019.6) sits with the deck summary. The rank change in the summary (REQ-027.3) and Focus counting toward rank (REQ-020.4) sit with mastery. "Resume deck" on Home (REQ-010.3) sits with decks, the rank on Home (REQ-010.2) with mastery, and "Start here" (REQ-010.4) with lessons. Time-out grading (REQ-008.1) is a pure rule in E01. Its feedback (REQ-008.2) is in E06.
- Clauses that apply everywhere (REQ-046.1, 047.2, 048.2, 048.4, 049.1) are also global DoD items. Each is still assigned to the epic that sets up the check: E01 for lint and coverage, E02 for axe, viewport and CSP.
- REQ-045.3 (a full deck, a lesson, the chart viewer and Progress all work offline) sits with E09 in the last wave. Only then do all four screens exist.
