# Q&A — TASK-2.8 (autopilot)

## Q-1 — CSP directive list (security)
Recommended (A): `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'` — no 'unsafe-inline', no data:.
**Answer: auto-accepted (recommended)**

## Q-2 — Existing e2e tests that inject inline content under the CSP (security/test setup)
Recommended (A): `bypassCSP: true` in Playwright's global `use`; e2e/privacy.spec.ts and the deployed CSP block set it false. One build, one server, zero re-pins; the privacy journey visits every route with CSP enforced.
**Answer: auto-accepted (recommended)**

## Q-3 — Proving AC#2 on the deployed build
Recommended (A): add one `test.describe` block to e2e/deployed.spec.ts (CSP meta present; cross-origin fetch blocked with a violation; retried while the CDN updates); run pre-merge against preview with DEPLOYED_URL.
**Answer: auto-accepted (recommended)**

## Locked-test edits
e2e/deployed.spec.ts (owner TASK-2.2): one additive describe block (Q-3). No assertion changed or dropped.
