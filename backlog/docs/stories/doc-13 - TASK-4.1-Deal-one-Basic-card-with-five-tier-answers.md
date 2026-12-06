---
id: doc-13
title: 'TASK-4.1: Deal one Basic card with five tier answers'
type: other
created_date: '2026-12-06T09:02:00Z'
updated_date: '2026-12-06T09:02:00Z'
---
# TASK-4.1: Deal one Basic card with five tier answers

Status: Done · Completed: 2026-12-06 · Epic: TASK-4 — Drill Basic: name the tier · Milestone: m-0 · Requirements: REQ-007, REQ-010, REQ-015, REQ-048 · Branch: doit/TASK-4.1

## What was asked
A learner opens the Basic drill from Home and sees one hand class as two concrete hole cards. Suited hands share a suit. Offsuit hands and pairs use two different suits. Five answers follow in the order Premium, Strong, Playable, Speculative, Trash. The pick is graded against the hand's chart tier. No seat, table or prior action is shown. The deal is a pure function of a seeded random source. Eight acceptance criteria and eight DoD items apply. Spec: doit/TASK-4.1/spec.md.

## Assumptions made without asking — please review
All were accepted by the orchestrator. The user has not reviewed them. Q-1..Q-4 below were also auto-accepted in autopilot.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | Card model is a port of the TLH Trainer subset: `Card` = rank×4+suit, `makeCard`, `cardRank`, `cardSuit`, `formatCard`. It lives in `src/core/cards/cards.ts` | yes | Task notes name the TLH model, and TASK-4.3 reuses it | Use string cards or `{rank,suit}` objects |
| A-2 | Display order is the class's first rank, then the second (higher first). Pair suits come in draw order | yes | Matches how the class is written | Random order |
| A-3 | Hole cards are `<ul aria-label="Hole cards">` with `<span role="img" aria-label="Queen of spades" data-card="Qs">` | yes | Stable test hook and screen-reader names | Read visible text in tests |
| A-4 | Answers are buttons in a `role="group"`. After a pick they are replaced by the grade line, so a card is answered once | yes | TASK-6.1 replaces buttons with feedback | Keep buttons, disabled |
| A-5 | AC#6 is checked by text and structure: no seat names, seat groups, or the words seat/table/limp/call/raise/fold/check, and the only `role="img"` elements are the two cards | yes | These are what an Advanced card shows | Markup snapshot |
| A-6 | The layout sweep reaches the new states by clicking through Home, not by URL hash | yes | `goto('/')` follows the preview redirect to `/limitflash/` | `goto('/limitflash/#/basic')` |
| A-7 | No suit or grade colour. Suits are text symbols ♠ ♥ ♦ ♣ | yes | Palette is TASK-2.15 and drawn cards are TASK-4.3 | Red hearts and diamonds now |
| A-8 | `BasicDrill` takes optional test props `seed` (default `clockSeed()` once per mount) and `hands` (default `HAND_CLASSES`). The deal happens once per mount | yes | Lets tests force a class and a seed without a URL hook (TASK-4.2) | Inject a `Random`; a context provider |

## Clarifications and decisions
Q-1..Q-4 were auto-accepted (recommended option) in autopilot, not answered by the user. See qa.md.
- Q-1 / D-1: the drill deals one class chosen uniformly from all 169 with `random.pick`, from a stream seeded once per screen open with `clockSeed()`.
- Q-2 / D-3: each card shows rank label + suit symbol ("Q♠", T shown as "10"). Its accessible name is "Queen of spades". There is no suit colour.
- Q-3 / D-4: h1 "Basic drill", prompt "Which tier is this hand?". After a pick a `role="status"` line reads exactly `Correct`, `Acceptable`, `Wrong` or `Wrong — Major`. No Continue (TASK-6.1).
- Q-4 / D-6: suited uses `s = int(4)`. Offsuit and pairs use `s1 = int(4)` and `s2 = (s1 + 1 + int(3)) % 4`. All combos are equally likely, with 1 or 2 draws and no rejection loop.
- D-2 (orchestrator-accepted): the TASK-2.2 stub Basic drill is removed. Removed were the stub route file, the build flag, the 4174 preview server and the `dist-e2e-stub` ignores. The real entry now proves the `/limitflash/` base-path journey on the production build.
- D-5 (orchestrator-accepted): the tooling sandbox copies `src/core`. The coverage probe counts `src/ui` + `src/core`. The first `src/ui` → `src/core` import forced this.

