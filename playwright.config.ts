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
  // Service workers stay off so specs see the network; only e2e/offline.spec.ts,
  // e2e/offline-launch.slow.spec.ts and e2e/update.spec.ts allow them (TASK-2.4 D-4).
  // bypassCSP: the build's meta CSP (TASK-2.8) blocks the inline <style>/<script> that hole-cards,
  // layout-sweep and storage-restart inject, so the browser skips it; only e2e/privacy.spec.ts and the
  // CSP block of e2e/deployed.spec.ts turn it off and enforce the CSP.
  use: { baseURL: 'http://localhost:4173', serviceWorkers: 'block', bypassCSP: true },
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
        // e2e/update.spec.ts (TASK-2.10 D-2): build N kept in dist-update/<browser>-n and served from
        // dist-update/<browser>, where the journey deploys N+1. One port per 375x667 project.
        ...[
          { browser: 'chromium', port: '4175' },
          { browser: 'webkit', port: '4176' },
        ].map(({ browser, port }) => ({
          command:
            `npm run build -- --outDir dist-update/${browser}-n --emptyOutDir && ` +
            `rm -rf dist-update/${browser} && cp -R dist-update/${browser}-n dist-update/${browser} && ` +
            `npm run preview -- --outDir dist-update/${browser} --port ${port} --strictPort`,
          url: `http://localhost:${port}/limitflash/`,
          reuseExistingServer: false,
          timeout: 120_000,
        })),
      ],
});
