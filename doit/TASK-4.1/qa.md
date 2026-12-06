# Q&A — TASK-4.1 (autopilot)

All ask items decided by the orchestrator in autopilot by taking the Recommended option; the user did not answer them.

## Q-1 (D-1) Which hand classes the M1 drill deals
**Answer: auto-accepted (recommended)** — uniform over all 169 classes via `random.pick(HAND_CLASSES)`, seeded once per screen open with `clockSeed()`. TASK-4.2 keeps its own property test, e2e seed hook, 30-card sequence and reproducibility test.

## Q-2 (D-3) Card text rendering
**Answer: auto-accepted (recommended)** — visible "Q♠" / "10♦" (T shown as 10), accessible name "Queen of spades", no suit colour, `data-card="Qs"` test hook; TASK-4.3 swaps in SVG with the same accessible name.

## Q-3 (D-4) Screen text and post-pick state
**Answer: auto-accepted (recommended)** — heading "Basic drill", prompt "Which tier is this hand?", five full-width ≥44 px buttons in tier order; after a pick a `role="status"` line replaces them reading exactly `Correct` / `Acceptable` / `Wrong` / `Wrong — Major`; no Continue (TASK-6.1).

## Q-4 (D-6) Suit drawing
**Answer: auto-accepted (recommended)** — suited: one `int(4)`; offsuit and pairs: `s1 = int(4)`, `s2 = (s1 + 1 + int(3)) % 4`. Every combo equally likely, 1–2 draws, no rejection loop.

## Detective notes (orchestrator)
- `src/ui/App.test.tsx` is not a locked test (not in TASK-1.1's locked_tests); it may be edited without unlock, but keep its assertion count (re-pin exact markup, don't drop).
- `e2e/smoke.spec.ts` is locked under both TASK-1.1 and TASK-2.2; the orchestrator unlocks it under both.
- D-2 (remove the stub) accepted: the real Basic entry replaces it with a stronger journey on the production build; TASK-2.2 gets a note.
- D-5 (sandbox copies src/core; coverage probe counts src/ui + src/core) accepted as forced by the first src/ui → src/core import.
