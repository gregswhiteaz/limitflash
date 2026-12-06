# Spec: TASK-4.3 — Show code-drawn hole cards that fit a phone screen

Status: READY (approved 2026-12-06)
Task: TASK-4.3 · Parent/epic: TASK-4 (Drill Basic: name the tier) · Requirements: REQ-050.2, REQ-047.3 (DoD: REQ-046.1, REQ-046.4, REQ-047.2, REQ-048.2, REQ-048.4, REQ-049.1) · Dream: limit-flash

## 1. Summary
The Basic drill shows its two hole cards as plain text today ("A♠", `src/ui/BasicDrill.tsx:37-49`). This story
ports TLH Trainer's code-drawn card face (`limitholdem/src/ui/cards/PlayingCard.tsx`, `card-art.ts`: an SVG with a
60 × 84 viewBox, a stroked rank glyph in the top-left corner and a filled suit symbol in the bottom-right corner)
into `src/ui/cards/` and uses it for the hole cards. Each card keeps its accessible name ("Ace of spades"). One e2e
journey deals As Kh and checks the cards are drawn with no image request and that the cards and five answers are
in view at 375 × 667. The shared sweep's drill-card check also measures at the project viewport, so 390 × 844 and
1280 × 800 are checked.

## 2. Scope
- In scope:
  - `src/ui/cards/card-art.ts` (new): TLH's card geometry, colours, rank glyphs, suit symbols and `cardLabel`.
  - `src/ui/cards/PlayingCard.tsx` (new): `CardFace` (the SVG) and `PlayingCard` (the labelled wrapper the drill shows).
  - `src/ui/BasicDrill.tsx`: replace the local `HoleCard` and its tables with `PlayingCard`.
  - `src/ui/app.css`: on-screen card size, a `.visually-hidden` utility, drop the 2.5rem text sizing of `.hole-cards`.
  - `src/ui/cards/PlayingCard.test.tsx` (new) and its snapshot file `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg`.
  - `e2e/hole-cards.spec.ts` (new): the story's one e2e journey (AC#1, AC#3, DoD#1, DoD#7).
  - `e2e/support/layout.ts`: `expectDrillCardFits` also measures at the project viewport (AC#4).
  - README: one paragraph on the card component and its tests.
- Not doing:
  - Card backs and the TLH logo image (`CardBack`, `tlh-logo.jpg`): the drill shows no face-down card, and the
    logo would be an image file.
  - A four-colour deck or any deck-colour setting (`DeckColours`, `DeckColoursContext`): no LimitFlash requirement
    asks for one. Two-colour only.
  - Deal or feedback motion (REQ-050.4), the palette and font stack (REQ-050.1, TASK-2.15), the logo (REQ-050.3).
  - The progress area of the drill card (E07); the Advanced card (E05 reuses the component later).
  - Any change to `src/core/*`, deal order, answers, grading or feedback.
  - Edits to locked tests: `e2e/layout-sweep.spec.ts`, `src/ui/BasicDrill.test.tsx`,
    `src/ui/BasicDrill.feedback.test.tsx`, `e2e/pages-base-path.spec.ts`, `e2e/smoke.spec.ts`,
    `e2e/basic-drill-seed.spec.ts`, `tests/readme.test.ts`. No new `SWEEP_STATES` entry: the cards are a change to
    the already-registered states "Basic drill card", "Basic drill graded" and "Basic drill graded, progress won't
    be saved" (`e2e/layout-sweep.spec.ts:36-56,107-118`).
  - CI, npm script, Playwright or Vite config changes; new dependencies; slow tests.
- Scope budget: files=9, lines=470   (card-art.ts ~115; PlayingCard.tsx ~70; PlayingCard.test.tsx ~120; snapshot .svg ~3; BasicDrill.tsx ~40 removed/5 added; app.css ~25; hole-cards.spec.ts ~70; layout.ts ~20; README ~6)

### Assumptions (decided without asking — reviewed by the user after completion)
| ID | Assumption | Reversible? | Rationale | Alternatives |
|---|---|---|---|---|
| A-1 | The element with `data-card`, `role="img"` and `aria-label` is a `<span class="playing-card">` wrapper. Inside it the SVG has `aria-hidden="true"` and `focusable="false"`, followed by a `.visually-hidden` text fallback such as `A♠` or `10♥` | yes | The locked `src/ui/BasicDrill.test.tsx:50-55,69-77` reads `ul[aria-label="Hole cards"] [data-card]` and expects its `textContent` to match `/^Q[♠♥♦♣]$/`. An SVG of paths has no text, so putting `data-card` on the SVG (as TLH does) would break that locked test. `role="img"` makes the children presentational, so screen readers announce only "Ace of spades". The text also works as a plain-text fallback (copy, reader view) | Put `data-card`/`role` on the SVG as TLH does and edit the locked test (an `ask`: locked by TASK-4.1/TASK-6.1); use a `<desc>` inside the SVG (adds an accessible description, so VoiceOver reads it twice) |
| A-2 | The e2e deals As Kh by fixing the page clock at `Date.UTC(2026, 0, 1) + 735` = 1767225600735 ms. `clockSeed` → 1994042079, whose first `dealRandomBasicCard` is `['As', 'Kh']` (found by running the current `src/core` code on 2026-12-06; the first matching offsets from that date are 735, 2856, 3159 ms) | yes | Same method as TASK-4.2 A-2 (`e2e/basic-drill-seed.spec.ts:9,28`). No seed hook in the app. The spec also checks the expected deal against `src/core` at run time, so a change in the deal code fails clearly instead of quietly showing a different hand | `?seed=` URL parameter (a public surface); mounting `BasicDrill` with `hands={['AKo']}` in a fixture page (suits are still random) |
| A-3 | "No image file request" is checked in two ways. (1) From the moment Home is visible until the cards are checked, no request has `resourceType() === 'image'` or a URL ending in `.png .jpg .jpeg .gif .webp .avif .svg .ico`. (2) The hole-card list contains no `img`, `image`, `picture`, `object` or `embed` element, and every element in it has computed `background-image: none` | yes | Home may fetch the manifest or apple-touch icon (`tools/pwa/install-plugin.ts:33-41`) before this point. The drill is a hash route with no reload, so every request after Home comes from the drill screen | Record from `goto` and allow-list the icons |
| A-4 | `card-art.ts` and `PlayingCard.tsx` live in `src/ui/cards/` (as in TLH) and import `cardRank`, `cardSuit` and `formatCard` from `src/core/cards/cards.ts` (ported from the same TLH module, `src/core/cards/cards.ts:1`) | yes | They draw UI and are not chart logic. They stay out of the `src/core/**` purity lint and the 90% bucket (`eslint.config.js:9`, `vite.config.ts:41-44`), but the tests still cover them fully | Put `card-art.ts` in `src/core/cards/` |
| A-5 | The "big corner index" is checked in the e2e as the rendered rank glyph's bounding box: at least 28 CSS px tall, with its top-left corner in the card's top-left quarter; and the suit symbol box: at least 28 CSS px tall, in the card's bottom-right quarter | yes | 28 units is TLH's native glyph height (`card-art.ts` RANK_ORIGIN/SUIT_HEIGHT), so any on-screen size ≥ 1× passes. Body text is 16 px | Exact pixel sizes (fragile across browsers) |

## 3. Current system
- Screen: `BasicDrill` renders `<ul className="hole-cards" aria-label="Hole cards">` with one `<li>` per card holding
  `HoleCard`, a `<span role="img" aria-label="Ace of spades" data-card="As">A♠</span>` (`src/ui/BasicDrill.tsx:37-49,70-76`).
  Its local tables `RANK_LABELS`, `RANK_NAMES`, `SUIT_NAMES`, `SUIT_SYMBOLS` (`BasicDrill.tsx:17-35`) are only used by `HoleCard`.
- Answers are five buttons in `.tier-answers` (`BasicDrill.tsx:77-85`); after a pick, `Feedback` (`src/ui/Feedback.tsx`).
  `App` wraps every route in `<main id="app-root">` with a 44 px "Back to Home" link (`src/ui/App.tsx:21-29`).
- CSS: `.hole-cards` is a flex row with 12 px gap, 16 px vertical margin, `font-size: 2.5rem` (`src/ui/app.css:47-55`);
  `#app-root` max 640 px, 16 px padding (`app.css:13-18`). There is no visually-hidden utility.
- Cards: `Card = rank * 4 + suit`, `RANK_CHARS = '23456789TJQKA'`, `SUIT_CHARS = 'cdhs'`; `cardRank`, `cardSuit`,
  `makeCard`, `formatCard` (throws `RangeError('Invalid card: …')`) (`src/core/cards/cards.ts:3-38`). As = 51, Kh = 46.
- Source to port: `limitholdem/src/ui/cards/card-art.ts:1-129` (constants, `cardLabel`, `RANK_GLYPHS`, `SUIT_SYMBOLS`)
  and `limitholdem/src/ui/cards/PlayingCard.tsx:38-95` (`PlayingCard` SVG). TLH's tests: `limitholdem/tests/ui/card-art.test.ts`.
  TLH draws table hole cards at the native 60 × 84 CSS px.
- Locked tests that read the cards (unchanged, must still pass): `src/ui/BasicDrill.test.tsx:50-80` (`[data-card]`
  count 2, `data-card` codes, `aria-label` names, `textContent` like `Q♠` / `10♥`), `src/ui/BasicDrill.feedback.test.tsx:81`,
  `e2e/pages-base-path.spec.ts:53-56`, `e2e/basic-drill-seed.spec.ts:37-38` (all read `[data-card]` / `data-card`).
- Layout sweep: `SWEEP_STATES` already has "Basic drill card" (`drillCard: true`), "Basic drill graded" and "Basic drill
  graded, progress won't be saved" (`e2e/layout-sweep.spec.ts:36-56,107-118`). It runs in all six projects
  (`playwright.config.ts:4,13-33`). `expectDrillCardFits` always resizes to 375 × 667 and measures there only
  (`e2e/support/layout.ts:90-109`). The locked probe at `e2e/layout-sweep.spec.ts:241-256` expects the message
  `Drill card does not fit 375 x 667 on probe` and the viewport restored; it runs only in the 375 × 667 projects.
- E2E: specs other than smoke and the sweep run in `chromium-375x667` and `webkit-375x667` only (`playwright.config.ts:13-25`).
  `npx playwright test --list` → 140 tests in 8 files today.
- Unit tests: Vitest, node environment by default, happy-dom per file opt-in; coverage 70% overall, 90% `src/core/**`
  (`vite.config.ts:36-45`). `react-dom/server` `renderToStaticMarkup` is available (react-dom 19.3.1, `package.json:20`).
- CI: e2e runs in `mcr.microsoft.com/playwright:v1.65.1-noble` on Linux (`.github/workflows/ci.yml:45-63`). Docker is not
  installed on the dev Mac, so Linux screenshot baselines can't be made locally (relevant to Q-2).
- Existing code to reuse (path → what to reuse instead of writing new):
  - `limitholdem/src/ui/cards/card-art.ts` → constants, `RANK_GLYPHS`, `SUIT_SYMBOLS`, `cardLabel` (copied, two-colour only).
  - `limitholdem/src/ui/cards/PlayingCard.tsx` → the face SVG markup (becomes `CardFace`).
  - `src/core/cards/cards.ts` → `cardRank`, `cardSuit`, `formatCard`, `makeCard`.
  - `src/core/deal/basic-deal.ts`, `src/core/random/random.ts` → `dealRandomBasicCard`, `createRandom`, `clockSeed` (e2e expected deal).
  - `e2e/support/layout.ts` → `recordRequestOrigins`, `expectOnlyOrigin`, `DRILL_CARD_VIEWPORT`.

## 4. Decisions
| ID | Decision | Alternatives considered | Rationale | Material? | Approved by |
|---|---|---|---|---|---|
| D-1 | Card look: TLH's face art copied unchanged (face `#FAFAF7`, border `#A7AEB8`, radius 5, rank glyph stroked 4.5 at (6, 6), suit symbol filled with its box ending at (54, 78), black `#111111` clubs/spades, red `#B42318` hearts/diamonds), shown at 90 × 126 CSS px (1.5× TLH's 60 × 84 viewBox) | Native 60 × 84; four-colour deck; text cards | REQ-050.2 and the task Notes say port TLH's cards. 90 × 126 keeps the 375 × 667 page at about 593 px tall (section 9) | yes | Q-1 |
| D-2 | The AC#2 "visual snapshot" a Vitest file snapshot of the As Kh SVG image (`src/ui/cards/__snapshots__/hole-cards-As-Kh.svg`): the vector picture itself, the same on every OS and checked by `npm test` in CI | Playwright PNG baselines (TLH's approach, with a separate Visual workflow); a skipped-on-CI screenshot | No CI or tooling change, no per-OS baselines (Lean CI rule). The user approves the snapshot by opening the .svg file | yes | Q-2 |
| D-3 | `PlayingCard` is a labelled `span` wrapper around an `aria-hidden` SVG plus hidden text (A-1) | Label on the SVG (TLH) | Keeps locked tests green unchanged | no | n/a (A-1) |
| D-4 | `expectDrillCardFits` measures at 375 × 667 and also at the project viewport when it differs | Edit the locked sweep to add a separate check | AC#4 asks for measurement at 390 × 844 and 1280 × 800; the helper is not locked, and the locked probe still holds (same 375 × 667 message, viewport restored) | no | n/a |
| D-5 | As Kh comes from a fixed page clock (A-2) | App seed hook | No product surface for tests | no | n/a (A-2) |

