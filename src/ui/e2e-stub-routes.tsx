import type { RouteEntry } from './routes';

// Registered only in the e2e stub build (__LIMITFLASH_E2E_STUB_ROUTES__), never in production.
export const E2E_STUB_ROUTES: readonly RouteEntry[] = [
  {
    id: 'stub-basic',
    label: 'Basic drill',
    path: '/stub-basic',
    order: 2,
    Screen: () => <h1>Basic drill stub</h1>,
  },
];
