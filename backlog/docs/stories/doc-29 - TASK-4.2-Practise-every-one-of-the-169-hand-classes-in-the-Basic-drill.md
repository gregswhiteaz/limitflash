---
id: doc-29
title: 'TASK-4.2: Practise every one of the 169 hand classes in the Basic drill'
type: other
created_date: '2026-12-06T20:34:00Z'
updated_date: '2026-12-06T20:34:00Z'
---
# TASK-4.2: Practise every one of the 169 hand classes in the Basic drill

Status: Done · Completed: 2026-12-06 · Epic: TASK-4 — Drill Basic: name the tier · Milestone: m-1 · Requirements: REQ-015.1, REQ-015.4, REQ-048.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Branch: doit/TASK-4.2

## What was asked
The Basic drill already deals from all 169 hand classes (TASK-4.1). This story proves it and names the set. It adds a named Basic card set that is exactly the 169 classes, each with a tier. It adds a 10,000-deal seeded property test of the suit rule and of the spread of suits in every family. It adds a test that the same seed gives the same 100 cards. It adds one e2e journey that fixes the seed and checks that 30 answered cards are exactly that seed's sequence. No screen or behaviour changes and no new dependency. Spec: doit/TASK-4.2/spec.md.

## Assumptions made without asking — please review
No questions were asked (qa.md). All five assumptions are reversible.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| A-1 | The "property test" is a plain Vitest loop of 10,000 deals from one `createRandom(20261206)` stream. `fast-check` is not added. The task notes say it "is available", but it is not installed (`package.json`). | yes | Every draw must go through `createRandom` (REQ-048.3), so fast-check generators would add nothing beyond seed choice. No new dependency or lock churn. | Add `fast-check` and rewrite the test as `fc.assert(fc.property(...))` |
| A-2 | The e2e "fixed seed" comes from `page.clock.setFixedTime(Date.UTC(2026,0,1))` before navigation. `BasicDrill` seeds with `clockSeed()` once per mount, so the seed is `clockSeed(1767225600000)` = 1994041344. The app gets no seed hook. | yes | No production URL, storage key or global exists only for tests. Nothing else in `src/` reads the clock. | Add a `?seed=` parameter read by `BasicDrill`, a public URL change |
| A-3 | `BASIC_CARD_SET: readonly HandClass[] = HAND_CLASSES`, the same array in grid order. It is the default list of `dealRandomBasicCard` and `BasicDrill`. | yes | Same array means every seeded sequence stays identical, and the judge confirmed this byte for byte against base. | Test `HAND_CLASSES` directly, or use a separate ordering (would change seeded sequences) |
| A-4 | The e2e answers card i with the tier at `TIER_NAMES[TIERS[i % 5]]`, then presses Continue. | yes | Exercises all five answers. An answer never affects the next deal. | Always answer Premium |
| A-5 | The e2e derives a shown card's class from its two `data-card` codes (same rank is a pair, otherwise `s` or `o` by suit). The class must be in `HAND_CLASSES`. | yes | `data-card` is the stable test hook (TASK-4.1 A-3). The DOM shows no class name. | Add a `data-hand` attribute (a screen change) |

### Pre-existing choice, not made by this story (for your attention)
Classes are dealt uniformly over the 169 (TASK-4.1 D-1). That was auto-accepted in autopilot and never user-approved. Pairs are about 7.7% of cards, against about 5.9% in real deals. This story's tests pin the uniform-over-169 behaviour (all 169 classes occur; the set is the 169). The orchestrator has raised this with the user. No task was created.

## Clarifications and decisions
No questions asked. Decisions D-1 (fixed page clock, not an app seed hook), D-2 (no fast-check) and D-3 (`BASIC_CARD_SET` is the same array as `HAND_CLASSES`) follow A-2, A-1 and A-3. None were material.

