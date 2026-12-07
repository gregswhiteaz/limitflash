# Q&A — TASK-10.2 (autopilot)

## Q-1 — Persisted format (stored data)
Recommended: reuse the existing `settings` store/key `{ deckSize, timer }` (TASK-2.7 D-7); no DB bump, no migration; validate with `parseSettings`, missing/invalid → defaults (20, Off); a pick writes the whole object keeping the session timer.
**Answer: auto-accepted (recommended)**

## Q-2 — Settings UI (user-visible)
Recommended: h1 "Settings"; fieldset legend "Deck size" with four stacked native radios "10 cards", "20 cards", "30 cards", "50 cards" (44×44 targets); note "Changes apply from your next deck."; no Save button, no confirmation.
**Answer: auto-accepted (recommended)**

## Locked-test edits (auto-accepted, recommended)
Adding Settings as Home entry 7 re-pins home-list tests (append the Settings entry; drop the `settings` stub from stub filters in AdvancedDrill.test.tsx and Progress.acceptance.test.tsx so it is not listed twice; no assertion dropped):
e2e/smoke.spec.ts (TASK-1.1, 2.2, 3.1, 4.1, 5.8), AdvancedDrill.test.tsx (5.8), BasicDrill.test.tsx (4.1, 6.1), Chart.acceptance.test.tsx (8.1), deck-resume.acceptance.test.tsx (7.6), Learn.test.tsx (3.1), Progress.acceptance.test.tsx (9.1). Sweep: two additive states.
