import { ACTIVITIES, type RouteEntry } from './routes';

/** Test-only: one stub screen per REQ-010.1 activity. Never import from production code. */
export const SEVEN_STUB_ROUTES: readonly RouteEntry[] = ACTIVITIES.map((a, i) => ({
  id: a.id,
  label: a.label,
  path: `/${a.id}`,
  order: i + 1,
  Screen: () => <h1>{a.label} stub screen</h1>,
}));