## 5. Design

### Files to create / modify
- `src/ui/cards/card-art.ts` — create: geometry, colours, glyphs, `cardLabel`, text-fallback tables.
- `src/ui/cards/PlayingCard.tsx` — create: `CardFace`, `PlayingCard`.
- `src/ui/cards/PlayingCard.test.tsx` — create: SPEC-01, SPEC-02, SPEC-03.
- `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` — create (written by the first `vitest -u` run of SPEC-03, then approved).
- `src/ui/BasicDrill.tsx` — modify: render `<PlayingCard card={card} />` in each `<li>`; delete `HoleCard` and lines 17-35; drop the `cardRank`, `cardSuit`, `formatCard`, `Card` imports if unused.
- `src/ui/app.css` — modify: card sizing, `.visually-hidden`, `.hole-cards` without `font-size`/`line-height`.
- `e2e/hole-cards.spec.ts` — create: SPEC-04 (the one e2e journey).
- `e2e/support/layout.ts` — modify: `expectDrillCardFits` (SPEC-06).
- `README.md` — modify: SPEC-08.

### Components, interfaces and data
- `src/ui/cards/card-art.ts` (no React, no DOM):
  ```ts
  /** CSS px = SVG user units (viewBox 0 0 60 84). */
  export const CARD_WIDTH = 60;
  export const CARD_HEIGHT = 84;
  export const CARD_RADIUS = 5;
  export const FACE_FILL = '#FAFAF7';
  export const FACE_BORDER = '#A7AEB8';
  export const RANK_ORIGIN = { x: 6, y: 6 } as const;
  export const RANK_STROKE_WIDTH = 4.5;
  export const SUIT_END = { x: 54, y: 78 } as const;
  export const SUIT_HEIGHT = 30;
  export const SUIT_NAMES = ['clubs', 'diamonds', 'hearts', 'spades'] as const;
  export const RANK_NAMES = ['Two', …, 'Ace'] as const;          // 13, index = Rank
  export const RANK_LABELS = ['2', …, '9', '10', 'J', 'Q', 'K', 'A'] as const;
  /** Text fallback symbols, index = Suit. */
  export const SUIT_TEXT = ['♣', '♦', '♥', '♠'] as const;
  /** Index = Suit (clubs, diamonds, hearts, spades). */
  export const SUIT_COLOURS = ['#111111', '#B42318', '#B42318', '#111111'] as const;
  export type SuitName = (typeof SUIT_NAMES)[number];
  export type RankLabel = (typeof RANK_LABELS)[number];
  export function cardLabel(card: Card): string;   // 'Ace of spades'; throws formatCard's RangeError
  export function cardText(card: Card): string;    // 'A♠', '10♥'; throws formatCard's RangeError
  export const RANK_GLYPHS: Readonly<Record<RankLabel, { width: number; d: string }>>;  // copied verbatim from TLH card-art.ts:76-105
  export const SUIT_SYMBOLS: Readonly<Record<SuitName, { width: number; d: string }>>;  // copied verbatim from TLH card-art.ts:108-129
  ```
  The colour values above are D-1 (approved by Q-1: TLH two-colour, shown at 90 × 126).
