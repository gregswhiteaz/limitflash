# Q&A — TASK-2.1 (autopilot)

## Q-1: Add happy-dom 21.0.4 (exact pin) as a dev dependency for DOM component tests?
Options: yes, per-file `// @vitest-environment happy-dom`, react-dom/client + act, no Testing Library (Recommended) / jsdom / happy-dom + @testing-library/react / no DOM library.
**Answer: auto-accepted (recommended)** — yes, happy-dom 21.0.4.

## Q-2: URL scheme
Options: hash URLs `#/basic`, Home at `/` or `#/`, plain <a href> links (Recommended) / History API + 404.html / in-memory.
**Answer: auto-accepted (recommended)** — hash URLs.

## Q-3: Home entries and the way back (text/UX)
Options: nav landmark "Activities" with full-width bordered link rows (>=44 px, label text), nav omitted when empty, shell-drawn "Back to Home" link on every routed screen (Recommended) / "Home", "‹ Home", "Back" / buttons / empty-state message.
**Answer: auto-accepted (recommended)**.

## Detective D-1 (assume, Lean CI): sweep self-test probes
The 4 setContent self-test probes (A-6) check the helpers, not layouts; run them only in the two 375x667 projects (skip in the other 4 via the project name), so the full 6-project matrix is spent only on real registered screen states. Recompute the e2e total accordingly.
