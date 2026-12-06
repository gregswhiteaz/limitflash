import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/**
 * Runs axe with its default rule set and throws on any violation, whatever its impact (REQ-046.1).
 * The message lists one `- <id> (<impact>): <help> — <first target>` line per violation.
 */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  if (violations.length === 0) {
    return;
  }
  const lines = violations.map(
    (v) => `- ${v.id} (${v.impact}): ${v.help} — ${String(v.nodes[0]?.target[0] ?? '')}`,
  );
  throw new Error([`axe: ${violations.length} violation(s)`, ...lines].join('\n'));
}