- `src/ui/cards/PlayingCard.tsx`:
  ```tsx
  export interface CardProps { readonly card: Card }
  /** The drawn face only: TLH's SVG, aria-hidden. Used inside PlayingCard and by the snapshot test. */
  export function CardFace({ card }: CardProps): JSX.Element;
  /** What screens show: the labelled card. */
  export function PlayingCard({ card }: CardProps): JSX.Element;
  ```
  `CardFace` markup (attribute order as written; values from card-art):
  ```html
  <svg xmlns="http://www.w3.org/2000/svg" width="60" height="84" viewBox="0 0 60 84"
       aria-hidden="true" focusable="false" data-part="face">
    <rect x="0.5" y="0.5" width="59" height="83" rx="5" fill="#FAFAF7" stroke="#A7AEB8" stroke-width="1"/>
    <g data-part="rank" data-rank="A" transform="translate(6 6)" fill="none" stroke="<colour>"
       stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="<RANK_GLYPHS[label].d>"/></g>
    <g data-part="suit" data-suit="spades" transform="translate(<54 - symbol.width> 48)" fill="<colour>">
       <path d="<SUIT_SYMBOLS[suit].d>"/></g>
  </svg>
  ```
  `PlayingCard` markup:
  ```html
  <span class="playing-card" role="img" aria-label="Ace of spades" data-card="As">
    <CardFace card={card} /><span class="visually-hidden">A♠</span>
  </span>
  ```
  `formatCard(card)` runs first, so an invalid card throws `RangeError('Invalid card: <n>')` before anything renders.
