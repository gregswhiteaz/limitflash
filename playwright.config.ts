import { defineConfig, devices, type Project } from '@playwright/test';

// REQ-047.1: these specs run at every viewport; every other spec runs only at 375×667.
const FULL_MATRIX_SPECS = ['**/smoke.spec.ts', '**/layout-sweep.spec.ts'];

const slow = process.env.SLOW_TESTS === '1';

const BROWSERS = [
  { name: 'chromium', device: devices['Desktop Chrome'] },
  { name: 'webkit', device: devices['Desktop Safari'] },
] as const;

const VIEWPORTS = [
  { width: 375, height: 667, allSpecs: true },
  { width: 390, height: 844, allSpecs: false },
  { width: 1280, height: 800, allSpecs: false },
];

// Under SLOW_TESTS=1 the 375×667 projects run only slow specs and the others match nothing.
function testMatchFor(allSpecs: boolean): string | string[] {
  if (slow) {
    return allSpecs ? '**/*.slow.spec.ts' : [];
  }
  return allSpecs ? '**/*.spec.ts' : FULL_MATRIX_SPECS;
}

const projects: Project[] = VIEWPORTS.flatMap(({ width, height, allSpecs }) =>
  BROWSERS.map(({ name, device }) => ({
    name: `${name}-${width}x${height}`,
    use: { ...device, browserName: name, viewport: { width, height } },
    testMatch: testMatchFor(allSpecs),
  })),
);

export default defineConfig({
  testDir: './e2e',
  testIgnore: slow ? [] : '**/*.slow.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4173' },
  projects,
  // DEPLOYED_URL runs e2e/deployed.spec.ts against a deployed site, so no local server starts.
  webServer: process.env.DEPLOYED_URL
    ? undefined
    : [
        {
          command: 'npm run build && npm run preview -- --port 4173 --strictPort',
          url: 'http://localhost:4173/limitflash/',
          reuseExistingServer: false,
          timeout: 120_000,
        },
        {
          // Production build with the stub Basic drill registered (e2e/pages-base-path.spec.ts).
          command:
            'npm run build -- --outDir dist-e2e-stub && npm run preview -- --outDir dist-e2e-stub --port 4174 --strictPort',
          url: 'http://localhost:4174/limitflash/',
          env: { LIMITFLASH_E2E_STUB_ROUTES: '1' },
          reuseExistingServer: false,
          timeout: 120_000,
        },
      ],
});
