import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { homeEntries, ROUTES } from '../src/ui/routes';
import { expectOnlyOrigin } from './support/layout';

// TASK-2.8 (REQ-049): with the build's meta CSP enforced (playwright.config.ts bypasses it for other specs),
// loads from another origin are blocked and reported, and the app itself requests only its own origin.

const APP_ORIGIN = 'http://localhost:4173';
const APP_URL = `${APP_ORIGIN}/limitflash/`;
const FOREIGN = 'http://third-party.invalid';
const GIF_1X1 = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

interface Violation {
  effectiveDirective: string;
  blockedURI: string;
}

interface ProbeResult {
  fetch: { status: number } | { error: string };
  probeRan: unknown;
  naturalWidth: number;
}

/** Fulfils the foreign probe origin locally (A-2): `.invalid` never resolves, so nothing leaves the machine. */
async function routeForeignOrigin(context: BrowserContext): Promise<void> {
  await context.route(`${FOREIGN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    const headers = { 'access-control-allow-origin': '*' };
    if (path === '/probe.js') {
      return route.fulfill({
        headers,
        contentType: 'text/javascript',
        body: 'window.__probeRan = true;',
      });
    }
    if (path === '/probe.gif') {
      return route.fulfill({ headers, contentType: 'image/gif', body: GIF_1X1 });
    }
    return route.fulfill({ headers, contentType: 'application/json', body: '{"probe":true}' });
  });
}

/** Returns a live list of every `securitypolicyviolation` fired on any page of `context` from now on. */
async function collectViolations(context: BrowserContext): Promise<Violation[]> {
  const violations: Violation[] = [];
  await context.exposeFunction('__reportCspViolation', (violation: Violation) => {
    violations.push(violation);
  });
  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      const report = (window as unknown as Record<string, (v: Violation) => void>)
        .__reportCspViolation;
      report?.({ effectiveDirective: event.effectiveDirective, blockedURI: event.blockedURI });
    });
  });
  return violations;
}

/** Fetches, and loads a script and an image, from the foreign origin in one page script. */
function runProbe(page: Page): Promise<ProbeResult> {
  return page.evaluate(async (foreign) => {
    const settled = (element: HTMLElement) =>
      new Promise<void>((resolve) => {
        element.addEventListener('load', () => resolve());
        element.addEventListener('error', () => resolve());
      });
    const fetched = fetch(`${foreign}/probe.json`).then(
      (response) => ({ status: response.status }),
      (error: unknown) => ({
        error: error instanceof TypeError ? 'TypeError' : String(error),
      }),
    );
    const script = document.createElement('script');
    script.src = `${foreign}/probe.js`;
    const image = document.createElement('img');
    image.alt = '';
    image.src = `${foreign}/probe.gif`;
    const loaded = Promise.all([settled(script), settled(image)]);
    document.body.append(script, image);
    const [fetchResult] = await Promise.all([fetched, loaded]);
    return {
      fetch: fetchResult,
      probeRan: (window as unknown as Record<string, unknown>).__probeRan,
      naturalWidth: image.naturalWidth,
    };
  }, FOREIGN);
}

async function openHome(page: Page): Promise<void> {
  await page.goto(APP_URL);
  await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
}

test.describe('with the Content-Security-Policy enforced', () => {
  test.use({ bypassCSP: false });

  test("a page script's fetch, script and image from another origin are blocked with a CSP violation each", async ({
    browser,
    context,
    page,
  }) => {
    await routeForeignOrigin(context);
    const violations = await collectViolations(context);
    await openHome(page);

    const blocked = await runProbe(page);
    expect(blocked).toEqual({
      fetch: { error: 'TypeError' },
      probeRan: undefined,
      naturalWidth: 0,
    });
    await expect
      .poll(() => violations.map((v) => v.effectiveDirective).sort())
      .toEqual(['connect-src', 'img-src', 'script-src-elem']);
    for (const violation of violations) {
      expect(violation.blockedURI, violation.effectiveDirective).toMatch(
        /^http:\/\/third-party\.invalid\//,
      );
    }

    // Negative control: without the CSP the same probe succeeds, so the checks above can fail.
    const open = await browser.newContext({ bypassCSP: true });
    try {
      await routeForeignOrigin(open);
      const unblockedViolations = await collectViolations(open);
      const openPage = await open.newPage();
      await openHome(openPage);
      expect(await runProbe(openPage)).toEqual({
        fetch: { status: 200 },
        probeRan: true,
        naturalWidth: 1,
      });
      expect(unblockedViolations).toEqual([]);
    } finally {
      await open.close();
    }
  });

  test.describe('with the service worker running', () => {
    test.use({ serviceWorkers: 'allow' });

    test("Home and every route-table screen request only the app's own origin with no CSP violation", async ({
      context,
      page,
    }) => {
      const urls: string[] = [];
      context.on('request', (request) => urls.push(request.url()));
      const violations = await collectViolations(context);
      const activities = page.getByRole('navigation', { name: 'Activities' });

      await openHome(page);
      for (const entry of homeEntries(ROUTES)) {
        await activities.getByRole('link', { name: entry.label, exact: true }).click();
        const discard = page.getByRole('button', { name: 'Yes, discard it' });
        const heading = page.getByRole('heading', { level: 1, name: entry.label, exact: true });
        await expect(heading.or(discard)).toBeVisible();
        if (await discard.isVisible()) await discard.click();
        await expect(heading, entry.label).toBeVisible();
        if (entry.id === 'basic') {
          // A-6: answer one card so a storage write happens under the recorder.
          await page.getByRole('button', { name: 'Premium', exact: true }).click();
          await page.getByRole('button', { name: 'Continue' }).click();
        }
        await page.getByRole('link', { name: 'Back to Home' }).click();
        await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible();
      }

      expect(urls.length).toBeGreaterThan(0);
      expectOnlyOrigin(
        urls.map((url) => new URL(url).origin),
        APP_ORIGIN,
        'Home and every route-table screen',
      );
      expect(urls.filter((url) => !new URL(url).pathname.startsWith('/limitflash/'))).toEqual([]);
      expect(violations).toEqual([]);
    });
  });
});