- `src/ui/BasicDrill.tsx`: `<li key={card}><PlayingCard card={card} /></li>`. Nothing else changes.
- `src/ui/app.css`:
  ```css
  .hole-cards { display: flex; gap: 12px; margin: 16px 0; padding: 0; list-style: none; }
  .playing-card { display: block; }
  .playing-card svg { display: block; width: 90px; height: 126px; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden;
    clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
  ```
- `e2e/support/layout.ts` `expectDrillCardFits(page, label)`: measures `scrollHeight`/`clientHeight` at
  `DRILL_CARD_VIEWPORT`, and then, if the original project viewport differs, at the original viewport. Each failing
  size adds one line `Drill card does not fit <w> x <h> on <label>: scrollHeight <s> > clientHeight <c>`; lines are
  joined with `\n` and thrown after the viewport is restored. Same signature.
- `e2e/hole-cards.spec.ts`:
  ```ts
  const FIXED_TIME_MS = Date.UTC(2026, 0, 1) + 735; // 1767225600735; clockSeed → 1994042079 deals As Kh
  ```

### Rules and algorithms
- Card label: `${RANK_NAMES[cardRank(card)]} of ${SUIT_NAMES[cardSuit(card)]}`. 51 → "Ace of spades", 46 → "King of
  hearts", 34 → "Ten of hearts", 0 → "Two of clubs".
