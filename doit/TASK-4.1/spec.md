# Spec: TASK-4.1 — Deal one Basic card with five tier answers

Status: READY (approved 2026-12-06 — Q-1..Q-4 auto-accepted in autopilot, recommended options; not approved by the user)
Task: TASK-4.1 · Parent/epic: TASK-4 (Drill Basic: name the tier) · Requirements: REQ-007.3, REQ-010.1, REQ-015.1–015.3, REQ-048.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
This is the first real Basic drill screen, a walking skeleton. Home gets its first production entry, "Basic drill"
(`#/basic`). Opening it deals one Basic card: a hand class chosen through the seeded random source and shown as two
concrete hole cards whose suits are also chosen through that source (suited hands share a suit; offsuit hands and
pairs use two different suits). Under the cards are the five tier answers in the order Premium, Strong, Playable,
Speculative, Trash. A pick is graded with the existing `gradeBasic` and the grade is shown as one plain-text line.
The deal is a pure module in `src/core`. The cards are plain rank + suit text; code-drawn card art comes in TASK-4.3,
full feedback with Continue in TASK-6.1. The build-time stub Basic drill from TASK-2.2 is removed (D-2): the real
entry now proves the `/limitflash/` base-path journey, and that journey is this story's only e2e.

## 2. Scope
- In scope:
  - `src/core/cards/cards.ts`: a small port of TLH Trainer's numeric card model (`Card` = rank × 4 + suit).
  - `src/core/deal/basic-deal.ts`: the pure Basic deal (`dealBasicCard`, `dealRandomBasicCard`), seeded random only.
  - `src/ui/BasicDrill.tsx`: the Basic drill screen (heading, two text hole cards, prompt, five answer buttons, the
    grade line after a pick). It is registered in `ROUTES` as `{ id: 'basic', label: 'Basic drill', path: '/basic', order: 2 }`.
  - `src/ui/app.css`: layout for the hole cards and the answer column (each button at least 44 px tall, full width).
  - Removing the TASK-2.2 stub route and its build flag, second preview server and ignore entries (D-2).
  - Re-pinning the locked checks that registering Basic drill breaks, keeping each file's test count (section 5,
    "Locked files this story must change").
  - Two new shared layout sweep states (`Basic drill card`, `Basic drill graded`), both `drillCard: true`.
  - The tooling sandbox copies `src/core/` (the app now imports it), and the coverage probe scales with `src/core/` too (D-5).
  - README: a "Basic drill" paragraph and the updated base-path sentence.
- Not doing:
  - Code-drawn SVG cards, suit colours, snapshot tests (TASK-4.3). The palette (TASK-2.15).
  - Keyboard shortcuts 1–5 and shortcut labels on the buttons (TASK-4.4). Plain buttons already work with Tab + Enter/Space;
    nothing extra is added.
  - Feedback beyond one grade line: picked tier, the hand's tier, Continue, tap-to-continue, the next card, the tier grid,
    the reason, colour, icon, motion (TASK-6.1, 6.6, 6.7, 6.9). After a pick the screen stays on the graded card
    until the learner goes Back to Home.
  - The 10,000-deal suit property test, a URL/test seed hook for e2e, the 30-card e2e sequence and the 100-card
    reproducibility test (TASK-4.2). Decks, progress count, timers, storage (E07, E10).
  - A new e2e spec file, new npm script, CI job or slow test. Changes to `src/core/chart|tier|grade|random` code.
  - Route-table validation and the full REQ-010.1 order (TASK-2.9).
- Scope budget: files=22, lines=650   (cards ~40 + test ~40; basic-deal ~50 + test ~110; BasicDrill ~75 + test ~160; routes ~6; css ~35; App.test ~6; smoke ~10; sweep ~25; pages-base-path ~35; playwright.config ~10; vite.config ~3; eslint.config 1; .gitignore 1; .prettierignore 1; sandbox ~6; coverage.test ~20; README ~12; 2 deleted stub files ~14)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The card model is a port of the subset of `limitholdem/src/engine/cards.ts` this story needs: `Card` (0..51 = rank × 4 + suit), `Rank` (0 = 2 … 12 = A), `Suit` (0..3 = c, d, h, s), `RANK_CHARS = '23456789TJQKA'`, `SUIT_CHARS = 'cdhs'`, `makeCard`, `cardRank`, `cardSuit`, `formatCard`, with the same error messages. It lives in `src/core/cards/cards.ts` | yes | The task Notes name the TLH card model. TASK-4.3 ports TLH's `PlayingCard`, which takes this exact `Card`, so the port drops in | String cards ('Qs'); a `{rank, suit}` object |
| A-2 | Display order is the hand class's first rank, then its second (the higher rank first, e.g. QJo → Q then J). For a pair the two suits come in draw order | yes | Matches how the hand class is written and TLH `handClassOf` | Random order |
| A-3 | The hole cards are a `<ul aria-label="Hole cards">` of two `<li>`, each holding `<span role="img" aria-label="<Rank name> of <suit name>" data-card="<formatCard>">`. `data-card` is TLH's 2-character code (`Qs`, `Th`) and is what tests read | yes | Gives tests a stable hook without parsing display glyphs, and gives screen readers "Queen of spades" now (TASK-4.3 DoD#1 keeps it). Matches TLH `PlayingCard` `data-card` and `cardLabel` | Read the visible text in tests |
| A-4 | The answers are `<button type="button">` elements in a `role="group"` labelled by the visible prompt. After a pick the group is removed and replaced by the grade line, so a card can be answered once | yes | TASK-6.1 says feedback replaces the answer buttons | Keep the buttons, disabled |
| A-5 | AC#6 is checked by text and structure: the screen text contains none of the 9 seat names, the 4 seat-group names, or the words seat, table, limp, call, raise, fold, check (any form), and the only `role="img"` elements are the two cards (no diagram) | yes | These are exactly the things an Advanced card shows (REQ-003, REQ-016) | Snapshot the markup |
| A-6 | The sweep reaches both new states through Home (`goto('/')`, click "Basic drill"), not by URL with a hash | yes | `goto('/')` follows preview's 302 to `/limitflash/` (TASK-2.2 A-3). Clicking avoids relying on a fragment surviving that redirect | `goto('/limitflash/#/basic')` |
| A-7 | No colour is set on suits or grades. Suit symbols are the Unicode text symbols ♠ ♥ ♦ ♣ in the system font, with no variation selector | yes | Palette is TASK-2.15 and drawn cards are TASK-4.3, which replaces this text. Text and the accessible name carry the suit (REQ-046.2) | Red hearts and diamonds now; U+FE0E text-presentation selector |
| A-8 | `BasicDrill` takes optional test props `seed` (default `clockSeed()` once per mount) and `hands` (default `HAND_CLASSES`). Routes render it with no props. The deal happens once per mount in a lazy `useState` initialiser | yes | Lets component tests force AA or QJo and a fixed seed without a URL hook (TASK-4.2 owns that) | Inject a `Random` object; a context provider |

