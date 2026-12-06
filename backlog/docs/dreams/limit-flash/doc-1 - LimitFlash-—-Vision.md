---
id: doc-1
title: LimitFlash — Vision
type: specification
created_date: '2026-12-06T04:11:00Z'
updated_date: '2026-12-06T04:11:00Z'
tags:
  - dream-limit-flash
---
# Vision: LimitFlash

Status: APPROVED by user on 2026-12-05
Dream slug: limit-flash

## 0. Vision statement

**Purpose.** LimitFlash is a flashcard trainer for one decision only: what to do with your two hole cards before the flop at a full-ring fixed-limit Texas Hold'em table. It teaches the full-ring starting-hand chart in short lessons, then drills it until the right answer is automatic. Basic mode asks how good a hand is (Premium, Strong, Playable, Speculative, Trash). Advanced mode gives you a seat and what the players before you did, and asks for the action the chart takes. Every answer is graded against the chart with the reason shown. Your mastery rolls up into a readiness rank, so you know when your preflop play is casino-ready.

**What it looks like (roughly).** A sibling of TLH Trainer: the same calm, modern style and big-index cards, built mobile-first. It installs as an app on a Mac or an iPhone and works offline. Home offers *Learn*, *Basic drill*, *Advanced drill*, *Chart* and *Progress*. A drill card shows two large hole cards. In Advanced mode it also shows a small full-ring table diagram with your seat highlighted ("UTG+1 (Early)") and the action before you ("2 limpers"), and only the answer buttons that are legal in that spot (Fold / Check / Call / Raise). After you answer, the card shows the grade (Correct / Acceptable / Wrong, with Major mistakes flagged), the chart action, a one-line reason, and the 13×13 chart with your hand highlighted. A tap moves to the next card. Decks are 20 cards by default and end with a summary.

**Key principles.**
1. **One source of truth.** Every answer, tier, lesson and chart view comes from one full-ring chart, the same data TLH Trainer uses. The modes can never disagree.
2. **Teach, then drill.** Every grade shows its reason; lessons come before drills; mistakes come back sooner.
3. **Fast reps.** A card takes seconds and never makes you wait; decks are short.
4. **Honest mastery.** Rank comes from measured, recent accuracy across every situation, not from volume played.
5. **Private and offline.** No account, no server-side data; progress stays on the device.
6. **Simple to build and prove.** Pure, headless-testable chart and scheduling logic, with deterministic seeded tests.

## 1. Problem and purpose
- The problem, in the user's words: "I'd like to create a flashcard-style training application that just deals with the hole cards ... Player is ranked on how well he plays according to what the charts say he should do for successful long term play."
- Why it matters / why now: Preflop is the decision made on every hand, and the most chart-driven one. TLH Trainer (v1.0, complete) teaches through full hands, so you only see a given preflop spot occasionally. Isolated drilling gives many more reps per minute, and they can be fitted into spare moments on a phone.
- What happens today without this product: Learning the chart by staring at a grid, or waiting for the spot to come up in a full trainer hand.

## 2. Goals (measurable outcomes)
- G-1: **Trustworthy answers.** Every graded answer and every tier matches the full-ring chart data. Measured by an automated test that checks all 52 chart spots × 169 hand classes, plus every tier, against the data; 100% must pass.
- G-2: **Casino-ready preflop.** The user reaches the Casino-ready rank, defined as at least 95% Correct-or-Acceptable over the last 200 Advanced cards, covering every situation, with no Major error in the last 100 (Q-16).
- G-3: **Mistakes don't repeat.** Spaced repetition works: on cards the user previously got Wrong, accuracy on the next review is at least 80% once the user has finished 10 decks.
- G-4: **Fast reps.** The next card appears within 100 ms of tapping to continue, so a 20-card deck takes about 2 minutes for a practised user.
- G-5: **Anywhere, offline.** After the first visit, the app launches and drills with no network on a Mac (Safari or Chrome) and on an iPhone (Safari, Add to Home Screen).