- Text fallback: `RANK_LABELS[rank] + SUIT_TEXT[suit]`. 51 → `A♠`, 34 → `10♥`, 0 → `2♣`.
- Colour: suit 0 or 3 → `#111111`; suit 1 or 2 → `#B42318`.
- Suit symbol placement: `translate(54 - width, 48)`; spades width 28 → `translate(26 48)`; hearts and clubs width 30 →
  `translate(24 48)`; diamonds width 24 → `translate(30 48)`.
- Snapshot image (SPEC-03): one line
  `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="84" viewBox="0 0 132 84">` +
  `<g transform="translate(0 0)">` + markup(CardFace As) + `</g>` + `<g transform="translate(72 0)">` +
  markup(CardFace Kh) + `</g></svg>` + `\n`, where markup = `renderToStaticMarkup`. 72 = 60 + 12 px gap, as on screen.

### Error handling and configuration
- Invalid cards throw `formatCard`'s `RangeError('Invalid card: <n>')` from `cardLabel`, `cardText`, `CardFace` and
  `PlayingCard`. The drill only passes dealt cards, so this is a programming error. No new config, env var or script.

## 6. Behaviour specification

Test conventions: `src/ui/cards/PlayingCard.test.tsx` stays in Vitest's node environment and renders with
`renderToStaticMarkup` from `react-dom/server` (no happy-dom). One `it` per SPEC item, loops inside, with the card
code in each assertion message.

