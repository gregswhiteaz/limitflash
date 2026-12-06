# Changes — TASK-2.1

## Created
- `src/ui/routes.ts` — `RouteEntry`, empty production `ROUTES`, `HOME_HREF`, `hrefFor`, `homeEntries`, `routeForHash` (D-4, D-6, A-7)
- `src/ui/Home.tsx` — Home screen: h1 "LimitFlash" plus the "Activities" nav of entry links, omitted when empty (D-3)
- `src/ui/app.css` — layout-only CSS: box sizing, system font, centred 640 px column, ≥ 44 px entry rows and back link (A-8, D-3)
- `src/ui/routes.test.ts` — SPEC-07 unit tests
- `src/ui/App.routing.test.tsx` — SPEC-01 … SPEC-06 acceptance DOM tests (happy-dom, `createRoot` + `act`)
- `e2e/support/layout.ts` — sweep helpers: `expectNoHorizontalScroll`, `expectTouchTargets`, `expectDrillCardFits`, `recordRequestOrigins`, `expectOnlyOrigin`
- `e2e/layout-sweep.spec.ts` — shared layout sweep (`SWEEP_STATES` with Home) and 4 self-test probes (SPEC-09 … SPEC-13)

## Modified
- `src/ui/App.tsx` — hash-driven switch between Home and a routed screen via `useSyncExternalStore`, shell "Back to Home" link, optional `routes` prop (D-2, D-5)
- `src/main.tsx` — imports `./ui/app.css`
- `package.json` — `happy-dom` 21.0.4 in devDependencies (D-1)
- `package-lock.json` — root devDependency entry for happy-dom; its optional/peer flags dropped (via `npm install --save-dev --save-exact happy-dom@21.0.4`)
- `tests/tooling/support/sandbox.ts` — sandbox copies all of `src/ui/` and `e2e/support/` (plus `src/main.tsx`, `index.html`, `e2e/smoke.spec.ts`) so new screens don't break tooling runs; `src/core/` and other e2e specs still not copied (fix O-1, recorded deviation; file from TASK-1.1)
- `README.md` — "Screens and the layout sweep" section (SPEC-16)

## New dependencies
- `happy-dom` 21.0.4 (dev only) — DOM environment for the routing component tests (D-1); already in the lock as Vitest's optional peer.
- CI run 47624180428 on 38568da
- Tooling run 47624180766 on 38568da
- after O-1 fix: CI run 47624500492 on 5aec227
- after O-1 fix: Tooling run 47624500428 on 5aec227
