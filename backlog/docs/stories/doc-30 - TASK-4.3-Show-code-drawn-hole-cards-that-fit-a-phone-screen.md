---
id: doc-30
title: 'TASK-4.3: Show code-drawn hole cards that fit a phone screen'
type: other
created_date: '2026-12-06T21:00:00Z'
updated_date: '2026-12-06T21:00:00Z'
---
# TASK-4.3: Show code-drawn hole cards that fit a phone screen

Status: Done · Completed: 2026-12-06 · Epic: TASK-4 — Drill Basic: name the tier · Milestone: m-1 · Requirements: REQ-050.2, REQ-047.3 · Branch: doit/TASK-4.3

## User action pending
Open `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` in a browser and approve (or reject) how the As Kh cards look. AC#2 is ticked because the snapshot check works and fails on any change to the cards. It does not mean you have approved the look. If you dislike it, the fix is a change to the card art plus an updated snapshot (`npx vitest run src/ui/cards -u`).

## What was asked
The Basic drill showed its two hole cards as plain text ("A♠"). The story ports TLH Trainer's code-drawn card face into this app, with a big corner rank and suit symbol and no image files. It also proves the cards and all five tier answers fit in view at 375 × 667 (Chromium and WebKit), and that the shared layout sweep also measures the drill card at 390 × 844 and 1280 × 800. Spec: doit/TASK-4.3/spec.md.

## Assumptions made without asking — please review
All of these were auto-accepted under autopilot (`/doit auto 500`) using the recommended answer. They are not user decisions.

| ID | Assumption | Reversible? | Why | To reverse |
|---|---|---|---|---|
| Q-1 | TLH card art is ported unchanged: face #FAFAF7, border #A7AEB8, stroked rank top-left, filled suit bottom-right, two colours only (#111111 spades/clubs, #B42318 hearts/diamonds), shown at 90 × 126 CSS px (1.5× the 60 × 84 viewBox). **Flagged: user-visible look.** | yes | Matches REQ-050 (TLH visual style) | Edit `card-art.ts` / `app.css` and update the snapshot |
| Q-2 | The AC#2 "approved snapshot" is a Vitest SVG file snapshot, `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` | yes | OS-independent, runs in `npm test` and CI with no CI change, and can be viewed in a browser | Switch to a screenshot test |
| Q-3 | The builder BLOCKED: locked `src/ui/BasicDrill.test.tsx:125` forbade any `svg`. That one assertion is replaced by "no `img`/`canvas`" plus "every `svg` sits inside a `[data-card]` card". This is a recorded deviation from SPEC-07 ("passes unchanged"). The test was unlocked under TASK-4.1 and TASK-6.1 and noted on both. The judge found it acceptable. | yes | The SVG cards are the design; the test's intent (no seat/table graphics) is kept | Restore the old assertion and draw cards another way |
| Probe | Review r1 MAJOR: no failing probe for the project-viewport branch of `expectDrillCardFits`. The orchestrator unlocked this story's own `e2e/hole-cards.spec.ts` (strengthen-only) and appended a negative probe. At 1280 × 800, a page that overflows only at wide widths must throw "Drill card does not fit 1280 x 800…" and the viewport must be restored. The locked sweep was not edited. | yes | Guards the new branch | Remove the appended lines |
| A-1 | `data-card`, `role="img"` and `aria-label` sit on a `<span class="playing-card">`. The SVG inside is `aria-hidden`, followed by a visually-hidden text fallback such as `A♠` | yes | Locked `BasicDrill.test.tsx` reads `[data-card]` text like `Q♠` | Put attributes on the SVG and edit the locked test |
| A-2 | The e2e deals As Kh by fixing the page clock at 1767225600735 ms (seed gives `['As','Kh']`). The spec also checks the deal against `src/core` at run time | yes | Same method as TASK-4.2; no seed hook in the app | A `?seed=` URL parameter |
| A-3 | "No image request" means no image-type or image-extension request from Home to the card check, plus no `img/image/picture/object/embed` elements and `background-image: none` on the hole cards | yes | Home may fetch icons/manifest earlier | Allow-list icons from `goto` |
| A-4 | `card-art.ts` and `PlayingCard.tsx` live in `src/ui/cards/` and import `cardRank`/`cardSuit`/`formatCard` from `src/core/cards/cards.ts` | yes | They are UI, outside the `src/core` purity lint and 90% bucket, but still fully tested | Move into `src/core/cards/` |
| A-5 | The "big corner index" is checked by bounding box: rank glyph at least 28 CSS px tall in the card's top-left quarter, suit symbol at least 28 px tall in the bottom-right quarter | yes | 28 units is TLH's native glyph height; body text is 16 px | Exact pixel sizes |

## Clarifications and decisions
- Q-1, Q-2, Q-3 and the review-r1 probe decision: see the table above. All were auto-accepted; no human was asked.
- The builder BLOCKED once (Q-3). The blocker file is kept as `blocked-1-resolved.json`.