### SPEC-01: Every card has its spoken name and a text fallback
- Verifies: DoD#1, DoD#4
- Behaviour: Given each card 0…51, When `cardLabel` and `cardText` run, Then the label is `<Rank name> of <suit>`
  and the text is `<rank label><suit symbol>`: 51 → "Ace of spades" / `A♠`, 46 → "King of hearts" / `K♥`, 34 → "Ten
  of hearts" / `10♥`, 0 → "Two of clubs" / `2♣`; the 52 labels are distinct. For 52, -1, 1.5 and NaN both throw
  `RangeError('Invalid card: <n>')`.
- Verification: unit `src/ui/cards/PlayingCard.test.tsx::every card has its spoken name and a text fallback`

### SPEC-02: PlayingCard draws each card in code with a corner rank glyph and suit symbol
- Verifies: AC#1, DoD#1, DoD#4
- Behaviour: Given each card 0…51, When `PlayingCard` is rendered to static markup, Then the markup has exactly one
  `role="img"` element, a `span` with `aria-label` = `cardLabel(card)` and `data-card` = `formatCard(card)`; it
  contains one `<svg` with `aria-hidden="true"` and `viewBox="0 0 60 84"`; one `data-part="rank"` group with
  `data-rank` = the rank label, `transform="translate(6 6)"`, `stroke` = the suit colour and a path whose `d` is
  that rank's glyph; one `data-part="suit"` group with `data-suit` = the suit name, `transform="translate(<54 - width>
  48)"`, `fill` = the suit colour and that suit's path; and a `visually-hidden` span whose text is `cardText(card)`.
  The markup contains none of `<img`, `<image`, `href=`, `url(`, `<text`. Example: card 51 has `data-rank="A"`,
  `data-suit="spades"`, `translate(26 48)`, colour `#111111`; card 46 has `data-rank="K"`, `data-suit="hearts"`,
  `translate(24 48)`, colour `#B42318`. Rendering card 52 throws `RangeError('Invalid card: 52')`.
- Verification: unit `src/ui/cards/PlayingCard.test.tsx::PlayingCard draws every card with a corner rank glyph and suit symbol and no image`

### SPEC-03: The As Kh hole cards match the approved snapshot
- Verifies: AC#2
- Behaviour: Given the hole cards As (51) and Kh (46), When the snapshot image is built as in section 5 and compared,
  Then it equals `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` exactly. In CI a missing or different file fails
  the test. The file is created once with `npx vitest run src/ui/cards -u` and approved by the user (it opens as
  an image in any browser). Mechanism per D-2 (approved by Q-2).