## 3. Current system
- Routing and Home (TASK-2.1): `RouteEntry {id, label, path, order, Screen}` and `ROUTES` in `src/ui/routes.ts:4-17`.
  Today `ROUTES` holds only the build-flagged stub (`src/ui/routes.ts:15-17`, `src/ui/e2e-stub-routes.tsx:4-12`).
  `App` switches on `location.hash` and draws "Back to Home" above any routed screen (`src/ui/App.tsx:14-35`). Home
  renders the "Activities" nav only when entries exist (`src/ui/Home.tsx:4-22`). The route position for Basic drill is 2,
  as in the TASK-2.1 stubs (`src/ui/App.routing.test.tsx:12-17`) and REQ-010.1 (Learn, Basic drill, …).
- Core modules: `HAND_CLASSES` / `HandClass` (`src/core/chart/hand-class.ts:1-17`; ranks use `AKQJT98765432`);
  `TIERS` and `TIER_NAMES` give exactly Premium, Strong, Playable, Speculative, Trash in order (`src/core/tier/tier.ts:8-16`);
  `gradeBasic(hand, pick)` returns `{grade, major}` (`src/core/grade/grade.ts:33-48`), and AA is Premium and not a
  boundary hand (`src/core/grade/grade.test.ts:14-25`), so AA + Strong is `{grade:'wrong', major:false}`;
  `createRandom(seed)` with `int(n)` / `pick(items)` and `clockSeed()` (`src/core/random/random.ts:44-98`).
  Error echo convention: first 20 chars then `...` (`src/core/chart/chart.ts:92-94`, `src/core/grade/grade.ts:13,36-38`).
- Lint: `src/core/**` may not import React, UI, storage or use DOM globals (`eslint.config.js:9,69-82`). Every file
  except `src/core/random/random.ts` is barred from `Math.random` and `getRandomValues` (`eslint.config.js:83-97`).
- Unit tests: Vitest, `environment: 'node'`, DOM tests opt in with `// @vitest-environment happy-dom` and use
  `react-dom/client` + `act` (`src/ui/App.routing.test.tsx:1-52`). Coverage thresholds: 70% overall, 90% `src/core/**`
  (`vite.config.ts:37-46`). Today: `npx vitest run` → 13 files, 59 tests passed (runner summary, 2026-12-06).
- E2E: `baseURL` `http://localhost:4173` (`playwright.config.ts:42`); two preview servers, 4173 (production) and 4174
  (stub build in `dist-e2e-stub`, env `LIMITFLASH_E2E_STUB_ROUTES=1`) (`playwright.config.ts:45-63`).
  `smoke.spec.ts` and `layout-sweep.spec.ts` run in all 6 projects, other specs only at 375×667 (`playwright.config.ts:4,13-33`).
  Today: `npx playwright test --list` → 60 tests in 4 files; by TASK-2.1/2.2 the run is 42 passed, 18 skipped.
- Stub flag: `vite.config.ts:29-31` defines `__LIMITFLASH_E2E_STUB_ROUTES__`, declared in `src/ui/build-flags.d.ts:1-2`;
  `dist-e2e-stub` is ignored in `eslint.config.js:55`, `.gitignore`, `.prettierignore`. The base-path stub journey is
  `e2e/pages-base-path.spec.ts:43-59`. `tests/tooling/workflows.test.ts:135` asserts the deploy job never contains
  `LIMITFLASH_E2E_STUB_ROUTES`; that stays true after removal.
- Tooling sandbox: `tests/tooling/support/sandbox.ts:31-46` copies a fixed file list plus `src/ui` and `e2e/support`,
  but not `src/core` ("pure-boundary probes place their own files there"). Once `src/ui` imports `src/core`, every
  sandbox `typecheck`, `test` and `e2e` run would fail on missing modules. The coverage probe scales with `src/ui` size
  only (`tests/tooling/coverage.test.ts:29-56`); copying `src/core` (fully covered by its own tests) would make the
  "core below 90%" probe pass the threshold, so the probe must scale with `src/core` too.
