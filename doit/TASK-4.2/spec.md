# Spec: TASK-4.2 — Practise every one of the 169 hand classes in the Basic drill

Status: READY (no questions; autopilot 2026-12-06)
Task: TASK-4.2 · Parent/epic: TASK-4 (Drill Basic: name the tier) · Requirements: REQ-015.1, REQ-015.4, REQ-048.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The Basic drill already deals from all 169 hand classes (TASK-4.1 D-1, `src/ui/BasicDrill.tsx:53-65`), but only a few
classes have been checked. This story names the card set (`BASIC_CARD_SET` in `src/core/deal/basic-deal.ts`) and
proves it is exactly the 169 classes, each with a tier. A 10,000-deal seeded property test checks the suit rule and
the spread of suits in every family, and a 100-card test checks that the same seed gives the same deals. One e2e
journey pins the page clock, so `clockSeed()` gives a known seed, and checks that 30 answered cards are exactly
the sequence that seed deals. There is no new screen, no change to what the learner sees, and no new dependency.

## 2. Scope
- In scope:
  - `src/core/deal/basic-deal.ts`: export `BASIC_CARD_SET` (the 169 classes) and use it as `dealRandomBasicCard`'s default list.
  - `src/ui/BasicDrill.tsx`: deal from `BASIC_CARD_SET` instead of `HAND_CLASSES` (same array, so behaviour is unchanged).
  - `src/core/deal/basic-card-set.test.ts` (new): the card set, the 10,000-deal property test, the 100-card
    reproducibility test and the suit-pair spread test (AC#1, AC#2, AC#4, AC#5).
  - `e2e/basic-drill-seed.spec.ts` (new): the story's one e2e journey (AC#3).
  - README: one paragraph on how Basic deals are tested and how the e2e fixes the seed.
- Not doing:
  - Any change to the deal algorithm (TASK-4.1 D-6), how classes are weighted (uniform over the 169, TASK-4.1 D-1),
    `src/core/random/*`, `src/core/cards/*` or the chart and tier modules.
  - Deck composition, due cards, deck size or progress count (E07). Code-drawn cards (TASK-4.3), number keys (TASK-4.4).
  - A seed hook in the app (URL parameter, storage key, window global). The e2e fixes the page clock instead (A-2).
  - Adding `fast-check` or any other dependency (A-1).
  - Changes to any locked test file, including `src/core/deal/basic-deal.test.ts`, `src/ui/BasicDrill.test.tsx`,
    `e2e/layout-sweep.spec.ts`, `e2e/pages-base-path.spec.ts` and `e2e/smoke.spec.ts`. No new `SWEEP_STATES` entry
    (no new screen or state). No CI, npm script or config change, no slow test.
- Scope budget: files=5, lines=230   (basic-deal.ts ~5; BasicDrill.tsx ~3; basic-card-set.test.ts ~130; basic-drill-seed.spec.ts ~75; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The "property test" of AC#2 is a plain Vitest loop of 10,000 deals from one `createRandom(20261206)` stream. `fast-check` is not added | yes | The task Notes say fast-check "is available", but it is not installed (`package.json:27-49`; TASK-1.1 A-3 left it for the first user). Every draw must go through `createRandom` (REQ-048.3), so fast-check's own generators would add nothing beyond seed choice, and the AC fixes the seed anyway. No new dependency, no lock churn | Add `fast-check` and use `fc.assert(fc.property(fc.integer(...seed), …))` |
| A-2 | The e2e "fixed test seed" comes from Playwright's `page.clock.setFixedTime(Date.UTC(2026, 0, 1))` before navigation. `BasicDrill` seeds with `clockSeed()` = `Date.now() >>> 0` once per mount (`src/ui/BasicDrill.tsx:53-56`, `src/core/random/random.ts:95-98`), so the seed is `clockSeed(1767225600000)` = 1994041344. The app gets no seed hook | yes | No production code path, URL or storage key exists only for tests. Nothing else in `src/` reads the clock (only `clockSeed` calls `Date.now`), and `setFixedTime` keeps timers running | `?seed=` query parameter read by `BasicDrill` (a public URL surface); `page.addInitScript` overriding `Date.now` (fallback if `page.clock` misbehaves in one browser; still test-only) |
| A-3 | The Basic card set is a named export `BASIC_CARD_SET: readonly HandClass[] = HAND_CLASSES` in `src/core/deal/basic-deal.ts`, in grid order. `dealRandomBasicCard`'s default list and `BasicDrill`'s default become `BASIC_CARD_SET` | yes | AC#1 talks about "the Basic card set"; the story says it "supplies the card set" for E07 to build decks from. Reusing the same array means deals, sequences and every existing test stay identical | Test `HAND_CLASSES` directly and add no name; a copy sorted another way (would change seeded sequences) |
| A-4 | The e2e answers card i with the tier at `TIER_NAMES[TIERS[i % 5]]` (Premium, Strong, …, Trash, Premium, …) and continues with the Continue button | yes | Exercises all five answers; the answer never affects the next deal (only `onContinue` deals) | Always Premium |
| A-5 | A shown card's class is derived from its two `data-card` codes: same rank → pair (`'77'`); else first rank char + second rank char + `'s'` if the suits match, `'o'` if not. The class must be in `HAND_CLASSES` (which also proves the higher rank is shown first) | yes | `data-card` is the stable test hook (TASK-4.1 A-3); the DOM shows no class name | Add a `data-hand` attribute to the screen (a screen change) |

## 3. Current system
- Deal: `dealBasicCard(random, hand)` validates the class, then draws suits — suited: one `random.int(4)`; offsuit and
  pairs: `s1 = random.int(4)`, `s2 = (s1 + 1 + random.int(3)) % 4` (`src/core/deal/basic-deal.ts:18-33`).
  `dealRandomBasicCard(random, hands = HAND_CLASSES)` picks then deals from the same stream (`basic-deal.ts:36-41`).
- Card set source: `HAND_CLASSES` is 169 classes built from the 13×13 grid, row-major, grid ranks `AKQJT98765432`
  (`src/core/chart/hand-class.ts:4-17`). Pairs `'AA'`, suited `'AKs'`, offsuit `'AKo'`, higher rank first.
- Tiers: `TIERS` (`src/core/tier/tier.ts:8`) and `tierOf(hand)` (`tier.ts:58-69`), which returns one of `TIERS` for any
  class in the chart and throws `RangeError` for unknown ones.
- Cards: `Card = rank * 4 + suit`, `RANK_CHARS = '23456789TJQKA'`, `SUIT_CHARS = 'cdhs'`, `cardRank`, `cardSuit`,
  `formatCard` (`src/core/cards/cards.ts:3-38`).
- Random: `createRandom(seed)`, `clockSeed(nowMs = Date.now())` (`src/core/random/random.ts:44-98`).
- Screen: `BasicDrill` creates one stream per mount from `seed ?? clockSeed()`, deals the first card in a lazy
  `useState`, and deals each next card from the same stream in `onContinue` (`src/ui/BasicDrill.tsx:51-65`). Cards
  are `ul[aria-label="Hole cards"] [data-card]` (`BasicDrill.tsx:37-49, 70-76`); answers are buttons in tier order
  (`BasicDrill.tsx:77-85`); after a pick `Feedback` shows a `role="status"` grade and a Continue button
  (`src/ui/Feedback.tsx:50-73`); Continue calls `onContinue` once.
- Locked tests that already cover parts of this (unchanged, must still pass): `src/core/deal/basic-deal.test.ts`
  (TASK-4.1: five named classes over 50–200 seeds), `src/ui/BasicDrill.test.tsx`, `src/ui/BasicDrill.feedback.test.tsx`,
  `e2e/pages-base-path.spec.ts`, `e2e/layout-sweep.spec.ts` (states "Basic drill card" and "Basic drill graded",
  `e2e/layout-sweep.spec.ts:36-56`).
- E2E: specs other than smoke and the layout sweep run in Chromium and WebKit at 375×667 only (`playwright.config.ts:4,13-33`);
  `baseURL` is `http://localhost:4173` and `goto('/')` lands on `/limitflash/` (`playwright.config.ts:44-55`). E2E files
  already import `src/core` (`e2e/support/storage-harness.ts:3-4`). Today `npx playwright test --list` → 138 tests in 7 files.
- Unit tests: Vitest, node environment by default; today `npx vitest run` → 46 files, 193 tests passed (2026-12-06).
  Coverage thresholds 90% `src/core/**`, 70% overall (`npm test` = `vitest run --coverage`, `package.json:15`).
- Dependencies: no `fast-check` in `package.json` or `node_modules` (A-1).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/deal/basic-deal.ts` → `dealRandomBasicCard`, `dealBasicCard` (no new deal code).
  - `src/core/chart/hand-class.ts` → `HAND_CLASSES` (the set's contents).
  - `src/core/tier/tier.ts` → `TIERS`, `TIER_NAMES`, `tierOf`.
  - `src/core/cards/cards.ts` → `cardRank`, `cardSuit`, `formatCard`, `RANK_CHARS`.
  - `src/core/random/random.ts` → `createRandom`, `clockSeed` (also in the e2e to compute the expected sequence).
  - `e2e/support/layout.ts:112-123` → `recordRequestOrigins`, `expectOnlyOrigin` (DoD#6 in the e2e).

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | The e2e seed comes from a fixed page clock, not an app seed hook (A-2) | URL `?seed=`; storage key; `window.__seed` | Zero product surface; the code under test is the real route with its real `clockSeed()` call | no | n/a (A-2) |
| D-2 | No `fast-check`; the property test is a seeded loop (A-1) | Add fast-check | No new dependency; all draws must come from `createRandom` anyway | no | n/a (A-1) |
| D-3 | `BASIC_CARD_SET` is the same array as `HAND_CLASSES` (A-3) | Separate copy or ordering | Keeps every seeded sequence identical, so no locked test moves | no | n/a (A-3) |

## 5. Design

### Files to create / modify
- `src/core/deal/basic-deal.ts` — modify: add `BASIC_CARD_SET`; `dealRandomBasicCard` default `hands = BASIC_CARD_SET`.
- `src/ui/BasicDrill.tsx` — modify: import `BASIC_CARD_SET` and use it in both `hands ?? …` places; drop the now-unused `HAND_CLASSES` import (keep `type HandClass`).
- `src/core/deal/basic-card-set.test.ts` — create: SPEC-01 … SPEC-05.
- `e2e/basic-drill-seed.spec.ts` — create: SPEC-06 (the one e2e journey).
- `README.md` — modify: SPEC-09.

### Components, interfaces and data
- `src/core/deal/basic-deal.ts` (pure; imports unchanged):
  ```ts
  /** The Basic card set: the 169 hand classes (REQ-015.4), in grid order. Same array as HAND_CLASSES. */
  export const BASIC_CARD_SET: readonly HandClass[] = HAND_CLASSES;

  export function dealRandomBasicCard(random: Random, hands: readonly HandClass[] = BASIC_CARD_SET): BasicCard;
  ```
  `dealBasicCard` and its validation (`HAND_CLASSES.includes`) are unchanged.
- `src/ui/BasicDrill.tsx`: `hands ?? HAND_CLASSES` → `hands ?? BASIC_CARD_SET` at lines 55 and 62. No markup change.
- `e2e/basic-drill-seed.spec.ts`:
  ```ts
  import { expect, test } from '@playwright/test';
  import { formatCard } from '../src/core/cards/cards';
  import { HAND_CLASSES } from '../src/core/chart/hand-class';
  import { dealRandomBasicCard } from '../src/core/deal/basic-deal';
  import { clockSeed, createRandom } from '../src/core/random/random';
  import { TIER_NAMES, TIERS } from '../src/core/tier/tier';
  import { expectOnlyOrigin, recordRequestOrigins } from './support/layout';

  const FIXED_TIME_MS = Date.UTC(2026, 0, 1); // 1767225600000; clockSeed → 1994041344
  const CARD_COUNT = 30;
  ```
  Expected sequence: `const random = createRandom(clockSeed(FIXED_TIME_MS));` then `CARD_COUNT` times
  `dealRandomBasicCard(random).cards.map(formatCard)` (pairs of codes, e.g. `['Ks', '6s']`).

### Rules and algorithms
- Family of a class: length 2 → pair; ends in `s` → suited; ends in `o` → offsuit.
- Independent reference set for AC#1 (built in the test, not from `handClassAt`): for `i ≤ j` over
  `'AKQJT98765432'`: `i === j` → `r[i] + r[i]`; else `r[i] + r[j] + 's'` and `r[i] + r[j] + 'o'`. That is 13 + 78 + 78 = 169.
- Class from two codes (A-5): `a = codes[0]`, `b = codes[1]`; `a[0] === b[0]` → `a[0] + b[0]`; else
  `a[0] + b[0] + (a[1] === b[1] ? 's' : 'o')`. Example: `['Ks', '6s']` → `K6s`; `['Th', 'Td']` → `TT`; `['Kc', '7d']` → `K7o`.
- Seed 1994041344 deals 30 cards with 4 pairs, 9 suited and 17 offsuit (first card `K6s` as `Ks 6s`), checked by
  running the current `src/core` code on 2026-12-06. The test asserts the family counts are ≥ 1 from the observed
  sequence; it does not hard-code the sequence.
- Seed 20261206, 10,000 `dealRandomBasicCard` deals: all 169 classes occur; pairs 742, suited 4,646, offsuit 4,612; the
  ordered (first, second) suit pairs are 12 for pairs, 12 for offsuit and 4 (equal suits) for suited; every family
  has all 4 first-card suits (same check run, 2026-12-06). The tests assert the properties, not these counts.

### Error handling and configuration
- No new errors, config, env var or npm script. Unknown classes still throw from `dealBasicCard` (unchanged).

## 6. Behaviour specification

Test conventions: `src/core/deal/basic-card-set.test.ts` runs in Vitest's default node environment and imports only
`src/core` modules. One `it` per SPEC item with loops inside (no `it.each`), so test counts hold. Use `expect(…, message)`
with the class and deal index in the message.

### SPEC-01: The Basic card set is exactly the 169 hand classes, each with a tier
- Verifies: AC#1
- Behaviour: Given `BASIC_CARD_SET`, When it is listed, Then it has length 169 and 169 distinct entries; as a set it
  equals the independent reference set (section 5); it has exactly 13 pairs, 78 suited and 78 offsuit classes; and for
  every class `tierOf(hand)` returns a value in `TIERS` without throwing.
- Verification: acceptance `src/core/deal/basic-card-set.test.ts::the Basic card set is exactly the 169 hand classes: 13 pairs, 78 suited and 78 offsuit, each with a tier`

### SPEC-02: 10,000 seeded deals across the 169 classes keep the suit rule and spread first suits in every family
- Verifies: AC#2
- Behaviour: Given one stream `createRandom(20261206)`, When `dealRandomBasicCard(random)` runs 10,000 times, Then for
  every deal: `hand` is in `BASIC_CARD_SET`; the two cards differ; `cardRank(cards[0]) === RANK_CHARS.indexOf(hand[0])`
  and `cardRank(cards[1]) === RANK_CHARS.indexOf(hand[1])`; suited classes have equal `cardSuit`; offsuit classes and
  pairs have different `cardSuit`. Across the 10,000 deals all 169 classes occur, and for each family (pair, suited,
  offsuit) the set of first-card suits is `{0, 1, 2, 3}`.
- Verification: acceptance `src/core/deal/basic-card-set.test.ts::10,000 seeded deals across all 169 classes keep the suit rule and use every first suit in every family`

### SPEC-03: The same seed deals the same 100 Basic cards
- Verifies: AC#4
- Behaviour: Given seed 4242, When 100 cards are dealt with `dealRandomBasicCard` from `createRandom(4242)` twice (one
  stream each time), Then the two arrays of `{ hand, cards }` are deep-equal. The 100 cards contain more than one
  distinct class, and the same 100 deals from `createRandom(4243)` are not deep-equal to them (so the check is not
  vacuous).
- Verification: acceptance `src/core/deal/basic-card-set.test.ts::the same seed deals the same 100 Basic cards, classes and suits`

### SPEC-04: All 12 ordered suit pairs occur for offsuit hands and pairs; all 4 suits for suited hands
- Verifies: AC#5
- Behaviour: Given the 10,000 deals of SPEC-02 (seed 20261206), When the (first suit, second suit) pairs are collected
  per family, Then pairs give exactly the 12 ordered pairs of different suits, offsuit gives exactly the same 12, and
  suited gives exactly `{(0,0), (1,1), (2,2), (3,3)}` (all 4 suits). A deal rule that always used
  `s2 = (s1 + 1) % 4` would give only 4 ordered pairs and fail this test.
- Verification: acceptance `src/core/deal/basic-card-set.test.ts::offsuit and pair deals use all 12 ordered suit pairs and suited deals use all 4 suits`

### SPEC-05: dealRandomBasicCard and the drill deal from the Basic card set by default
- Verifies: AC#1
- Behaviour: Given seeds 0..99, When `dealRandomBasicCard(createRandom(s))` and `dealRandomBasicCard(createRandom(s), BASIC_CARD_SET)`
  run, Then the results are deep-equal for every seed; and `BASIC_CARD_SET` is the same array as `HAND_CLASSES`
  (`toBe`). (The drill's use of the default is proven end to end by SPEC-06.)
- Verification: unit `src/core/deal/basic-card-set.test.ts::dealRandomBasicCard deals from the Basic card set by default`

### SPEC-06: With a fixed seed, 30 answered cards are exactly the sequence that seed deals (the story's one e2e)
- Verifies: AC#3, DoD#6
- Behaviour: Given `page.clock.setFixedTime(FIXED_TIME_MS)` and request origins being recorded, before any navigation,
  When the learner opens `/`, clicks the "Basic drill" link, and for i = 0..29: waits for the "Trash" button, reads the
  two `ul[aria-label="Hole cards"] [data-card]` values, clicks the answer `TIER_NAMES[TIERS[i % 5]]`, waits for the
  `role="status"` grade, clicks "Continue" and waits until no `role="status"` remains, Then the 30 observed code
  pairs deep-equal the 30 expected pairs (section 5); each observed pair's class (A-5) is in `HAND_CLASSES`; the
  observed classes include at least one pair, one suited and one offsuit class; and every request went to
  `http://localhost:4173` (`expectOnlyOrigin`). Runs in Chromium and WebKit at 375×667.
- Verification: acceptance `e2e/basic-drill-seed.spec.ts::with a fixed seed the Basic drill deals exactly that seed's 30 cards from the 169 classes`

### SPEC-07: No screen, state or control changes, and the existing sweep states still pass
- Verifies: DoD#4, DoD#5, DoD#8
- Behaviour: Given the finished change, When `git diff --stat` against the base is read, Then the only `src/ui` change
  is `BasicDrill.tsx`'s default list (no markup, CSS or control change), so no `SWEEP_STATES` entry is added; and the
  existing "Basic drill card" and "Basic drill graded" sweep states still pass axe, the 44 × 44 control check, the
  no-horizontal-scroll widths and the 375 × 667 fit in all 6 projects.
- Verification: command `npm run e2e -- e2e/layout-sweep.spec.ts -g "Basic drill"`

### SPEC-08: Lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3
- Behaviour: Given the finished change, When the checks run, Then `npm run lint` and `npm run typecheck` exit 0 with no
  warnings; `npm test` passes 47 files and 198 tests (193 + 5 in `basic-card-set.test.ts`; read from the runner
  summary) with coverage ≥ 90% lines in `src/core/**` and ≥ 70% overall; `npm run e2e` lists 140 tests in 8 files
  (138 + 2) and they pass with the same skips as before; branch CI is green.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e`

### SPEC-09: README says how Basic deals are tested and how the e2e fixes the seed
- Verifies: DoD#7
- Behaviour: Given `README.md`, When read, Then the "Screens and the layout sweep" section, after the Feedback paragraph,
  has a paragraph saying: the Basic card set is `BASIC_CARD_SET` in `src/core/deal/basic-deal.ts`, the 169 hand classes;
  `src/core/deal/basic-card-set.test.ts` checks the suit rule over 10,000 seeded deals; and
  `e2e/basic-drill-seed.spec.ts` fixes the page clock with `page.clock.setFixedTime`, so `clockSeed()` gives a known
  seed, and checks that 30 answered cards are exactly that seed's sequence. The existing `tests/readme.test.ts` still passes.
- Verification: command `grep -q "BASIC_CARD_SET" README.md && grep -q "basic-card-set.test.ts" README.md && grep -q "e2e/basic-drill-seed.spec.ts" README.md && grep -q "page.clock.setFixedTime" README.md`

## 7. Edge cases
- Pairs: the two cards share a rank, so different suits are what keep them distinct — SPEC-02, SPEC-04.
- Ten shown as `10` but coded `T` — the e2e reads `data-card` codes (`T`), not visible text — SPEC-06.
- Two consecutive cards may be identical (same class and suits); the e2e waits for the grade to disappear and the
  answers to return before each read, so it never reads a stale card — SPEC-06.
- The 30th card is answered and continued too, which deals a 31st card; it is not read or compared — SPEC-06.
- React StrictMode is dev-only; the e2e runs the production build, where the lazy initialiser runs once. Even a
  remount would reuse the fixed-clock seed — no SPEC needed.
- Unknown classes and empty lists: unchanged behaviour, covered by the locked `basic-deal.test.ts`.
- Storage, concurrency, permissions: N/A. The drill stores nothing and fetches nothing.

## 8. Security considerations
- Trust boundary: none new. No new input path; no seed is read from the URL or storage (A-2).
- Randomness: unchanged. The seeded xoshiro stream (not a CSPRNG) chooses class and suits; this is a no-stakes practice
  app, and D-6 of TASK-4.1 gives exact uniformity. ESLint still bars `Math.random`/`getRandomValues` outside `random.ts`.
- No new dependency (A-1), no secrets, no logging. No new request: SPEC-06 checks every request stays on the app's origin.

## 9. Non-functional
- `basic-card-set.test.ts` runs 10,000 + 400 + 100 deals: well under 1 s, so it stays in the normal suite (not a speed check).
- E2E cost: +2 tests (Chromium and WebKit at 375×667), each about 60 clicks; expected a few seconds per browser.
- Bundle: unchanged apart from one exported constant.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run e2e -- e2e/basic-drill-seed.spec.ts`; or `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, pick "Basic drill" and answer/continue several cards.
- New tests (path → SPEC ids):
  - `src/core/deal/basic-card-set.test.ts` → SPEC-01, 02, 03, 04 (acceptance), SPEC-05 (unit) — 5 tests.
  - `e2e/basic-drill-seed.spec.ts` → SPEC-06 (acceptance) — 1 test × 2 projects.
  - Expected totals (confirm from runner summaries): `npm test` 198 passed in 47 files; `npm run e2e` 140 listed in 8 files.
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run e2e` are green.
  2. `npm run build && npm run preview`; open `http://localhost:4173/limitflash/`, open Basic drill, answer and continue
     10 cards: each shows two cards of a real class (suited share a suit, offsuit and pairs differ) and five answers.
  3. Temporarily change `basic-deal.ts` line 31 to `const second = (first + 1) % 4;` → SPEC-04 fails (only 4 ordered
     pairs) while the locked `basic-deal.test.ts` still passes. Revert.
  4. Temporarily change it to `const second = random.int(4);` → SPEC-02 fails (equal suits on an offsuit or pair). Revert.
  5. Temporarily change `BasicDrill.tsx` to deal from `hands ?? BASIC_CARD_SET.slice(0, 13)` → SPEC-06 fails (sequence
     differs). Revert.
  6. Temporarily remove the `page.clock.setFixedTime` line from the e2e → SPEC-06 fails. Revert.
- No orchestrator unlocks are needed: no locked file changes.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-4.2/qa.md`.