## What was built
- `src/ui/cards/card-art.ts` (new): TLH geometry, two-colour suit colours, rank glyphs, suit symbols, `cardLabel`, `cardText`. The ported art is byte-identical to TLH (confirmed by the judge and the r1 reviewer).
- `src/ui/cards/PlayingCard.tsx` (new): `CardFace` (aria-hidden SVG, 60 × 84 viewBox) and `PlayingCard` (labelled span with `data-card` and visually-hidden text).
- `src/ui/BasicDrill.tsx`: the local `HoleCard` and its tables are replaced by `PlayingCard`.
- `src/ui/app.css`: 90 × 126 card size, `.visually-hidden` utility, text sizing dropped from `.hole-cards`.
- `src/ui/cards/PlayingCard.test.tsx` and `__snapshots__/hole-cards-As-Kh.svg` (new).
- `e2e/hole-cards.spec.ts` (new): As Kh journey at 375 × 667 plus the negative probe.
- `e2e/support/layout.ts`: `expectDrillCardFits` also measures at the project viewport.
- `src/ui/BasicDrill.test.tsx`: the Q-3 edit. `README.md`: one paragraph on the card component, snapshot and e2e.
- No new dependencies.

## How it was verified
| SPEC item | Covers | Verification | Result | Evidence |
|---|---|---|---|---|
| SPEC-01 | DoD#1, #4 | unit: every card has its spoken name and text fallback | pass | PlayingCard.test.tsx |
| SPEC-02 | AC#1 | unit: every card has corner rank glyph and suit symbol, no image | pass | PlayingCard.test.tsx |
| SPEC-03 | AC#2 | acceptance: As Kh matches the snapshot | pass | hole-cards-As-Kh.svg |
| SPEC-04 | AC#1, AC#3 | e2e: As Kh drawn, no image request, fits with five answers | pass | e2e/hole-cards.spec.ts |
| SPEC-05 | AC#3 | layout sweep in the two 375 × 667 projects | pass | judge round 1 |
| SPEC-06 | AC#4 | sweep "Basic drill" states at project viewports | pass | judge round 1 |
| SPEC-07 | DoD#2, #5, #7, #9 | `npm test && npm run e2e` | pass | 201 tests in 48 files at the last gate (fix-4) |
| SPEC-08 | DoD#3, #4, #8 | lint, typecheck, test, README grep | pass | gate fix-4 |

- Gates: 4 runs (build-1, fix-2, fix-3, fix-4), all PASS. Branch CI run 47700359882 is green on fe4041d.
- Judge round 1: PASS, all 8 SPEC items, all ACs and DoD ticked, no blocking findings.

## Review
- Round 1: one MAJOR. The project-viewport branch of `expectDrillCardFits` had no failing probe. Fixed in fe4041d with the negative probe (see "Probe" above). The r2 reviewer confirmed by reading the code that a 375-only mutation would fail the probe.
- Round 2: clean. Security review: no findings.

### Non-blocking review notes (deliberately not fixed)
- NIT: `PlayingCard` validates a card through `formatCard` four times per render (`PlayingCard.tsx:33,87`; `card-art.ts:59,65`).
- NIT: SPEC-02 compares glyph paths with the module's own constants. The only fixed reference is the As/Kh file snapshot (the paths matched TLH byte for byte in r1). A 52-card snapshot could be added later.
- Probe limitation: the viewport-restore check cannot tell the `finally` restore from the loop ending on the original size. The existing sweep already relies on the restore.

## How to try it
- `npm test` (includes the snapshot check), `npm run lint && npm run typecheck`
- `npx playwright test e2e/hole-cards.spec.ts`
- `npx playwright test e2e/layout-sweep.spec.ts -g "Basic drill"`
- Open `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` in a browser.

## Run metrics
Questions: 3 auto-accepted (Q-1..Q-3) plus 1 orchestrator decision · spec assumptions A-1..A-5 · review rounds 2 · judge rounds 1 · gate runs 4 · builder blocks 1 · escalations 0 · about 572 changed lines in the last gate (34 files including doit records, 2050 insertions and 58 deletions).

## Known limitations and follow-ups
- None to track. The visual approval above is a user action, not a task.

### Not tracked (infra, below the value bar)
- The two NITs above (repeated `formatCard` validation, glyph paths checked against own constants). Neither could cause a failure.

## Lessons for the factory (proposals — not applied)
- The spec said SPEC-07 "locked tests pass unchanged", but a locked test (`BasicDrill.test.tsx:125`) forbade `svg`, which the spec's own design needed. This cost a builder BLOCK. Proposal: at spec time, grep locked tests for assertions that contradict the planned design (here `svg, img, canvas`) and list the edit as an approved deviation up front.
- Review r1 found a new branch in shared test support with no failing probe. Proposal: when the spec changes shared e2e helpers, require a negative probe for the changed branch in the spec's SPEC items.
