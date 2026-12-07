# Spec: TASK-6.6 — Read what a Basic hand's tier means

Status: READY (approved 2026-12-06)
Task: TASK-6.6 · Parent/epic: TASK-6 (Learn from each answer) · Requirements: REQ-021.3, REQ-022.2, REQ-022.3, REQ-004.8 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
Every answered Basic card now shows one reason sentence built from a pure template:
`basicReason(hand)` gives `"<Tier>: <definition>."` for the hand's chart tier (never the learner's pick), using
the existing REQ-004.8 strings `TIER_NAMES` and `TIER_DEFINITIONS` in `src/core/tier/tier.ts`, for example
"Strong: opens from under the gun.". `BasicDrill` passes it to the shared `Feedback` component's existing `reason`
prop (TASK-6.3). The definition strings stay in one exported constant, so E08-S04's legend reuses them, and a
later change from spike TASK-3.13 is one edit.

## 2. Scope
- In scope:
  - `src/core/reason/reason.ts`: add `basicReason(hand)` next to `advancedReason` (TASK-6.3 A-1).
  - `src/ui/BasicDrill.tsx`: pass `reason={basicReason(deal.hand)}` to `Feedback`.
  - Tests: new acceptance `src/core/reason/basic-reason.test.ts`; new acceptance `src/ui/BasicDrill.reason.test.tsx`;
    one unit test added to `src/core/reason/reason-rules.test.ts`.
  - Locked-file edits, made by the builder after the orchestrator unlocks them (section 5, "Locked files"):
    `e2e/layout-sweep.spec.ts` (additive: one new state) and `src/ui/BasicDrill.feedback.test.tsx` (one expected
    array gains the reason's tier word).
  - README: the Basic reason sentence.
- Not doing:
  - Changing the definition wording or `TIER_DEFINITIONS`/`TIER_NAMES` (spike TASK-3.13 owns any rewording; A-4).
  - The tier legend or "Tiers" view (E08-S04 / TASK-8.4); the Basic tier grid (TASK-6.7); Time's up (TASK-6.8);
    motion (TASK-6.9).
  - Any change to `Feedback.tsx`, `app.css`, `advancedReason`, `src/core/tier/**`, `src/core/lesson/**`, the grade
    text or the "Your pick"/"Hand's tier" lines.
  - Storing the reason anywhere (it is computed at render time, like the Advanced reason, TASK-6.3 A-4).
  - A new e2e journey, npm script, CI job or slow test (A-5).
- Scope budget: files=7, lines=330   (reason.ts ~12; BasicDrill.tsx ~3; basic-reason.test ~90; reason-rules.test +~15; BasicDrill.reason.test ~150; BasicDrill.feedback.test ~2; layout-sweep +~50; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The function is `basicReason(hand: HandClass): string` in `src/core/reason/reason.ts`; it computes `tierOf(hand)` itself, so it cannot be given the pick | yes | TASK-6.3 A-1 planned `basicReason` in this file; taking the hand (not a tier) makes AC#2 "the hand's tier, not the picked tier" true by construction and matches AC#4 "for all 169 hand classes" | `basicReason(tier: Tier)` (caller must pass the right tier) |
| A-2 | An unknown hand class throws `RangeError('Unknown hand class <hand>')` (from `tierOf` → `chartCell`, `src/core/tier/tier.ts:57`), never an empty or "undefined" sentence | yes | Same error contract as `advancedReason`/`handWords` (TASK-6.3 A-6); `HandClass` is `string` (`src/core/chart/hand-class.ts:2`), so bad input is possible in principle | Return an empty string |
| A-3 | The Basic reason uses the existing `Feedback` reason paragraph unchanged: stacked layout, order grade → "Your pick"/"Hand's tier" lines → reason → Continue, Continue's `aria-describedby` = grade, reason, lines ids (`src/ui/Feedback.tsx:72-74,112-121`), style `.feedback-reason` (`src/ui/app.css:147-149`) | yes | One shared component; already serves the Advanced reason; tapping the reason continues (it is inside the section) | Reason above the lines |
| A-4 | Strings come only from `TIER_NAMES` + `TIER_DEFINITIONS` (`src/core/tier/tier.ts:10-25`, already exported and already shown by lesson 1, `src/core/lesson/lesson.ts:75-76`); TASK-6.6 adds no copy of them. If TASK-3.13 changes the wording, the edit is `tier.ts:19-25` plus the literal expectations in the tests that state the REQ-004.8 text | yes | Task note: share the strings with E08-S04's legend; caller note: one constant, do not block on TASK-3.13 | A new `BASIC_REASONS` table (duplicates the strings) |
| A-5 | No new e2e journey. Reason behaviour is covered in happy-dom; fit, axe, width and touch targets come from one new shared-sweep state with the longest Basic reason | yes | Lean CI rule; same pattern as TASK-6.3 A-7 / SPEC-10 | Rely only on the existing real-route "Basic drill graded" states (random hand, so the longest reason is not guaranteed to be measured) |
| A-6 | The locked TASK-6.1 test `JJ picked Strong is Acceptable and shows only the picked tier and the hand tier` changes its expected tier-word list from `['Strong', 'Premium']` to `['Strong', 'Premium', 'Premium']` (the reason repeats the hand's tier). Nothing else in that file changes | yes | The reason is required to name the hand's tier (AC#2, REQ-022.2), so the old exact list cannot hold; the new list still proves REQ-021.7 (no third tier, no "also OK") | Exclude the reason paragraph from the scan (looser, more code); leave the test failing (not possible) |

## 3. Current system
- Stack: React 19 + Vite, TypeScript, Vitest (`npm test` = `vitest run --coverage`, `package.json` scripts;
  happy-dom per file via `// @vitest-environment happy-dom`, `createRoot` + `act`), Playwright with 6 projects
  (Chromium/WebKit × 375×667, 390×844, 1280×800); only `smoke.spec.ts` and `layout-sweep.spec.ts` run in all 6
  (`playwright.config.ts:4,13-33`). Coverage thresholds 70% overall / 90% `src/core/**` (`vite.config.ts`).
  Today (2026-12-06): `npx vitest run` → `Test Files 83 passed (83)`, `Tests 326 passed (326)`;
  `npx playwright test --list` → `Total: 192 tests in 13 files`.
- Pure-module lint: `src/core/**` may not import React, DOM, storage or UI (`eslint.config.js`; TASK-6.3 spec §3).
- Tiers: `Tier`, `TIERS`, `TIER_NAMES`, `TIER_DEFINITIONS` (REQ-004.8, word for word), `tierOf(hand, chart?)`
  (`src/core/tier/tier.ts:5-25,58-69`); `tierOf` throws `RangeError('Unknown hand class <hand>')` via `chartCell`.
  The 169 tiers are pinned in `src/core/tier/full-ring.tiers.tsv` (AA premium, AQs strong, A9s playable,
  K8s speculative (first speculative in `HAND_CLASSES` order), 72o trash, JJ premium). Counts: 6/14/21/32/96
  (REQ-004.6).
- Reason module: `advancedReason`, `handWords` (`src/core/reason/reason.ts:56-83`); acceptance tests
  `src/core/reason/reason.test.ts` (locked by TASK-6.3), unit tests `src/core/reason/reason-rules.test.ts` (not locked).
- Lesson 1 already renders `"<Tier>: <definition>"` from the same constants (`src/core/lesson/lesson.ts:75-76`).
- Basic screen: `BasicDrill` renders h1, hole cards, the five tier answers, then after a pick `Feedback` with lines
  "Your pick" and "Hand's tier" and no reason (`src/ui/BasicDrill.tsx:46-66`). `Feedback` has the optional `reason`
  prop rendered as `p.feedback-reason[data-part="reason"]` after the lines (`src/ui/Feedback.tsx:17-18,112-116`).
- Fit at 375 × 667, measured 2026-12-06 in Chromium and WebKit (scratch Playwright run with the real `app.css`;
  back link, h1, two hole cards, stacked feedback "Wrong — Major" with both lines): no reason → `#app-root` bottom
  426 px; with the longest Basic reason ("Speculative: plays only from late seats or behind limpers.", 58 chars,
  2 lines = 36 px) → 470 px, 197 px to spare; same at 320 px width, no horizontal scroll. So the reason fits; no
  layout change is needed.
- Layout sweep: `SWEEP_STATES` (`e2e/layout-sweep.spec.ts:236-…`), real-route Basic states "Basic drill graded"
  (`:254-264`) and "Basic drill graded, progress won't be saved" (`:316-326`) — they will now show a reason for a
  clock-seeded hand; fixture pattern `openReasonFixture` (`:157-187`), `screenFixtureHtml`
  (`e2e/support/home-fixture.ts:9-18`), shared checks loop (`:472-…`).
- Locked tests that read the answered Basic state:
  - `src/ui/BasicDrill.feedback.test.tsx` (TASK-6.1): exact lines (`dl > div` only), buttons `['Continue']`, status
    text exact, "no major" for AA Strong (`:123`; the Premium reason has no "major") — all still hold. The JJ test
    (`:138-152`) expects the tier words in the joined text to be exactly `['Strong', 'Premium']` — breaks once the
    reason "Premium: re-raises even an early raise." appears (A-6).
  - `src/ui/BasicDrill.test.tsx` (TASK-4.1, TASK-6.1): the banned seat/action words test (`:111-131`) reads only
    unanswered cards, so the definitions' "early"/"raise" words never reach it; AA grading test (`:133-147`) checks
    no "Major" text — holds.
  - `src/ui/Feedback.grades.test.tsx` (TASK-6.2) and the sweep's `checkFeedbackGrades` use `Feedback` without a
    reason — unchanged.
- Existing code to reuse:
  - `src/core/tier/tier.ts:10,19,58` `TIER_NAMES`, `TIER_DEFINITIONS`, `tierOf` → the whole template.
  - `src/ui/Feedback.tsx` `reason` prop → render; do not fork or change.
  - `src/ui/BasicDrill.feedback.test.tsx:1-105` → mount / click / key / twin-deal helpers (copy into the new test
    file; no cross-test imports).
  - `e2e/layout-sweep.spec.ts:157-187` `openReasonFixture` → pattern for the Basic fixture state.
  - `src/core/deal/basic-deal.ts:21` `dealBasicCard`, `src/core/random/random.ts:44` `createRandom`,
    `src/ui/cards/PlayingCard.tsx:86` `PlayingCard`, `gradeBasic` (`src/core/grade/grade.ts`) → fixture hole cards and
    grade.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Template `${TIER_NAMES[t]}: ${TIER_DEFINITIONS[t]}.` with `t = tierOf(hand)` | — | Fixed by the task description, AC#1–AC#3 and REQ-022.2 | no | n/a (task ACs) |
| D-2 | The reason is the same whatever the learner picked or was graded | Different wording per grade | AC#2; REQ-022.2 names only the tier and its definition | no | n/a (task ACs) |
| D-3 | Register one new shared-sweep state "Basic drill feedback with reason, longest" (additive edit of the locked sweep) | Rely on the random real-route states only (A-5 alternative) | DoD#5 asks that the changed state fits 375 × 667; only a fixed fixture guarantees the longest reason is measured every run | no | n/a (DoD#5; additive, same as TASK-6.3/6.5) |

## 5. Design

### Files to create / modify
- `src/core/reason/reason.ts` — modify: add `basicReason`.
- `src/core/reason/basic-reason.test.ts` — create: acceptance (SPEC-01..SPEC-04).
- `src/core/reason/reason-rules.test.ts` — modify: one unit test added (SPEC-05); existing tests unchanged.
- `src/ui/BasicDrill.tsx` — modify: pass the reason to `Feedback`.
- `src/ui/BasicDrill.reason.test.tsx` — create: acceptance, happy-dom (SPEC-06, SPEC-07).
- `src/ui/BasicDrill.feedback.test.tsx` — modify (locked, one expected array): SPEC-08.
- `e2e/layout-sweep.spec.ts` — modify (locked, additive): SPEC-09.
- `README.md` — modify: SPEC-11.

### Locked files this story must change (orchestrator unlocks under each owner, with the reason)
| File | Owner(s) (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/layout-sweep.spec.ts` | TASK-2.1, TASK-2.7, TASK-2.9, TASK-3.1, TASK-4.1, TASK-5.8, TASK-6.1, TASK-6.2, TASK-6.3, TASK-6.5 | Additive only: one new `SWEEP_STATES` entry "Basic drill feedback with reason, longest", its fixture helper and the imports it needs. No existing state, helper, probe or assertion is removed or loosened | +1 state (+6 generated tests) |
| `src/ui/BasicDrill.feedback.test.tsx` | TASK-6.1 | In `JJ picked Strong is Acceptable and shows only the picked tier and the hand tier` only: expected `['Strong', 'Premium']` → `['Strong', 'Premium', 'Premium']` (A-6). No other line changes | unchanged (1 test) |
- Unchanged and must still pass: every other locked file, in particular `src/core/reason/reason.test.ts`,
  `src/ui/AdvancedDrill.reason.test.tsx`, `src/ui/BasicDrill.test.tsx`, `src/ui/Feedback.grades.test.tsx`,
  `src/core/tier/tier.test.ts`.

### Components, interfaces and data
- `src/core/reason/reason.ts` (pure; adds an import of `TIER_DEFINITIONS`, `TIER_NAMES`, `tierOf` from `../tier/tier`)
  ```ts
  /**
   * One sentence "<Tier>: <definition>." for the hand's chart tier (REQ-022.2, REQ-004.8), e.g.
   * "Strong: opens from under the gun.". The tier is tierOf(hand), never the learner's pick.
   * Throws RangeError('Unknown hand class <hand>') (via tierOf).
   */
  export function basicReason(hand: HandClass): string;
  ```
- `src/ui/BasicDrill.tsx`: in the `Feedback` element add `reason={basicReason(deal.hand)}`. Layout stays the
  default stacked; lines unchanged.
- Rendered feedback (AQs picked Trash):
  ```html
  <section class="feedback" aria-label="Feedback">
    <p class="feedback-grade" role="status" …>…Wrong — Major</p>
    <dl class="feedback-lines" id=":l:">…Your pick Trash… Hand's tier Strong…</dl>
    <p class="feedback-reason" id=":r:" data-part="reason">Strong: opens from under the gun.</p>
    <button class="feedback-continue" aria-describedby=":g: :r: :l:">Continue</button>
  </section>
  ```

### Rules and algorithms
- `basicReason(hand)`: `t = tierOf(hand)` → `` `${TIER_NAMES[t]}: ${TIER_DEFINITIONS[t]}.` ``.
- The five sentences (lengths 24–58 chars, limit 200):
  | Tier | Example hand | Reason |
  |---|---|---|
  | premium | AA | `Premium: re-raises even an early raise.` (39) |
  | strong | AQs | `Strong: opens from under the gun.` (33) |
  | playable | A9s | `Playable: opens from the middle seats.` (38) |
  | speculative | K8s | `Speculative: plays only from late seats or behind limpers.` (58) |
  | trash | 72o | `Trash: folds everywhere.` (24) |

### Error handling and configuration
- `RangeError('Unknown hand class <hand>')` for a hand not in `HAND_CLASSES` (A-2). Dealt Basic cards come from
  `BASIC_CARD_SET` = `HAND_CLASSES`, so this cannot occur on screen. No settings, no new scripts.

## 6. Behaviour specification

Test conventions: core tests run in Node; `src/ui/BasicDrill.reason.test.tsx` starts with
`// @vitest-environment happy-dom` and copies the mount / click / key / `twinDeals` helpers of
`src/ui/BasicDrill.feedback.test.tsx:1-105`. "Reason" is `[data-part="reason"]`; "Feedback" is
`section[aria-label="Feedback"]`; "lines" are the `dl > div` (dt, dd) pairs; "codes" are the `data-card` values in
`ul[aria-label="Hole cards"]`. One `it` per SPEC item, loops inside, no `it.each`. "One sentence" means it matches
`/^[A-Z][^.!?]*\.$/`. Acceptance tests state the REQ-004.8 text as literals.

### SPEC-01: a Strong hand's reason is "Strong: opens from under the gun."
- Verifies: AC#1
- Behaviour: Given `tierOf('AQs')` is `'strong'` (precondition asserted), When `basicReason('AQs')` is built, Then it
  is exactly `Strong: opens from under the gun.`; and for every hand of `HAND_CLASSES` whose tier is `'strong'`
  (14 hands) the reason is that same sentence.
- Verification: acceptance `src/core/reason/basic-reason.test.ts::a Strong hand's reason is "Strong: opens from under the gun."`

### SPEC-02: AA's reason names its own tier, Premium, whatever was picked
- Verifies: AC#2
- Behaviour: Given `tierOf('AA')` is `'premium'`, When `basicReason('AA')` is built, Then it is exactly
  `Premium: re-raises even an early raise.` and contains none of `Trash`, `Strong`, `Playable`, `Speculative`
  (the function takes only the hand, so the pick cannot reach it; the on-screen pick case is SPEC-07).
- Verification: acceptance `src/core/reason/basic-reason.test.ts::AA's reason is "Premium: re-raises even an early raise." and names no other tier`

### SPEC-03: one hand of each tier reads its REQ-004.8 sentence
- Verifies: AC#3
- Behaviour: Given AA, AQs, A9s, K8s and 72o (tiers premium, strong, playable, speculative, trash; preconditions
  asserted with `tierOf`), When their reasons are built, Then they are exactly, in order:
  `Premium: re-raises even an early raise.`, `Strong: opens from under the gun.`,
  `Playable: opens from the middle seats.`, `Speculative: plays only from late seats or behind limpers.`,
  `Trash: folds everywhere.`
- Verification: acceptance `src/core/reason/basic-reason.test.ts::one hand of each tier reads its tier definition sentence`

### SPEC-04: all 169 Basic reasons are one clean sentence of at most 200 characters
- Verifies: AC#4, DoD#3
- Behaviour: Given every hand of `HAND_CLASSES` (169), When `basicReason(hand)` is generated, Then each: has
  length 1–200; is one sentence; starts with `` `${TIER_NAMES[tierOf(hand)]}: ` ``; equals
  `` `${TIER_NAMES[t]}: ${TIER_DEFINITIONS[t]}.` ``; contains none of `undefined`, `null`, `NaN`, `{`, `}`, `<`, `>`,
  `  ` (double space), ` .`, `: .`, `..`; has no leading/trailing whitespace. The 169 sentences have exactly 5
  distinct values, counted Premium 6, Strong 14, Playable 21, Speculative 32, Trash 96 (REQ-004.6).
- Verification: acceptance `src/core/reason/basic-reason.test.ts::all 169 Basic reasons are one sentence of 1-200 characters with no empty or unfilled slot`

### SPEC-05: an unknown hand class throws instead of giving an empty sentence
- Verifies: AC#4
- Behaviour: Given `'AKx'`, `''` and a 30-character string, When `basicReason` is called, Then it throws `RangeError`
  with message `Unknown hand class <hand>` (the 30-character one cut to 20 characters + `...`).
- Verification: unit `src/core/reason/reason-rules.test.ts::basicReason throws for an unknown hand class`

### SPEC-06: an answered Strong card shows exactly one reason in the feedback, whatever the pick
- Verifies: AC#1, DoD#4
- Behaviour: Given `<BasicDrill hands={['AQs']} />`, Then before any answer there is no reason. For each of the
  five tier buttons on a fresh mount, When it is clicked, Then exactly one reason exists, it is inside Feedback,
  it follows the `dl` and precedes Continue in document order, its text is exactly
  `Strong: opens from under the gun.`, Continue's `aria-describedby` contains the reason's id, and the lines are
  `[['Your pick', <picked tier name>], ["Hand's tier", 'Strong']]`. When the reason itself is clicked, Then a new
  card is dealt with the five answers and no reason.
- Verification: acceptance `src/ui/BasicDrill.reason.test.tsx::an answered Strong card shows "Strong: opens from under the gun." in the feedback whatever was picked`

### SPEC-07: AA answered Trash names Premium, and each next card gets its own reason
- Verifies: AC#2, AC#4
- Behaviour: Given `<BasicDrill hands={['AA']} />`, When Trash is clicked, Then the status is `Wrong — Major`, the
  lines are `[['Your pick', 'Trash'], ["Hand's tier", 'Premium']]` and the one reason is exactly
  `Premium: re-raises even an early raise.` (no `Trash` in it). Given `<BasicDrill seed={1} />` and the twin stream
  `createRandom(1)` (`dealRandomBasicCard` × 3), When Premium is clicked on each of the three deals and Continue
  between them, Then each reason equals `basicReason(<twin deal n>.hand)` and there is never more than one reason.
- Verification: acceptance `src/ui/BasicDrill.reason.test.tsx::AA answered Trash shows the Premium reason and every next card shows its own hand's reason`

### SPEC-08: JJ picked Strong still shows no tier other than the pick and the hand's tier
- Verifies: AC#2
- Behaviour: Given `<BasicDrill hands={['JJ']} />`, When Strong is clicked, Then the tier words in the joined text
  are exactly `['Strong', 'Premium', 'Premium']` (pick line, tier line, reason) and there is no "also OK" (A-6).
  All other assertions of the test unchanged.
- Verification: acceptance `src/ui/BasicDrill.feedback.test.tsx::JJ picked Strong is Acceptable and shows only the picked tier and the hand tier`

### SPEC-09: the Basic feedback with the longest reason passes the layout sweep
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: In `e2e/layout-sweep.spec.ts` a new state "Basic drill feedback with reason, longest"
  (`drillCard: true`): `open` takes the first longest `basicReason` over `HAND_CLASSES` (hand K8s), sets a fixture
  page (`screenFixtureHtml`) with the back link, `<h1>Basic drill</h1>`, `ul.hole-cards[aria-label="Hole cards"]`
  holding two `PlayingCard`s from `dealBasicCard(createRandom(1), hand)`, and
  `<Feedback grade={gradeBasic(hand, 'premium')} lines={[{label:'Your pick', value:'Premium'}, {label:"Hand's tier", value:TIER_NAMES[tierOf(hand)]}]} reason={longest} onContinue={() => undefined} />`
  (stacked), then waits until the status, Continue, `dl.feedback-lines` and `[data-part="reason"]` (text exactly
  the longest reason) are visible. When the sweep runs in all 6 projects, Then it passes axe with 0 violations,
  every visible control (back link, Continue) is ≥ 44 × 44 CSS px, there is no horizontal scroll at 320–1440 px,
  the page fits 375 × 667 without vertical scroll (measured 470 px), and no request leaves the app origin. The
  existing "Basic drill graded" states (real route) now also render a reason and still pass unchanged.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Basic drill feedback with reason, longest passes the layout sweep`

### SPEC-10: lint, typecheck, Prettier, all suites and coverage pass
- Verifies: DoD#1, DoD#2, DoD#3, DoD#6
- Behaviour: When CI's commands run, Then lint (ESLint `--max-warnings 0` incl. the pure-module rule, plus Prettier
  check) and typecheck exit 0; `npm test` reports `Test Files 85 passed (85)` and `Tests 333 passed (333)`
  (326 + 4 + 1 + 2) with coverage ≥ 90% lines in `src/core/**` and ≥ 70% overall; `npm run e2e` lists 198 tests
  (192 + 6) and passes all non-skipped ones; `npm run test:tooling` passes with its pre-change count. No new URL or
  `fetch` appears in `src/**`.
- Verification: command `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling`

### SPEC-11: README describes the Basic reason
- Verifies: DoD#7
- Behaviour: Given `README.md`, Then the Basic feedback paragraph says the feedback also shows one reason sentence,
  "<Tier>: <definition>." for the hand's tier (not the pick), built by `basicReason` in `src/core/reason/reason.ts`
  from `TIER_DEFINITIONS` in `src/core/tier/tier.ts`, with the example "Strong: opens from under the gun.".
- Verification: command `grep -q "basicReason" README.md && grep -q "Strong: opens from under the gun." README.md`

## 7. Edge cases
- Pick equals the hand's tier (Correct): reason unchanged — SPEC-06 loops all five picks.
- Pick differs (Wrong/Acceptable/Major): reason still names the hand's tier — SPEC-02, SPEC-06, SPEC-07, SPEC-08.
- Boundary hand (JJ): no "also OK" tier, reason only repeats the hand's tier — SPEC-08.
- Longest sentence (Speculative, 58 chars) at 320 px and 375 × 667 — SPEC-09.
- Tap on the reason continues (it is inside the feedback) — SPEC-06.
- Next card after Continue: no stale reason — SPEC-06, SPEC-07.
- Unknown hand class — SPEC-05 (A-2).
- Storage, network, permissions, concurrency: N/A — nothing stored or fetched; the reason is a pure function.

## 8. Security considerations
- No new trust boundary: input is the dealt hand from `BASIC_CARD_SET`; the sentence is built from constants and
  rendered as React text (no HTML injection). No new dependency, request (SPEC-09 origin check), secret, logging or
  randomness.

## 9. Non-functional
- Fit 375 × 667: Basic feedback with the longest reason measured at 470 px (SPEC-09 enforces ≤ 667).
- Reason length: 24–58 characters over all 169 hands (limit 200, SPEC-04).
- Cost: a lookup and one template per render; the 169-hand test runs in milliseconds (stays in `npm test`).
  Test cost: +7 Vitest tests, +6 sweep tests.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, open `http://localhost:4173/limitflash/`, choose "Basic drill", tap a tier and read the reason under "Hand's tier"; also `npm run e2e -- e2e/layout-sweep.spec.ts`
- New tests (path → SPEC ids):
  - `src/core/reason/basic-reason.test.ts` → SPEC-01, SPEC-02, SPEC-03, SPEC-04 (acceptance)
  - `src/core/reason/reason-rules.test.ts` → SPEC-05 (unit, added test)
  - `src/ui/BasicDrill.reason.test.tsx` → SPEC-06, SPEC-07 (acceptance)
  - `src/ui/BasicDrill.feedback.test.tsx` → SPEC-08 (locked; one expected array)
  - `e2e/layout-sweep.spec.ts` → SPEC-09 (registration; locked, additive change)
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling` are green.
  2. `npm run build && npm run preview`; at 375 × 667 open Basic drill, tap any tier: below "Your pick" and
     "Hand's tier" one sentence "<hand's tier>: <definition>." appears, matching the "Hand's tier" value, not the
     pick, with Continue below — no scrolling. Tap the sentence → next card with five answers and no reason.
  3. Mutations (each must fail a listed test, then revert): build the reason from the pick instead of
     `tierOf(hand)` (SPEC-02, SPEC-06, SPEC-07); drop the final period (SPEC-01, SPEC-03, SPEC-04); use a wrong
     definition key, e.g. strong ↔ playable (SPEC-01, SPEC-03, SPEC-04); do not pass `reason` in `BasicDrill`
     (SPEC-06, SPEC-07, SPEC-09).
- Orchestrator-only steps (not for the builder): unlock `e2e/layout-sweep.spec.ts` under all 10 owners listed in
  section 5 (additive state) and `src/ui/BasicDrill.feedback.test.tsx` under TASK-6.1 (A-6 one-line change); both
  re-lock at the next green gate.

## 11. Open questions
- None.

## 12. Clarifications log
See `doit/TASK-6.6/qa.md`.
