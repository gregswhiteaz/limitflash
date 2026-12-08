# Q&A — TASK-10.1 (autopilot)

## Q-1 — Start button label (user-visible text)
Recommended: "Start". **Answer: auto-accepted (recommended)**

## Q-2 — Drill screen heading (user-visible text)
Recommended: "Focus drill". **Answer: auto-accepted (recommended)**

## Q-3 — deckId stored on Focus answer records (persisted value)
Recommended: `focus-<startedAt>-<seed>`, one per Start; never matches a deck record so deck charts/summaries ignore it. Revisit when TASK-7.12 gives Focus real decks. **Answer: auto-accepted (recommended)**

## Q-4 — Start when the choice has no dealable spot (locked level, Early + Level 6)
Recommended: Start disabled, no text (stopgap until TASK-10.6). **Answer: auto-accepted (recommended)**

## Q-5 — Re-pin TASK-10.7 locked test FocusDrill.acceptance.test.tsx:142
Recommended: yes — `button` count 0 becomes exactly one button labelled "Start" (stricter, nothing dropped). **Answer: auto-accepted (recommended)**