- Verification: acceptance `src/ui/cards/PlayingCard.test.tsx::the As Kh hole cards match the approved snapshot`

### SPEC-04: A dealt As Kh is drawn with no image request and is fully in view with all five answers at 375 x 667
- Verifies: AC#1, AC#3, DoD#1, DoD#7
- Behaviour: Given the page clock fixed at 1767225600735 ms (first deal As Kh; the test first asserts
  `dealRandomBasicCard(createRandom(clockSeed(FIXED_TIME_MS))).cards.map(formatCard)` equals `['As', 'Kh']`), When
  the learner opens Home, then Basic drill, in `chromium-375x667` and `webkit-375x667`, Then:
  `ul[aria-label="Hole cards"] [data-card]` codes are `['As', 'Kh']`; `getByRole('img', { name: 'Ace of spades',
  exact: true })` and `{ name: 'King of hearts', exact: true }` are visible; each card holds an `svg` with a
  `[data-part="rank"][data-rank="A"|"K"]` group and a `[data-part="suit"][data-suit="spades"|"hearts"]` group whose
  rendered boxes are each at least 28 CSS px tall, the rank box in the card's top-left quarter and the suit box in
  its bottom-right quarter (A-5); the hole-card list has no `img`, `image`, `picture`, `object` or `embed` element and
  every element in it has computed `background-image` `none`; no request after Home was visible is an image (A-3);
  every request went to the app's origin (`expectOnlyOrigin`); both cards and all five answer buttons (Premium,
  Strong, Playable, Speculative, Trash) are `toBeInViewport({ ratio: 1 })`.
- Verification: acceptance `e2e/hole-cards.spec.ts::a dealt As Kh is drawn in code with big corner indices, no image request, and fits in view with all five answers`

