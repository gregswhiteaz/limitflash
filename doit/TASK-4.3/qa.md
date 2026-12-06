# TASK-4.3 Q&A (autopilot: /doit auto 500)

## Q-1 Card look and on-screen size
Recommended: port TLH Trainer's card art unchanged (face #FAFAF7, border #A7AEB8, stroked rank glyph top-left, filled suit symbol bottom-right), two-colour only (black #111111 clubs/spades, red #B42318 hearts/diamonds), shown at 90 × 126 CSS px (1.5×).
**Answer: auto-accepted (recommended).** Flag for user review: user-visible look.

## Q-2 What the AC#2 "approved visual snapshot" is
Recommended: a Vitest file snapshot of the As Kh SVG at src/ui/cards/__snapshots__/hole-cards-As-Kh.svg. It's OS-independent, is checked by `npm test` in CI with no CI change, and the user approves it by opening the .svg in a browser.
**Answer: auto-accepted (recommended).** The user's approval of the snapshot image is pending; it's listed in the final report with the file path.
