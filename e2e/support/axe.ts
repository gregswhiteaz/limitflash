import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { checkScreens, finishAnimations, type SweepScreen } from './layout';

/**
 * Runs axe with its default rule set and throws on any violation, whatever its impact (REQ-046.1).
 * The message lists one `- <id> (<impact>): <help> — <first target>` line per violation.
 * Returns the ids of the rules that passed, in axe's order. Running animations finish first, so contrast is never
 * sampled mid-fade (TASK-6.9 A-3).
 */
export async function expectNoAxeViolations(page: Page): Promise<string[]> {
  await finishAnimations(page);
  const { violations, passes } = await new AxeBuilder({ page }).analyze();
  if (violations.length === 0) {
    return passes.map((rule) => rule.id);
  }
  const lines = violations.map(
    (v) => `- ${v.id} (${v.impact}): ${v.help} — ${String(v.nodes[0]?.target[0] ?? '')}`,
  );
  throw new Error([`axe: ${violations.length} violation(s)`, ...lines].join('\n'));
}

export interface ScannedScreen extends SweepScreen {
  readonly passedRules: readonly string[];
}

/**
 * Opens each screen with `visit` and runs axe on it, continuing past failures (REQ-046.1). Throws one error with an
 * `axe on <label> (<href>):` block per failing screen; otherwise returns each screen with its passed rule ids.
 */
export async function expectNoAxeViolationsOnScreens(
  page: Page,
  screens: readonly SweepScreen[],
  visit: (page: Page, screen: SweepScreen) => Promise<void>,
): Promise<ScannedScreen[]> {
  const results = await checkScreens(page, screens, visit, async (p, label) => {
    try {
      return await expectNoAxeViolations(p);
    } catch (error) {
      throw new Error(`axe on ${label}:\n${(error as Error).message}`, { cause: error });
    }
  });
  return results.map(({ label, href, result }) => ({ label, href, passedRules: result }));
}