## What was built
- `src/core/deal/basic-deal.ts`: exports `BASIC_CARD_SET` and uses it as `dealRandomBasicCard`'s default list. The deal algorithm is unchanged.
- `src/ui/BasicDrill.tsx`: deals from `BASIC_CARD_SET` instead of `HAND_CLASSES` (same array, no markup change).
- `src/core/deal/basic-card-set.test.ts` (new, 5 tests, SPEC-01..05): the set against an independently built reference (13 pairs, 78 suited, 78 offsuit, each with a tier); 10,000 seeded deals; 100-card reproducibility; suit-pair spread; the default list.
- `e2e/basic-drill-seed.spec.ts` (new, SPEC-06): pins the page clock, answers 30 cards, compares the shown cards with the sequence the same seed deals, and checks same-origin requests.
- `README.md`: one paragraph on how Basic deals are tested and how the e2e fixes the seed (SPEC-09).
- No new dependencies and no CI, script or config change. `changes.md` lists the same five files.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | AC#1 | basic-card-set.test.ts | Pass | gate and judge round 1 |
| SPEC-02 | AC#2 | 10,000 seeded deals | Pass | same |
| SPEC-03 | AC#4 | 100-card reproducibility | Pass | same |
| SPEC-04 | AC#5 | suit-pair spread | Pass | same |
| SPEC-05 | AC#1 | default list | Pass | same |
| SPEC-06 | AC#3 | e2e basic-drill-seed.spec.ts | Pass | `npm run e2e` |
| SPEC-07 | DoD | layout-sweep "Basic drill" states unchanged | Pass | e2e |
| SPEC-08 | DoD | lint, typecheck, `npm test`, e2e | Pass | gates/build-1, fix-2, fix-3: PASS |
| SPEC-09 | DoD | README grep | Pass | judge |

- Build log: `npm test` 47 files, 198 tests passed (was 46 files, 193). Coverage 99.11% statements and 99.56% lines. Playwright now lists 140 tests in 8 files (was 138 in 7). `npm run e2e` 118 passed, 22 skipped. Lint, typecheck and Prettier clean.
- Mutation check: removing the `setFixedTime` line made SPEC-06 fail in Chromium, so the e2e can fail.
- `page.clock.setFixedTime` worked in Chromium and WebKit, so no fallback was needed.
- Branch CI run 47697808470 is green.
- Judge round 1: PASS on all 9 SPEC items. All ACs and DoD items are proven, with no unproven or missing results. Seeded deal sequences are byte-identical to base.
- Gates ran 3 times, all PASS (build-1, fix-2, fix-3). The artifacts do not say why gates were re-run after the build; item failures are 0 and sendbacks are 0.

## Review
Round 1 found no BLOCKER or MAJOR items. Security found nothing.

### Non-blocking review notes (deliberately not fixed)
- NIT, `src/ui/BasicDrill.tsx:55,62`: `hands ?? BASIC_CARD_SET` repeats the default that `dealRandomBasicCard` already applies. The spec asks for this form (section 5), so it was kept.

## How to try it
- `npm test` runs the unit tests, including `src/core/deal/basic-card-set.test.ts`.
- `npx playwright test e2e/basic-drill-seed.spec.ts` runs the seed journey, and `npm run e2e` runs everything.
- Open the Basic drill from Home. Nothing looks different.

## Run metrics
Questions 0 · assumptions logged 5 · review rounds 1 · judge rounds 1 · gate runs 3 · escalations 0 · changed lines 186 (5 files; spec budget was 5 files and 230 lines).

## Known limitations and follow-ups
- The uniform-over-169 weighting is a pre-existing choice (see above). The orchestrator has raised it with the user.
- The task's Backlog notes had two small errors. A correcting note was appended to the task notes.
- Nothing new was found that needs a task.

### Not tracked (below the value bar)
- The NIT above (redundant default in `BasicDrill.tsx`): cosmetic, spec-mandated.

## Lessons for the factory (proposals — not applied)
- Task notes claimed a dependency ("fast-check is available") that was not installed. Proposal: the task-writing step should check claims about tools and libraries against `package.json` before putting them in the notes. The spec writer caught it this time.
- Gate runs were 3 although no item failed and there were no sendbacks. The artifacts do not record why. Proposal: have the build log record the reason for any fix-phase gate re-run.