## 3. Stakeholders and user classes
| User class | Description | Goals | Skill level | Frequency of use | Priority |
|---|---|---|---|---|---|
| Learner (the user) | Single user on their own Mac and iPhone, no account (Q-19) | Learn the full-ring preflop chart until it is automatic | Knows the rules; learning strategy (same user as TLH Trainer) | Short, frequent sessions, often on the phone | Primary |
| Builder agents | Claude Code agents implementing stories via /doit | Pure, testable logic, clear specs | — | Throughout development | Secondary |
| Casual visitor | Anyone who finds the public URL (Q-18) | — (not designed for) | — | Rare | Not a target; they must not see anyone else's data (there is none on the server) |

## 4. Core experience
- The "magic moment": you fold a hand you used to play, the card says **Correct**, and you realise you knew it without thinking.
- Top user activities in journey order (story-map backbone):
  1. **Launch and choose**: open the installed app (Mac or iPhone) and pick Learn, a drill, the Chart or Progress.
  2. **Learn the chart**: short lessons (hand tiers, position, facing limpers, facing a raise, 3-bets and the blinds), each ending in a few practice cards.
  3. **Drill Basic: name the tier**: see two hole cards and pick Premium / Strong / Playable / Speculative / Trash.
  4. **Drill Advanced: make the play**: see the hand, your exact seat and its group, and the action before you, then choose a legal action (Fold / Check / Call / Raise).
  5. **Learn from each answer**: grade, chart action, reason, and the chart with your hand highlighted.
  6. **Review the deck**: summary after each deck (score, mistakes, what's coming back for review), or keep going.
  7. **Browse the chart**: a reference 13×13 grid for any seat and situation.
  8. **Track mastery and rank**: accuracy by mode, seat group and situation; situation levels unlocked; readiness rank.
  9. **Tune the drills**: deck size and an optional answer timer ("Table speed").

## 5. Scope
- In scope (first release):
  - Full-ring (9–10 player) fixed-limit preflop only (Q-5).
  - Chart data copied from TLH Trainer's full-ring chart with its version recorded (Q-2).
  - Tutorial lessons with practice cards, and a chart viewer (Q-8).
  - Basic mode: pick one of 5 tiers derived from the chart (Q-3, Q-17).
  - Advanced mode: exact seat plus group (Q-9); all chart situations, unlocked by level (Q-10); only legal actions offered.
  - Correct / Acceptable / Wrong grading with Major flag (Q-6); per-card feedback with the chart (Q-15).
  - Spaced-repetition scheduling (Q-7); 20-card decks with a summary (Q-14).
  - Mastery % and a readiness rank, Novice up to Casino-ready (Q-11, Q-16).
  - Optional answer timer (Q-12).
  - Offline PWA on GitHub Pages from a public repo; progress stored per device (Q-4, Q-13, Q-18).
- Later releases:
  - 6-max and heads-up charts (data exists in TLH Trainer).
- Explicitly NOT in scope:
  - Post-flop decisions, full hands, bots.
  - Accounts, servers, cloud sync, moving progress between devices (Q-13).
  - No-limit, tournaments and stack-depth considerations.
  - Onboarding aimed at other users (Q-19).
- Waiting room (good ideas parked):
  - "Which hand is stronger?" comparison cards.
  - Export/import of progress.
  - Daily goal and streaks.
  - A shared chart package used by both LimitFlash and TLH Trainer.

## 6. Platform and form
- A static web app installed as a PWA: Mac (Safari *Add to Dock* or Chrome install) and iPhone (Safari *Add to Home Screen*). Offline after the first visit. Single user, no account. Hosted on GitHub Pages from a public GitHub repo. Mobile-first layout that also works in a desktop window.

## 7. Constraints
- Technology: the same stack as TLH Trainer, so builder agents and tooling carry over: strict TypeScript, Vite, React, Vitest (with property tests), Playwright (Chromium and WebKit, which covers iPhone Safari's engine) with axe, ESLint/Prettier, and GitHub Actions CI.
- Chart content: the full-ring chart is TLH Trainer's own data (no third-party copyrighted chart).
- Budget: free hosting (GitHub Pages). Timeline: no deadline stated.
- Licensing: the public repo needs a licence choice (TBD in requirements).
- Workspace: the project is in an iCloud-synced folder (same conflict-copy risk TLH Trainer documented).

## 8. Glossary seeds
| Term | Meaning |
|---|---|
| Hand class | One of the 169 distinct starting hands: a pair (e.g. 77), suited (AKs) or offsuit (AKo). |
| Full ring | A 9–10 player table. |
| Seat | One of UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB. |
| Seat group | Early (UTG, UTG+1), Middle (MP, LJ, HJ), Late (CO, BTN), Blinds (SB, BB). Proposed grouping. |
| Situation | What happened before the user acts: unopened (folded to you), limpers, raise, raise and callers, re-raise (3-bet), blind defence. |
| Spot | A seat plus a situation: one of the 52 chart entries. |
| Tier | Basic mode's class: Premium, Strong, Playable, Speculative, Trash, derived from the chart. |
| Card | One drill question: a hand class (Basic) or a hand class in a spot (Advanced). |
| Deck | A run of cards (default 20) that ends in a summary. |
| Grade | Correct (chart action), Acceptable (borderline alternative), Wrong; Major marks a costly Wrong. |
| Readiness rank | Novice ... Casino-ready, earned from recent accuracy. |

## 9. Assumptions (falsifiable)
| ID | Assumption | Impact if wrong | Owner |
|---|---|---|---|
| A-1 | TLH Trainer's full-ring chart is sound enough to teach as "correct" long-term play. | Drills would teach mistakes. | User |
| A-2 | Tiers can be derived from the chart by the earliest seat at which a hand is played. Proposed: Premium = re-raises against an early raise; Strong = opens from UTG; Playable = opens by MP–HJ; Speculative = played only from late seats or after limpers; Trash = folded everywhere except a free check in the BB. | Tiers would be arbitrary or contradict Advanced mode. | Claude (confirm in requirements) |
| A-3 | iPhone Safari keeps a PWA's local storage long enough to hold progress for active use. | Progress could be lost on the phone; may need a warning. | Claude |
| A-4 | A public repo is fine because the app holds no personal data on the server. | — | User (accepted, Q-18) |

## 10. Risks and open questions
| ID | Risk / question | Mitigation / next step |
|---|---|---|
| R-1 | Rote memorisation without understanding (pre-mortem). | One-line reason on every card; lessons explain concepts; chart shown after every answer. |
| R-2 | The chart copy drifts from TLH Trainer's. | Record the source chart version; a test checks the copy matches its recorded version. |
| R-3 | Drilling becomes a chore (pre-mortem). | Short decks, summaries, visible level unlocks and rank. |
| R-4 | Separate progress per device means the rank on each device reflects only that device (Q-13). | Accepted by the user; Progress screen says progress is per device. |
| R-5 | Safari may evict storage for sites not used in a while. | Installed PWA; Progress screen notes the risk; export is in the waiting room. |
| R-6 | Some chart spots are rare or odd (e.g. UTG "facing a raise"). | Define in requirements how each situation is described and whether any spots are excluded. |
| Q-open-1 | Exact meaning of "Major" (which Wrong answers are costly). | Settle in requirements (proposed: folding a Premium hand, or playing a Trash hand). |
| Q-open-2 | Rank ladder steps and thresholds below Casino-ready. | Settle in requirements. |

## 11. Needs vs. proposed solutions
| The user proposed… | The underlying need is… |
|---|---|
| A tutorial on the ring charts | Understand *why* the chart says what it says, not just memorise it. |
| Basic hand identification (premium / garbage) | Instantly recognise a hand's strength, as a building block for positional decisions. |
| Position and how many players have bet, then check/call/raise/fold | Make the correct preflop action automatically, in the real spots of a full-ring game. |
| Player ranked by how well they follow the charts | Know objectively when preflop play is good enough for a real casino game. |

## Divergent explorations performed
- **Pre-mortem** (it's a year later and the app failed, why?) → rote memorisation without understanding (feedback with reasons, lessons); progress split across devices (user chose separate per device and accepts it); drilling becomes a chore (short decks, summaries, level unlocks); no definition of "done" (Casino-ready threshold, Q-16).
- **Stakeholder round table** (how each user class sees the app) → Learner: wants phone use and speed (iPhone PWA, Q-4, timer Q-12). Builder agents: want one chart source and headless logic (reuse TLH data, pure scheduling). Casual visitor via public URL: nothing to protect server-side, but no effort spent on them (Q-19).
- **Prior art scan** (existing approaches to the same problem) → Sklansky–Malmuth groups, Chen formula and equity rankings were considered for Basic mode. Chart-derived tiers were chosen so the modes agree (Q-3). Flashcard spaced repetition (Leitner/SM-2 family) was adopted (Q-7).
