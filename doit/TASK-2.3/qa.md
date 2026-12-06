# Q&A: TASK-2.3 (autopilot)

## Q-1: App colour for the LF icons and the manifest colours
**Answer: auto-accepted (recommended).** Not a user decision.
- Icon background: felt green `#2f6b4f`.
- "LF" lettering: `#f2f3f5`.
- Manifest `background_color` and `theme_color`: `#0e0f12`.
- Preview checked by the orchestrator. The letters are legible and clearly different from TLH's icon.

## Detective notes (orchestrator)
- **D-1:** a hand-written Vite plugin with no new dependency is accepted. A-1..A-9 are accepted.
- **Manual installs (DoD#1-3, REQ-011.2/011.3):**
  - Decided at spec time that these stay unticked at Done.
  - Their proof moves to the verification-only tracker **TASK-2.16**, which depends on TASK-2.3 and TASK-2.4. Autopilot skips it; the user does it.
  - SPEC-08 should say exactly that. Do not mark SPEC-08 as something the builder or judge must prove.
- **CSP:** TASK-2.8 gets a note that it needs `manifest-src 'self'` and `img-src 'self'`.
