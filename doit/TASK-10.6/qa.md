# Q&A — TASK-10.6 (autopilot)

## Q-1 — Locked vs "No spots" text and layout (user-visible)
Recommended: "No spots" note right after its level label (outside the <label>); locked levels get disabled radios plus one shared note at the end of the Level choices: "Locked levels unlock in order at 90% accuracy."; each note linked via aria-describedby. Keeps Start within the 625 px limit. **Answer: auto-accepted (recommended)**

## Q-2 — A chosen level that becomes disabled when the group changes (AC#4)
Recommended: keep it checked, shown disabled with "No spots", Start disabled; switching back re-enables it. **Answer: auto-accepted (recommended)**

## Q-3 — Re-pins of locked tests
TASK-10.7 src/ui/FocusDrill.acceptance.test.tsx:141 (no radio disabled → levels 2–6 disabled); TASK-10.1 src/ui/FocusDrill.drill.acceptance.test.tsx:105-109 (Level 2 click → disabled, ignored, Any stays checked, Start enabled; disabled-Start case moves to SPEC-04). Layout sweep: one appended entry only. No assertion dropped. **Answer: auto-accepted (recommended)**

## Q-4 — (from builder blocked.json) TASK-10.7 locked test FocusDrill.acceptance.test.tsx:152-154 clicks locked Level 2 on a fresh install
Recommended: re-pin to Late + Level 1, expecting ['late'] and ['1']; the test still checks a non-default choice resets to Any on reopen; no assertion dropped. **Answer: auto-accepted (recommended)**