## What was built
- `src/core/cards/cards.ts` — card encoding port (pure).
- `src/core/deal/basic-deal.ts` — `dealBasicCard(hand, random)` and `dealRandomBasicCard(random, hands)`. Both use only the seeded `Random`. Unknown classes throw `RangeError`.
- `src/ui/BasicDrill.tsx` — the screen: heading, two text cards, prompt, five tier buttons from `TIERS`, grade line from `gradeBasic`.
- `src/ui/routes.ts` — registers `{ id: 'basic', label: 'Basic drill', path: '/basic', order: 2 }`, so Home shows the entry. `src/ui/app.css` adds the hole-card and answer-column layout (buttons full width, at least 44 px tall).
- Layout sweep: two new states, `Basic drill card` and `Basic drill graded`, both `drillCard: true`.
- README: a Basic drill paragraph and an updated base-path sentence.
- Stub removal (D-2) touched `vite.config.ts`, `playwright.config.ts`, `eslint.config.js`, `.gitignore` and `.prettierignore`. Deleted: `src/ui/e2e-stub-routes.tsx`, `src/ui/build-flags.d.ts`.
- Locked tests re-pinned under their owners with logged reasons, keeping test counts: `e2e/smoke.spec.ts` (4), `e2e/pages-base-path.spec.ts` (2), `src/ui/App.test.tsx` (1), `tests/tooling/coverage.test.ts` (1). `e2e/layout-sweep.spec.ts` gained the two registered states.
- No dependencies added.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | `basic-deal.test.ts` ranks in order, two different cards | pass | judge holdout: 169 classes × 400 seeds |
| SPEC-02 / 03 | AC#2, AC#3 | `basic-deal.test.ts` suited share a suit; offsuit and pairs differ | pass | mutation checks caught |
| SPEC-04 / 10 | AC#5 | same seed gives the same suits; no `Math.random` or crypto; unknown class throws | pass | Math.random mutation caught |
| SPEC-05 | AC#1–3 | `BasicDrill.test.tsx` cards in the DOM | pass | |
| SPEC-06 | AC#4 | five answers in order | pass | reversed-buttons mutation caught |
| SPEC-07 | AC#6 | no seat, table or action text | pass | fixed in review r1 |
| SPEC-08 | AC#7 | AA + Strong gives `Wrong`, not Major | pass | "always Major" and "Major dropped" mutations caught |
| SPEC-09 | AC#1 | `cards.test.ts` round-trip and range errors | pass | |
| SPEC-11 / 13 | AC#8 | Home lists the entry, opens a dealt card, Back to Home returns | pass | |
| SPEC-12 | AC#8, DoD#6 | `pages-base-path.spec.ts` production build journey | pass | every request under `/limitflash/`, no 4xx |
| SPEC-14 / 15 | DoD#4, 5, 8 | smoke test 4; two sweep states (widths, 375×667 fit, 44 px, axe) | pass | |
| SPEC-16..18 | DoD | sandbox, coverage probe, README | pass | |

- `npm test`: 16 files, 71 tests passed, 100% lines (core and overall). `npm run e2e`: 54 passed, 18 skipped. `npm run test:tooling`: 19 tests in 6 files. Lint and typecheck clean. 4 gate runs, all PASS (build, fix 2, 3, 4).
- Judge round 1: PASS, 18/18. The judge ran the real production build in Chromium 375×667, WebKit 375×667 and Chromium 320×568, 15 journeys, with no console errors. Of its mutation checks, 10/10 code mutations and the e2e mutations were caught.
- Review r1 had one MAJOR (below), fixed. Round 2 had no blocking findings.

## Review
- r1 MAJOR, `src/ui/BasicDrill.test.tsx`: the AC#6 test ran its banned-word regex on `textContent`. A banned word in its own element (for example `<span>BTN</span>` or a sixth "Call" button) has no word boundary and was missed. The fix was strengthen-only, after unlocking under TASK-4.1. It joins the text nodes from a `TreeWalker` with a space and applies the same regex. Reviewers confirmed three planted failures are now caught. The test count is unchanged. Security: no findings in either round.

### Non-blocking review notes (deliberately not fixed)
- MINOR (r1, r2), `src/core/deal/basic-deal.test.ts:320`: SPEC-03 checks only the first card's suit and that the two differ. It does not check the second suit. A biased draw such as `second = (first + 1) % 4` would pass and deal 4 of 12 offsuit combos. The implementation is uniform, and the judge's holdout confirmed 4/12/12 combos. TASK-4.2's ACs do not cover it (see follow-ups).

## How to try it
`npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, choose "Basic drill", pick a tier, then "Back to Home". Tests: `npm test`, `npm run e2e`, `npm run test:tooling`.

## Run metrics
Questions: 4 (auto-accepted) · assumptions: 8 · review rounds: 2 · judge rounds: 1 · gate runs: 4 · escalations: 0 · changed lines: 655 (22 files; spec budget 650).

## Known limitations and follow-ups
- Cards are plain text. Drawn cards are TASK-4.3. Feedback beyond one grade line is TASK-6.1. Number-key answers are TASK-4.4. After a pick the card stays until Back to Home (no next card yet).
- [trainer] Pin the second suit's distribution. TASK-4.2 AC#2 requires each of the 4 suits as the first card's suit per family. It does not require the second suit or the 12 offsuit/6 pair combos. Add to TASK-4.2 AC#2: for offsuit and pairs, all 12 ordered (first, second) suit pairs occur, and for suited, all 4. Owner: TASK-4.2.
- The spec §10 step 6 grep was self-contradictory. It still matches the `STUB_ROUTES` test fixture and the deliberate flag ban in `workflows.test.ts:135`. The judge accepted both. No task needed.

### Not tracked (infra, below the value bar)
- Spec §10 step 6 grep wording (above). It caused no failure.

## Lessons for the factory (proposals — not applied)
- The first unlock loop used a zsh word-split variable, so the unlocks silently failed. The builder had already launched, and the orchestrator re-ran the unlocks with explicit arguments within seconds. Proposal: in zsh, pass unlock arguments explicitly (or use a function). Check that every unlock line printed "may change".
- The spec's §10 step 6 grep could never come back empty, because the fixture and the ban both match. Proposal: have the spec author run each verification grep against the tree before it is written down, and exclude intended matches in the pattern.
- The AC#6 negative-text test was written against `textContent`, which hides element boundaries. Proposal: add to the spec or test guidance that "text must not contain X" checks join text nodes with a separator.
