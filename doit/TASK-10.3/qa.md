# Q&A — TASK-10.3 (autopilot)

## Q-1 — Labels and layout (user-visible)
Recommended: second fieldset "Answer timer" under Deck size; vertical 44 px radios "Off", "3 s", "5 s", "10 s" (name="answer-timer", values off/3s/5s/10s); "Changes apply from your next deck." stays last. **Answer: auto-accepted (recommended)**

## Q-2 — Narrow two locked radio queries to [name="deck-size"]
src/ui/Settings.acceptance.test.tsx:90 (TASK-10.2) and e2e/layout-sweep.spec.ts:2330 (TASK-10.2's state; file locked by many owners). No assertion dropped. **Answer: auto-accepted (recommended)**
