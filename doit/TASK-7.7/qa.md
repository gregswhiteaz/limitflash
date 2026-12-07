# Q&A — TASK-7.7 (autopilot)

## Q-1 — The "End deck" control (user-visible text/UX)
Recommended: `<button type="button" class="end-deck">End deck</button>` on every deck card and feedback screen, after the progress line in the DOM, pinned top-right on the Back to Home row (≥44×44, no added height). Locked button-list tests re-pinned by value only ("End deck" added): e2e/continue-double-tap.spec.ts [TASK-6.11], e2e/feedback-double-tap.spec.ts [TASK-6.10], e2e/pages-base-path.spec.ts [TASK-2.2, 4.1, 6.1], src/ui/BasicDrill.test.tsx:171 5→6 [TASK-4.1, 6.1]; e2e/layout-sweep.spec.ts additive (two states + EndDeck import) [sweep owners].
**Answer: auto-accepted (recommended)**

## Q-2 — Summary heading after an early end
Recommended: keep "Deck complete"; the "6 / 20" line shows it was cut short.
**Answer: auto-accepted (recommended)**

## Q-3 — Summary count line
Recommended: answered / (base size + retries already answered); dropped pending retries don't count ("6 / 20", "9 / 21").
**Answer: auto-accepted (recommended)**