- TLH Trainer: card encoding and `formatCard` (`limitholdem/src/engine/cards.ts:1-80`); `RANK_NAMES`, `SUIT_NAMES`,
  `RANK_LABELS` ('10' for T) and `cardLabel` ("Ace of spades") (`limitholdem/src/ui/cards/card-art.ts:21-68`).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `src/core/chart/hand-class.ts` → `HAND_CLASSES`, `HandClass` (class list and validation).
  - `src/core/random/random.ts` → `createRandom`, `Random.int`, `Random.pick`, `clockSeed`.
  - `src/core/tier/tier.ts` → `TIERS`, `TIER_NAMES`, `Tier` (answer order and text; no new tier strings).
  - `src/core/grade/grade.ts` → `gradeBasic`, `Grade`.
  - `src/ui/routes.ts` / `src/ui/App.tsx` → registration and the shell's "Back to Home" (no screen-level back control).
  - `src/ui/App.routing.test.tsx:21-52` → happy-dom render / settle / click helpers pattern.
  - `e2e/layout-sweep.spec.ts:22-30` → `SWEEP_STATES` registration; `e2e/support/layout.ts` checks unchanged.
  - `e2e/pages-base-path.spec.ts:6-29` → `recordTraffic` / `expectAllUnder` for the journey.
  - `limitholdem/src/engine/cards.ts` and `limitholdem/src/ui/cards/card-art.ts:21-68` → port of the card encoding,
    rank/suit names and '10' label.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Which hand class a Basic card deals in this story: one class picked uniformly from all 169 `HAND_CLASSES` with `random.pick`, from a stream seeded once with `clockSeed()` each time the screen opens. TASK-4.2 keeps its own property test, e2e seed hook, 30-card sequence and reproducibility test | A fixed walking-skeleton list (e.g. AA, AKs, AKo, QJo, 77) until TASK-4.2; always the same class | Uniform over the 169 is one call, already final, and leaves TASK-4.2 to prove it (property test, e2e seed, 100-card reproducibility) | yes (randomness, user-visible) | auto-accepted (Q-1, autopilot) |
