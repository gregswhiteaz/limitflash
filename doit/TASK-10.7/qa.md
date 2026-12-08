# Q&A — TASK-10.7 (autopilot)

## Q-1 — Chooser text and layout (user-visible)
Recommended: heading "Focus drill"; group titles "Seat group" and "Level"; radios "Any", "Early", "Middle", "Late", "Blinds", then "Any unlocked level", "Level 1".."Level 6"; radios side by side and wrapping; no Start button and no "coming soon" note (TASK-10.1 adds Start).
**Answer: auto-accepted (recommended)**

## Q-2..Q-10 — Re-pins of other stories' locked tests for the new Home entry
Recommended: yes for each; insert Focus drill after Advanced drill; two drop a now-duplicate test-only Focus stand-in (filter selects nothing); no assertion dropped. See spec §10.
- Q-2 e2e/smoke.spec.ts (TASK-1.1, 2.2, 2.15, 3.1, 4.1, 5.8)
- Q-3 src/ui/AdvancedDrill.test.tsx (TASK-5.8)
- Q-4 src/ui/BasicDrill.test.tsx (TASK-4.1, 6.1)
- Q-5 src/ui/Chart.acceptance.test.tsx (TASK-8.1)
- Q-6 src/ui/deck-resume.acceptance.test.tsx (TASK-7.6)
- Q-7 src/ui/Learn.test.tsx (TASK-3.1)
- Q-8 src/ui/Progress.acceptance.test.tsx (TASK-9.1)
- Q-9 src/ui/Settings.acceptance.test.tsx (TASK-10.2)
- Q-10 src/ui/__snapshots__/home.html (TASK-2.15; hand-insert, no -u)
**Answer: auto-accepted (recommended)** for each.