### SPEC-05: The Basic drill card does not scroll vertically at 375 x 667 in Chromium and WebKit
- Verifies: AC#3, DoD#6
- Behaviour: Given the existing "Basic drill card" and "Basic drill graded" sweep states (`drillCard: true`), now
  showing drawn cards, When the sweep runs in `chromium-375x667` and `webkit-375x667`, Then `expectDrillCardFits`
  passes (`scrollHeight <= clientHeight` at 375 × 667) and there is no horizontal scroll at 320, 375, 390, 768, 1024,
  1280 and 1440 px.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts --project=chromium-375x667 --project=webkit-375x667`

### SPEC-06: The sweep measures the drill card at 390 x 844 and 1280 x 800 too
- Verifies: AC#4, DoD#6
- Behaviour: Given `expectDrillCardFits` and a page in a 390 × 844 or 1280 × 800 project, When it runs, Then it
  measures `scrollHeight`/`clientHeight` at 375 × 667 and at the project viewport, restores the viewport, and throws
  `Drill card does not fit <w> x <h> on <label>: …` naming each size that scrolls. In the 375 × 667 projects it
  measures once and the locked probe (`e2e/layout-sweep.spec.ts:241-256`) still passes. The three drill states pass
  in all six projects.
- Verification: command `npx playwright test e2e/layout-sweep.spec.ts -g "Basic drill"`

### SPEC-07: The changed drill screens pass axe, touch targets and origin checks; locked card tests still pass
- Verifies: DoD#2, DoD#5, DoD#7, DoD#9
- Behaviour: Given the drawn cards in the three Basic drill sweep states, When the full e2e and unit suites run, Then
  the sweep reports zero axe violations, every visible control is at least 44 × 44 CSS px (the cards are not
  controls), only the app's origin is requested; and the locked `src/ui/BasicDrill.test.tsx`,
  `src/ui/BasicDrill.feedback.test.tsx`, `e2e/pages-base-path.spec.ts`, `e2e/basic-drill-seed.spec.ts` and
  `e2e/smoke.spec.ts` pass unchanged.
- Verification: command `npm test && npm run e2e`

### SPEC-08: Lint, typecheck, Prettier, coverage and README
- Verifies: DoD#3, DoD#4, DoD#8
- Behaviour: Given the change, When `npm run lint`, `npm run typecheck` and `npm test` run, Then all exit 0 with zero
  warnings and coverage stays ≥ 90% lines for `src/core/**` and ≥ 70% overall. The README's Basic drill section says
  the hole cards are TLH Trainer's code-drawn cards from `src/ui/cards/PlayingCard.tsx` (no image files), each named
  like "Ace of spades", and names `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` as the approved snapshot, how to
  update it (`npx vitest run src/ui/cards -u`, then approval) and `e2e/hole-cards.spec.ts`. The `drillCard`
  sentence says the sweep checks 375 × 667 and the project viewport. `tests/readme.test.ts` still passes.
- Verification: command `npm run lint && npm run typecheck && npm test && grep -n "hole-cards-As-Kh.svg" README.md`

## 7. Edge cases
- Ten: the only two-character rank label (`10`) and the widest glyph (27 units) — SPEC-01, SPEC-02 cover card 32–35.
- Invalid card numbers — SPEC-01, SPEC-02 (RangeError); unreachable from the drill.
- Red vs black suits — SPEC-02 checks all 52 colours.
- Pairs (two cards of the same rank, React keys are the card numbers, which differ) — unchanged list markup.
- Graded state and no-IndexedDB notice make the page taller or shorter — SPEC-05/SPEC-06 cover all three drill states.
- 320 px width: two cards at 90 px + 12 px gap = 192 px within 288 px of content — SPEC-05 horizontal check.
- Concurrency, interruption, permissions, dependency failure: N/A (static rendering, no I/O).

## 8. Security considerations
- No untrusted input: cards come from the seeded deal. No new dependency, request, storage or randomness. SVG
  paths are constants; nothing is injected as HTML (React attributes only). N/A otherwise.

## 9. Non-functional
- Fit: at 375 × 667 with 90 × 126 cards the drill card is about 593 px tall (16 padding + 44 back link + 80 h1 + 158
  cards with margins + 19 prompt + 8 gap + 252 answers + 16 padding), leaving about 74 px; SPEC-05/06 measure it.
- No horizontal scroll 320–1440 px (SPEC-05). Accessible names for every card (SPEC-01, SPEC-04).
- No added runtime weight beyond ~4 KB of path data; no image assets.

## 10. Test plan
- Test command: `npm test`
- Lint command: `npm run lint`
- Typecheck command: `npm run typecheck`
- Format command: `npm run format`
- Run command: `npm run dev`, open http://localhost:5173/limitflash/, choose Basic drill
- New tests (path → SPEC ids):
  - `src/ui/cards/PlayingCard.test.tsx` → SPEC-01, SPEC-02, SPEC-03
  - `e2e/hole-cards.spec.ts` → SPEC-04 (the story's one e2e journey; 2 new tests, 142 in 9 files)
  - Existing sweep (`e2e/layout-sweep.spec.ts`, unchanged) with the changed helper → SPEC-05, SPEC-06
- Judge's end-to-end scenario: `npm run dev`, open Basic drill on a 375 × 667 window (Safari responsive mode or
  Chrome device toolbar): two drawn cards with a big rank in the top-left corner and suit in the bottom-right, the
  five answers below, no vertical scroll; VoiceOver reads e.g. "Ace of spades, image". Then open
  `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` in a browser and compare.

## 11. Open questions
None. Q-1 and Q-2 are answered (section 12).

## 12. Clarifications log
See `doit/TASK-4.3/qa.md`.
- Q-1 (card look and on-screen size): auto-accepted recommended option (autopilot). TLH card art unchanged, two-colour (black `#111111` clubs/spades, red `#B42318` hearts/diamonds), shown at 90 × 126 CSS px. Recorded in D-1. Flagged for user review (user-visible look).
- Q-2 (what the AC#2 "approved visual snapshot" is): auto-accepted recommended option (autopilot). A Vitest file snapshot of the As Kh SVG at `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg`, checked by `npm test` in CI. Recorded in D-2. The user approves the image afterwards by opening the .svg in a browser (approval pending).
