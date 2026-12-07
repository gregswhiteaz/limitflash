import { expect, test } from '@playwright/test';
import { CONTENT_SECURITY_POLICY } from '../tools/privacy/csp-plugin';

const DEPLOYED_URL = process.env.DEPLOYED_URL;

test('deployed site shows Home with the LimitFlash heading', async ({ page }) => {
  test.skip(!DEPLOYED_URL, 'runs only against a deployed site: set DEPLOYED_URL');
  test.setTimeout(90_000);

  // Retries the load as well as the check, to ride out CDN propagation right after a deploy.
  await expect(async () => {
    await page.goto(DEPLOYED_URL ?? '');
    await expect(page.getByRole('heading', { level: 1, name: 'LimitFlash' })).toBeVisible({
      timeout: 5_000,
    });
  }).toPass({ timeout: 60_000 });
});

// TASK-2.8 (REQ-049.2): the deployed index.html enforces the same-origin CSP.
test.describe('deployed Content-Security-Policy', () => {
  test.use({ bypassCSP: false });

  test('deployed site enforces the same-origin Content-Security-Policy', async ({ page }) => {
    test.skip(!DEPLOYED_URL, 'runs only against a deployed site: set DEPLOYED_URL');
    test.setTimeout(90_000);

    await expect(async () => {
      await page.goto(DEPLOYED_URL ?? '');
      await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
        'content',
        CONTENT_SECURITY_POLICY,
        { timeout: 5_000 },
      );
    }).toPass({ timeout: 60_000 });

    const error = await page.evaluate(async () => {
      const directives: string[] = [];
      (window as unknown as { __cspDirectives: string[] }).__cspDirectives = directives;
      document.addEventListener('securitypolicyviolation', (event) => {
        directives.push(event.effectiveDirective);
      });
      return fetch('http://third-party.invalid/probe.json').then(
        () => 'resolved',
        (reason: unknown) => (reason instanceof TypeError ? 'TypeError' : String(reason)),
      );
    });
    expect(error).toBe('TypeError');
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __cspDirectives: string[] }).__cspDirectives),
      )
      .toEqual(['connect-src']);
  });
});