| D-2 | Remove the TASK-2.2 stub Basic drill: delete `src/ui/e2e-stub-routes.tsx` and `src/ui/build-flags.d.ts`, drop the flag from `src/ui/routes.ts` and `vite.config.ts`, drop the 4174 preview server from `playwright.config.ts`, drop `dist-e2e-stub` from `eslint.config.js`, `.gitignore` and `.prettierignore`. Re-pin `e2e/pages-base-path.spec.ts` test 2 to the real Basic drill on the production build (4173) | Keep the stub but make the flag replace ROUTES (`flag ? STUB : [BASIC]`); keep both entries (two "Basic drill" links break the locked spec's `getByRole('link', {name:'Basic drill'})` strict match) | The real entry proves the same thing on the shipped bundle: Home → screen under `/limitflash/`, URL hash, screen heading, Back to Home, every request under the base with no 4xx or failed request. No check is weakened, the journey gains the card and answers, and one of two e2e builds goes away. It also serves as the single new e2e journey (Lean CI) | no | accepted by orchestrator (detective notes, qa.md) |
| D-3 | Card text, accessible name and screen text: each card shows rank label + suit symbol ("Q♠", "10♦"; T shown as 10), accessible name "<Rank> of <suit>" ("Queen of spades"), large text, no suit colour, `data-card="Qs"` test hook | Letter codes ("Qs"); "Q of spades" visible; coloured red suits | TLH labels and names (`card-art.ts:21-68`); TASK-4.3 swaps in drawn cards with the same accessible name | yes (user-visible text) | auto-accepted (Q-2, autopilot) |
| D-4 | Screen layout and the grade line: h1 "Basic drill"; the cards; the prompt "Which tier is this hand?" labelling a vertical column of five full-width ≥ 44 px buttons in tier order; after a pick the buttons are replaced by `<p role="status">` reading exactly `Correct`, `Acceptable`, `Wrong` or `Wrong — Major`; no Continue (TASK-6.1) | Buttons stay (disabled) with no visible result until TASK-6.1; result also names the picked and actual tier now; a Continue that re-deals now | AC#7 needs an observable grade; a single line is the least that TASK-6.1 then replaces, and "Major" next to Wrong matches TASK-6.1's wording | yes (user-visible text/UX) | auto-accepted (Q-3, autopilot) |
| D-5 | `tests/tooling/support/sandbox.ts` adds `src/core` to `SANDBOX_DIRS` (with its tests and data). `tests/tooling/coverage.test.ts` counts `APP_LINES` over `src/ui` and `src/core` non-test sources and resizes its probe modules (section 5 rules) | Copy only non-test core files (core then 0% covered, the "met" run fails); restrict sandbox coverage via CLI flags (unverified vitest CLI merge behaviour) | Smallest change that keeps every sandbox run building and every coverage assertion as strong as today; forced by the first `src/ui` → `src/core` import | no | accepted by orchestrator (detective notes, qa.md) |
| D-6 | Suit draw: suited → `s = random.int(4)`, both cards suit `s`; offsuit and pairs → `s1 = random.int(4)`, `s2 = (s1 + 1 + random.int(3)) % 4`. Every combo of the class is equally likely (suited 4, offsuit 12, pairs 6), and a deal uses exactly 1 (suited) or 2 draws; no rejection loop | Build the combo list and `pick` from it; rejection-sample a second suit | Exact uniformity with fixed draw counts, so a seed's sequence never depends on rejection loops | yes (randomness/fairness) | auto-accepted (Q-4, autopilot) |

## 5. Design

### Files to create / modify
- `src/core/cards/cards.ts` — create: card encoding port (A-1).
- `src/core/cards/cards.test.ts` — create: unit tests (SPEC-09).
- `src/core/deal/basic-deal.ts` — create: `BasicCard`, `dealBasicCard`, `dealRandomBasicCard`.
- `src/core/deal/basic-deal.test.ts` — create: acceptance + unit tests (SPEC-01 … SPEC-04, SPEC-10).
- `src/ui/BasicDrill.tsx` — create: the Basic drill screen.
- `src/ui/BasicDrill.test.tsx` — create: acceptance DOM tests, happy-dom (SPEC-05 … SPEC-08, SPEC-11, SPEC-12).
- `src/ui/routes.ts` — modify: `ROUTES = [{ id: 'basic', label: 'Basic drill', path: '/basic', order: 2, Screen: BasicDrill }]`; remove the stub import and flag.
- `src/ui/app.css` — modify: `.hole-cards`, `.tier-answers` rules.
- `src/ui/App.test.tsx` — modify (re-pin, owner TASK-1.1): exact markup with the Basic drill entry (SPEC-13).
- `src/ui/e2e-stub-routes.tsx` — delete (D-2).
- `src/ui/build-flags.d.ts` — delete (D-2).
- `vite.config.ts` — modify: remove the `define` block (D-2).
- `playwright.config.ts` — modify: remove the 4174 stub web server and its comment (D-2).
- `eslint.config.js` — modify: remove `'dist-e2e-stub'` from `ignores` (D-2).
- `.gitignore` — modify: remove `dist-e2e-stub/` (D-2).
- `.prettierignore` — modify: remove `dist-e2e-stub` (D-2).
- `e2e/smoke.spec.ts` — modify (re-pin, owner TASK-1.1; also listed under TASK-2.2): test 4 (SPEC-14).
- `e2e/layout-sweep.spec.ts` — modify (register, owner TASK-2.1): two `SWEEP_STATES` entries (SPEC-15).
- `e2e/pages-base-path.spec.ts` — modify (re-pin, owner TASK-2.2): test 2 becomes the real journey (SPEC-12).
- `tests/tooling/support/sandbox.ts` — modify: `SANDBOX_DIRS = ['src/ui', 'src/core', 'e2e/support']` and its comment (D-5).
- `tests/tooling/coverage.test.ts` — modify (re-pin, owner TASK-1.1): probe sizes scale with `src/ui` + `src/core` (D-5, SPEC-17).
- `README.md` — modify: Basic drill paragraph and base-path sentence (SPEC-18).

### Locked files this story must change (orchestrator unlocks under the owner, with the reason)
| File | Owner (locked by) | Change | Test count |
|---|---|---|---|
| `e2e/smoke.spec.ts` | TASK-1.1 and TASK-2.2 (locked under both; orchestrator unlocks under both) | Test 4 "app shell has no interactive controls" becomes "Home's only interactive controls are the registered activity entries" (SPEC-14). Tests 1–3 unchanged | 4 → 4 |
| `src/ui/App.test.tsx` | TASK-1.1 (not locked: not in TASK-1.1's `locked_tests`; edit without unlock) | Exact markup re-pinned to include the entry (SPEC-13); keep its assertion count — re-pin, do not drop assertions | 1 → 1 |
| `e2e/layout-sweep.spec.ts` | TASK-2.1 | Two `SWEEP_STATES` entries appended; nothing else changes (SPEC-15) | 5 → 7 generated tests (by design: stories register states) |
| `e2e/pages-base-path.spec.ts` | TASK-2.2 | Test 2 re-pinned from the stub build to the real Basic drill on the production build; `STUB_URL` removed; test 1 and helpers unchanged (SPEC-12) | 2 → 2 |
| `tests/tooling/coverage.test.ts` | TASK-1.1 | `APP_LINES` also counts `src/core`; `CORE_HALF`/`CORE_FULL`/filler/gap sizes rescaled; the three runs and all their assertions unchanged (SPEC-17) | 1 → 1 |
- Unchanged and must still pass: `src/ui/App.routing.test.tsx` (TASK-2.1; its "Home lists exactly the activities in the app
  route table" now sees 1 entry), `tests/tooling/workflows.test.ts`, `tests/readme.test.ts`, all `src/core/**` tests.

### Components, interfaces and data
- `src/core/cards/cards.ts` (pure)
  ```ts
  /** 0..51. card = rank * 4 + suit. 0 = 2c … 51 = As. */
  export type Card = number;
  /** 0..12 for 2 … A. */  export type Rank = number;
  /** 0..3 for clubs, diamonds, hearts, spades. */  export type Suit = number;
  export const RANK_CHARS = '23456789TJQKA';
  export const SUIT_CHARS = 'cdhs';
  export function makeCard(rank: Rank, suit: Suit): Card;   // RangeError(`Invalid rank or suit: ${String(rank)}, ${String(suit)}`)
  export function cardRank(card: Card): Rank;               // card >> 2
  export function cardSuit(card: Card): Suit;               // card & 3
  export function formatCard(card: Card): string;           // 'As'; RangeError(`Invalid card: ${String(card)}`) unless integer 0..51
  ```
- `src/core/deal/basic-deal.ts` (pure; imports only `../cards/cards`, `../chart/hand-class`, type `Random` from `../random/random`)
  ```ts
  export interface BasicCard {
    readonly hand: HandClass;
    readonly cards: readonly [Card, Card];   // [first rank of the class, second rank], A-2
  }
  /** Deals `hand` with seeded suits (D-6). RangeError(`Unknown hand class ${shown}`) if hand is not in HAND_CLASSES. */
  export function dealBasicCard(random: Random, hand: HandClass): BasicCard;
  /** hand = random.pick(hands), then dealBasicCard(random, hand). RangeError('pick needs a non-empty list') for []. */
  export function dealRandomBasicCard(random: Random, hands?: readonly HandClass[]): BasicCard;  // default HAND_CLASSES
  ```
- `src/ui/BasicDrill.tsx`
  ```ts
  export interface BasicDrillProps {
    readonly seed?: number;                      // default clockSeed(), read once per mount (A-8)
    readonly hands?: readonly HandClass[];       // default HAND_CLASSES
  }
  export function BasicDrill({ seed, hands }: BasicDrillProps): JSX.Element;
  ```
  State: `const [card] = useState(() => dealRandomBasicCard(createRandom(seed ?? clockSeed()), hands ?? HAND_CLASSES))`;
  `const [pick, setPick] = useState<Tier | undefined>()`. Grade = `pick === undefined ? undefined : gradeBasic(card.hand, pick)`.
  Markup (texts per Q-2/Q-3, auto-accepted; returns a fragment, the shell owns `<main>` and "Back to Home"):
  ```html
  <h1>Basic drill</h1>
  <ul class="hole-cards" aria-label="Hole cards">
    <li><span role="img" aria-label="Queen of spades" data-card="Qs">Q♠</span></li>
    <li><span role="img" aria-label="Jack of hearts" data-card="Jh">J♥</span></li>
  </ul>
  <!-- before a pick -->
  <div class="tier-answers" role="group" aria-labelledby="basic-prompt">
    <p id="basic-prompt">Which tier is this hand?</p>
    <button type="button">Premium</button> … <button type="button">Trash</button>   <!-- TIERS order, text TIER_NAMES -->
  </div>
  <!-- after a pick (replaces the group) -->
  <p role="status">Wrong</p>
  ```
  Display helpers live in `BasicDrill.tsx` (UI text, not core): rank labels `2 3 4 5 6 7 8 9 10 J Q K A`, rank names
  `Two … Ten Jack Queen King Ace`, suit names `clubs diamonds hearts spades`, symbols `♣ ♦ ♥ ♠` (index = `Suit`).
  Grade text: `correct` → `Correct`, `acceptable` → `Acceptable`, `wrong` + `major:false` → `Wrong`,
  `wrong` + `major:true` → `Wrong — Major` (U+2014 with spaces).
- `src/ui/routes.ts`: `import { BasicDrill } from './BasicDrill';` and
  `export const ROUTES: readonly RouteEntry[] = [{ id: 'basic', label: 'Basic drill', path: '/basic', order: 2, Screen: BasicDrill }];`
  Keep the "Each activity screen adds one entry here." comment.
- `src/ui/app.css` additions: `.hole-cards { display: flex; gap: 12px; margin: 16px 0; padding: 0; list-style: none; font-size: 2.5rem; line-height: 1.2; }`
  and `.tier-answers { display: flex; flex-direction: column; gap: 8px; }`, `.tier-answers button { width: 100%; min-height: 44px; padding: 8px 16px; font: inherit; }`
  (`#basic-prompt` margin 0). The 375 × 667 page must not scroll vertically (estimate ~520 px: padding 32, back link 44,
  h1 ~60, cards ~75, prompt ~30, buttons 5 × 44 + 4 × 8 = 252).
- `e2e/layout-sweep.spec.ts` new entries, appended after Home:
  ```ts
  { name: 'Basic drill card', drillCard: true, open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      await expect(page.getByRole('button', { name: 'Trash' })).toBeVisible();
  } },
  { name: 'Basic drill graded', drillCard: true, open: async (page) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Basic drill' }).click();
      await page.getByRole('button', { name: 'Premium' }).click();
      await expect(page.getByRole('status')).toBeVisible();
  } },
  ```
- `e2e/pages-base-path.spec.ts` test 2 (replaces the stub test; `STUB_URL` removed):
  `test('picking Basic drill under /limitflash/ deals a card, grades a pick and Back to Home returns', …)` — steps in SPEC-12.
- `e2e/smoke.spec.ts` test 4 (replaces "app shell has no interactive controls"):
  `test("Home's only interactive controls are the registered activity entries", …)` — steps in SPEC-14.

### Rules and algorithms
- Hand class → ranks: `high = RANK_CHARS.indexOf(hand[0])`, `low = RANK_CHARS.indexOf(hand[1])` (grid chars
  `AKQJT98765432` are the same characters). Suited iff `hand.length === 3 && hand[2] === 's'`.
- Suits (D-6): suited `s = random.int(4)` → `[makeCard(high, s), makeCard(low, s)]`. Offsuit or pair:
  `s1 = random.int(4)`, `s2 = (s1 + 1 + random.int(3)) % 4` → `[makeCard(high, s1), makeCard(low, s2)]`; `s2 !== s1` always.
  Example: QJo with draws 3, 0 → `s1 = 3` (s), `s2 = (3 + 1 + 0) % 4 = 0` (c) → `Qs`, `Jc`.
- Validation first: `HAND_CLASSES.includes(hand)` else `RangeError('Unknown hand class ' + shown)`, `shown` = the
  first 20 chars plus `...` when longer (`String(hand)` for non-strings). No random draw happens before validation.
- `dealRandomBasicCard` draws `random.pick(hands)` first, then the suit draws, all from the same stream. So the same
  seed always gives the same class and suits.
- Accessible name: `${RANK_NAME[cardRank(c)]} of ${SUIT_NAME[cardSuit(c)]}` (e.g. `Ten of hearts` for `Th`).
  Visible text: `${RANK_LABEL[cardRank(c)]}${SYMBOL[cardSuit(c)]}` (e.g. `10♥`).
- Coverage probe rescale (D-5), with `A` = physical lines of non-test `.ts`/`.tsx` files under `src/ui` and `src/core`:
  core probe `module(10 + 2A)` with `5 + A` functions called (`CORE_HALF`) or all (`CORE_FULL`); filler
  `FILLER_FUNCTIONS = 40 + 6A`; gap `GAP_FUNCTIONS = 60 + 11A`. Bounds (worst case over app coverage, real core ≥ 90%
  as `npm test` enforces): coreLow core ≤ (3A+10)/(5A+20) < 60% and overall ≥ (90+14A)/(100+17A) ≥ 82%; overallLow
  overall ≤ (100+17A)/(220+39A) < 46% with core ≥ 90%; met core ≥ 90%, overall ≥ (100+16A)/(100+17A) ≥ 94%.
  Update the comments to state these bounds.

### Error handling and configuration
- `makeCard`, `formatCard`, `dealBasicCard` throw `RangeError` with the messages above. The UI never passes bad input
  (classes come from `HAND_CLASSES`), so the screen adds no error UI.
- No new config, env var or npm script. One env var (`LIMITFLASH_E2E_STUB_ROUTES`) and one build define are removed.

## 6. Behaviour specification

Test conventions: `src/ui/BasicDrill.test.tsx` starts with `// @vitest-environment happy-dom`, renders with
`createRoot` + `act` into a fresh container (helpers as in `src/ui/App.routing.test.tsx:21-52`), and unmounts after
each test. "Cards" means `[data-card]` elements inside `ul[aria-label="Hole cards"]`. Use one `it` per SPEC item with
loops inside (no `it.each`) so test counts hold.

### SPEC-01: A deal has the hand class's two ranks, first rank first
- Verifies: AC#1
- Behaviour: Given `createRandom(s)` for each seed s in 0..49, When `dealBasicCard(random, 'QJo')` runs, Then
  `cards.map(formatCard)` gives a first code starting with `Q` and a second starting with `J`, the two cards differ, and
  `hand` is `'QJo'`. The same holds for `'AKs'` (A, K), `'T9s'` (T, 9), `'72o'` (7, 2) and `'77'` (7, 7).
- Verification: acceptance `src/core/deal/basic-deal.test.ts::a deal has the hand class ranks with the first rank first and two different cards`

### SPEC-02: Suited deals share one suit
- Verifies: AC#2
- Behaviour: Given seeds 0..199, When `'AKs'` and `'32s'` are dealt, Then each deal's two cards have the same `cardSuit`,
  and over the 200 seeds the shared suit takes all 4 values for each class.
- Verification: acceptance `src/core/deal/basic-deal.test.ts::suited deals share one suit`

### SPEC-03: Offsuit and pair deals use two different suits
- Verifies: AC#3
- Behaviour: Given seeds 0..199, When `'AKo'`, `'72o'`, `'77'` and `'AA'` are dealt, Then each deal's two cards have
  different `cardSuit`, and over the 200 seeds the first card's suit takes all 4 values for each class.
- Verification: acceptance `src/core/deal/basic-deal.test.ts::offsuit and pair deals use two different suits`

### SPEC-04: The same seed deals the same card, and the deal never calls Math.random or crypto
- Verifies: AC#5
- Behaviour: Given seed 12345 twice, When `dealBasicCard` deals `'AKs'`, `'AKo'` and `'77'` from each stream (same
  order), Then the two sequences of `cards` are equal, and `dealRandomBasicCard(createRandom(12345))` twice gives equal
  `hand` and `cards`. With `vi.spyOn(Math, 'random')` and `vi.stubGlobal('crypto', …)` whose `getRandomValues` and
  `randomUUID` are spies, 100 calls of `dealRandomBasicCard(createRandom(i))` call none of the spies. The source text of
  `src/core/deal/basic-deal.ts` and `src/core/cards/cards.ts` contains neither `Math.random` nor `crypto`.
- Verification: acceptance `src/core/deal/basic-deal.test.ts::the same seed deals the same suits and no Math.random or crypto is used`

### SPEC-05: The Basic drill screen shows exactly two hole cards of the dealt class
- Verifies: AC#1, AC#2, AC#3
- Behaviour: Given `<BasicDrill hands={['QJo']} seed={1} />`, When it renders, Then the h1 is "Basic drill", there are
  exactly 2 cards, their `data-card` values start with `Q` and `J`, their visible texts match `/^Q[♠♥♦♣]$/` and
  `/^J[♠♥♦♣]$/`, and their accessible names match `/^Queen of (clubs|diamonds|hearts|spades)$/` and
  `/^Jack of …$/`. With `hands={['T9s']}` the texts start `10` and `9` and the names `Ten of` / `Nine of`. For seeds
  0..19: `hands={['AKs']}` → both `data-card` suits equal; `hands={['AKo']}` and `hands={['77']}` → suits differ.
- Verification: acceptance `src/ui/BasicDrill.test.tsx::a dealt card shows two hole cards with the class ranks and the suit rule`

### SPEC-06: Exactly five answers in tier order
- Verifies: AC#4
- Behaviour: Given any rendered Basic card (`seed={7}`), When the buttons are read, Then the screen has exactly 5
  buttons, all inside the group named "Which tier is this hand?", with texts `['Premium', 'Strong', 'Playable', 'Speculative', 'Trash']` in that order.
- Verification: acceptance `src/ui/BasicDrill.test.tsx::the five tier answers are Premium, Strong, Playable, Speculative and Trash in order`

### SPEC-07: No seat, seat group, table or prior action on a Basic card
- Verifies: AC#6
- Behaviour: Given Basic cards for seeds 0..9 (any classes), When the screen's text and markup are inspected, Then the
  text matches none of `/\b(UTG|UTG\+1|MP|LJ|HJ|CO|BTN|SB|BB|Early|Middle|Late|Blinds?|seat\w*|table\w*|limp\w*|call\w*|rais\w*|fold\w*|check\w*)\b/i`,
  and the only `[role="img"]` elements and the only `svg`/`img`/`canvas` elements are the 2 cards (0 `svg`, `img`, `canvas`).
- Verification: acceptance `src/ui/BasicDrill.test.tsx::a Basic card shows no seat, seat group, table or prior action`

### SPEC-08: A pick is graded against the hand's tier; AA picked Strong is Wrong, not Major
- Verifies: AC#7
- Behaviour: Given `<BasicDrill hands={['AA']} />`, When the learner clicks "Strong", Then a `role="status"` element
  reads exactly `Wrong`, the text contains no `Major`, and no answer button remains. In fresh renders, clicking
  "Premium" shows exactly `Correct`, and clicking "Playable" shows exactly `Wrong — Major`.
- Verification: acceptance `src/ui/BasicDrill.test.tsx::picking a tier grades it against the hand tier: AA picked Strong is Wrong and not Major`

### SPEC-09: Card encoding round-trips and rejects bad values
- Verifies: AC#1
- Behaviour: Given every rank 0..12 and suit 0..3, When `makeCard` runs, Then `cardRank`/`cardSuit` return them,
  `makeCard(12, 3)` is 51 and `formatCard(51)` is `'As'`, `formatCard(0)` is `'2c'`, `formatCard(makeCard(8, 2))` is
  `'Th'`. `makeCard(13, 0)`, `makeCard(0, 4)`, `makeCard(-1, 0)`, `makeCard(1.5, 0)` throw
  `RangeError` `Invalid rank or suit: …`; `formatCard(52)`, `formatCard(-1)`, `formatCard(0.5)` throw `RangeError` `Invalid card: …`.
- Verification: unit `src/core/cards/cards.test.ts::makeCard, cardRank, cardSuit and formatCard round-trip every card`, unit `src/core/cards/cards.test.ts::makeCard and formatCard reject out-of-range values`

### SPEC-10: Unknown hand classes throw; dealRandomBasicCard picks once from its list
- Verifies: AC#5
- Behaviour: Given `dealBasicCard(createRandom(1), h)` for `h` in `'AKx'`, `'KA'`, `'aa'`, `''`, `'A'.repeat(25)`, When it
  runs, Then it throws `RangeError` with message `Unknown hand class <h>` (the 25-char case shows 20 `A`s then `...`).
  Given `dealRandomBasicCard(createRandom(9), ['AKs'])`, Then `hand` is `'AKs'`; given `dealRandomBasicCard(createRandom(9))`
  and a twin `createRandom(9).pick(HAND_CLASSES)`, Then the hands are equal; `dealRandomBasicCard(createRandom(9), [])`
  throws `RangeError` `pick needs a non-empty list`.
- Verification: unit `src/core/deal/basic-deal.test.ts::unknown hand classes throw and dealRandomBasicCard picks the class from its list`

### SPEC-11: Home registers Basic drill, which opens a dealt card, and Back to Home returns
- Verifies: AC#8
- Behaviour: Given `<App />` with the default `ROUTES` and no hash, When it renders, Then the "Activities" nav holds
  exactly one link, "Basic drill", href `#/basic`, and `ROUTES` has exactly one entry with id `basic`, path `/basic`,
  order 2. When the learner clicks it, Then `location.hash` is `#/basic`, the h1 is "Basic drill", 2 cards and 5 answer
  buttons are shown, and "Back to Home" (href `#/`) is shown. When the learner clicks "Back to Home", Then Home's h1
  "LimitFlash" and the one entry are shown and no card is.
- Verification: acceptance `src/ui/BasicDrill.test.tsx::Home lists Basic drill, which opens a dealt card, and Back to Home returns`

### SPEC-12: The real journey under /limitflash/ (the story's one e2e journey)
- Verifies: AC#8, AC#1, AC#4, DoD#6
- Behaviour: Given the production preview at `http://localhost:4173/limitflash/` (375×667, Chromium and WebKit), When
  the learner opens Home, clicks "Basic drill", Then the URL is `…/limitflash/#/basic`, the h1 "Basic drill" is visible,
  there are 2 `[data-card]` elements whose values each match `/^[2-9TJQKA][cdhs]$/`, and the buttons read
  `Premium, Strong, Playable, Speculative, Trash`. When the learner clicks "Premium", Then the status reads one of
  `Correct`, `Acceptable`, `Wrong`, `Wrong — Major` and no button remains. When the learner clicks "Back to Home", Then
  the h1 "LimitFlash" is visible. Every request was under `/limitflash/` with status < 400 and none failed.
- Verification: acceptance `e2e/pages-base-path.spec.ts::picking Basic drill under /limitflash/ deals a card, grades a pick and Back to Home returns`

### SPEC-13: The static shell render shows Home with the Basic drill entry
- Verifies: AC#8
- Behaviour: Given the default `ROUTES` and a server render, When `renderToStaticMarkup(<App />)` runs, Then the markup
  is exactly `<main id="app-root"><h1>LimitFlash</h1><nav aria-label="Activities"><ul class="home-entries"><li><a href="#/basic">Basic drill</a></li></ul></nav></main>`.
- Verification: unit `src/ui/App.test.tsx::App renders the app root with its heading and the Basic drill entry`

### SPEC-14: Home's only interactive controls are the registered activity entries
- Verifies: AC#8
- Behaviour: Given the production build at `/` (all 6 smoke projects), When Home is visible, Then
  `#root :is(button, a[href], input, select, textarea, [role=button], [tabindex])` has exactly 1 match, it is inside
  `nav[aria-label="Activities"]`, and the nav's links read exactly `['Basic drill']`.
- Verification: acceptance `e2e/smoke.spec.ts::Home's only interactive controls are the registered activity entries`

### SPEC-15: Both Basic drill states pass the shared layout sweep
- Verifies: DoD#4, DoD#5, DoD#6, DoD#8
- Behaviour: Given the 6 sweep projects, When the "Basic drill card" state (fresh card) and the "Basic drill graded"
  state (after picking Premium) open, Then for each: every request has the app's origin, axe reports zero violations,
  every visible control (Back to Home, the 5 answers) is at least 44 × 44 CSS px, there is no horizontal scroll at 320,
  375, 390, 768, 1024, 1280 and 1440 px, and the page fits 375 × 667 without vertical scrolling.
- Verification: acceptance `e2e/layout-sweep.spec.ts::Basic drill card passes the layout sweep`, acceptance `e2e/layout-sweep.spec.ts::Basic drill graded passes the layout sweep`

### SPEC-16: Lint, typecheck and Prettier pass with zero warnings
- Verifies: DoD#2
- Behaviour: Given the finished change, When the checks run, Then each exits 0 with no warnings, including the
  pure-module and seeded-random rules on the new `src/core` files.
- Verification: command `npm run lint && npm run typecheck`

### SPEC-17: All suites pass with coverage, the tooling sandbox still works, and CI is green
- Verifies: DoD#1, DoD#3
- Behaviour: Given the finished change, When `npm test` runs, Then the runner summary shows 16 files and 71 tests
  passed (59 + cards 2 + basic-deal 5 + BasicDrill 5) and coverage meets 90% lines in `src/core/**` and 70% overall.
  `npm run e2e` lists 72 tests (60 + 2 states × 6) and passes 54 with 18 skipped. `npm run test:tooling` passes with the
  same test count as before this change (read both counts from the runner summary), including the re-pinned coverage
  probe. The branch CI and Tooling runs are green.
- Verification: command `npm test && npm run e2e && npm run test:tooling`

### SPEC-18: README describes the Basic drill and the base-path journey
- Verifies: DoD#7
- Behaviour: Given `README.md`, When read, Then "Screens and the layout sweep" has a paragraph saying Home's "Basic drill"
  entry opens `#/basic`, which deals one card through `src/core/deal/basic-deal.ts` with the seeded random source
  (suited hands share a suit, offsuit hands and pairs use two suits), shows the five answers Premium, Strong,
  Playable, Speculative, Trash, and grades a pick with Correct, Acceptable, Wrong or Wrong — Major. The Deployment
  section says `e2e/pages-base-path.spec.ts` checks the assets and the Home → Basic drill → Home journey under `/limitflash/`.
- Verification: command `grep -q "src/core/deal/basic-deal.ts" README.md && grep -q "#/basic" README.md && grep -q "Speculative" README.md && grep -q "Home → Basic drill → Home" README.md`

## 7. Edge cases
- Pairs (two cards of the same rank): suits must differ, else the two cards would be identical — SPEC-01, SPEC-03.
- Ten displayed as `10`, encoded `T` — SPEC-05, SPEC-09.
- Lowest classes (`32s`, `72o`) and highest (`AA`, `AKs`) — SPEC-01 … SPEC-03.
- Unknown hand class or empty class list passed to the pure module — SPEC-10. Not reachable from the UI.
- Double answer: the buttons are removed after the first pick — SPEC-08.
- Narrow 320 px and the 375 × 667 fit for both states — SPEC-15.
- React StrictMode runs the lazy `useState` initialiser twice in dev; both calls are pure with the same seed, so the
  card is the same — no SPEC needed (A-8).
- Storage, concurrency, network, permissions: N/A. Nothing is stored or fetched.

## 8. Security considerations
- Trust boundary: none new. `location.hash` handling is unchanged (exact match). Deal inputs come from `HAND_CLASSES`.
- Randomness: the seeded xoshiro stream (not a CSPRNG) decides class and suits. This is a practice app with no stakes, so
  fairness needs uniformity, not unpredictability; D-6 is exactly uniform. ESLint still bars `Math.random` and
  `getRandomValues` outside `random.ts`; SPEC-04 also checks it at runtime.
- No new dependency, no secrets, no logging. No new request: text symbols in the system font, no font or image files
  (SPEC-12, SPEC-15 origin checks).
- Removing the stub build removes a build-time code path that could otherwise ship by a wrong env var.

## 9. Non-functional
- 375 × 667: both drill states fit without vertical scroll (SPEC-15); estimated content height ~520 px.
- E2E cost: +12 sweep runs (2 states × 6 projects); the journey replaces the stub test (0 net); one fewer production build
  and preview server per e2e run (4174 removed).
- Tooling cost: sandbox `test` runs now also run the `src/core` tests (all sub-second today), and the coverage probe
  modules grow with app size (linear, a few thousand generated functions).
- Bundle: + the core chart/tier/grade code and the JSON chart now ship in the app bundle (they were already the app's data).

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run build && npm run preview`, then open `http://localhost:4173/limitflash/`, pick "Basic drill", pick a tier, then "Back to Home". Also `npm run e2e -- e2e/pages-base-path.spec.ts e2e/layout-sweep.spec.ts`.
- New tests (path → SPEC ids):
  - `src/core/cards/cards.test.ts` → SPEC-09 (2 tests, unit)
  - `src/core/deal/basic-deal.test.ts` → SPEC-01, 02, 03, 04 (acceptance), SPEC-10 (unit) — 5 tests
  - `src/ui/BasicDrill.test.tsx` → SPEC-05, 06, 07, 08, 11 (5 tests, acceptance, happy-dom)
  - Re-pinned: `src/ui/App.test.tsx` → SPEC-13; `e2e/smoke.spec.ts` → SPEC-14; `e2e/pages-base-path.spec.ts` → SPEC-12;
    `tests/tooling/coverage.test.ts` → SPEC-17. Registered: `e2e/layout-sweep.spec.ts` → SPEC-15.
  - Expected totals (confirm from runner summaries, not `vitest list`): `npm test` 71 passed in 16 files
    (59 + 2 + 5 + 5); `npm run e2e` 72 listed, 54 passed, 18 skipped; `npm run test:tooling` unchanged count.
- Builder must run `npm run test:tooling` locally before pushing (sandbox and a tooling test change).
- End-to-end scenario for the Judge:
  1. `npm run lint && npm run typecheck && npm test && npm run e2e && npm run test:tooling` are green.
  2. `npm run build && npm run preview`; open `http://localhost:4173/limitflash/`. Home shows one entry "Basic drill".
     Open it 5 times (Back to Home in between): each time two cards that follow the class's suit rule and five answers
     in order; picking a tier shows one grade line and removes the buttons.
  3. Temporarily change the `ROUTES` Screen in `src/ui/routes.ts` to `() => createElement(BasicDrill, { hands: ['AA'] })` (import `createElement` from 'react'); pick Strong → `Wrong` without Major; revert.
  4. Temporarily change D-6 to `s2 = random.int(4)`; SPEC-03 and SPEC-05 fail. Revert.
  5. Temporarily add `min-height: 200px` to `.tier-answers button`; the sweep's two Basic drill states fail the 375 × 667 fit. Revert.
  6. `grep -rn "STUB_ROUTES\|stub-basic\|dist-e2e-stub\|4174" src e2e tests playwright.config.ts vite.config.ts eslint.config.js .gitignore .prettierignore` prints nothing.
- Orchestrator-only steps (not for the builder): before the build, unlock under their owners with a reason
  ("TASK-4.1 registers Basic drill; re-pin, same test count"): `e2e/smoke.spec.ts` (TASK-1.1, TASK-2.2),
  `tests/tooling/coverage.test.ts` (TASK-1.1), `e2e/layout-sweep.spec.ts` (TASK-2.1, register states),
  `e2e/pages-base-path.spec.ts` (TASK-2.2). `src/ui/App.test.tsx` is not locked (no unlock needed; its assertion count must not drop). Re-lock them after
  the first green build. Note on TASK-2.2 that its stub route was retired by TASK-4.1 (D-2). Check TASK-4.1's AC/DoD in Backlog.

## 11. Open questions
- None. Q-1 (D-1), Q-2 (D-3), Q-3 (D-4) and Q-4 (D-6) were auto-accepted in autopilot with the recommended options
  (not user decisions; see `doit/TASK-4.1/qa.md`). D-2 and D-5 were accepted by the orchestrator.

## 12. Clarifications log
See `doit/TASK-4.1/qa.md`.
