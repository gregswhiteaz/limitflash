# TASK-4.3 changes

- `src/ui/cards/card-art.ts` — new: TLH card geometry, two-colour suit colours, rank glyphs, suit symbols, `cardLabel`, `cardText`.
- `src/ui/cards/PlayingCard.tsx` — new: `CardFace` (aria-hidden SVG face) and `PlayingCard` (labelled `span` with `data-card` and a visually-hidden text fallback).
- `src/ui/cards/PlayingCard.test.tsx` — new: SPEC-01, SPEC-02, SPEC-03 unit tests.
- `src/ui/cards/__snapshots__/hole-cards-As-Kh.svg` — new: As Kh file snapshot written by `npx vitest run src/ui/cards -u` (pending user approval).
- `src/ui/BasicDrill.tsx` — hole cards render `PlayingCard`; local `HoleCard` and its tables removed.
- `src/ui/app.css` — 90 × 126 card size, `.visually-hidden` utility, `.hole-cards` without text sizing.
- `src/ui/BasicDrill.test.tsx` — Q-3 approved deviation from SPEC-07: line 125 no longer forbids every `svg`; it forbids `img`/`canvas` and requires each `svg` to sit inside a `[data-card]` card.
- `e2e/hole-cards.spec.ts` — new: SPEC-04 e2e journey (As Kh drawn, no image request, fits 375 × 667 with five answers); ends with a negative 1280 × 800 probe proving `expectDrillCardFits` names a size that scrolls only at the project viewport (review r1 item 1).
- `e2e/support/layout.ts` — `expectDrillCardFits` also measures at the project viewport (SPEC-06).
- `README.md` — card component, snapshot and e2e paragraph; `drillCard` sentence names both viewports.

No new dependencies.
