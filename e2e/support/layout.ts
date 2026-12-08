import type { Page } from '@playwright/test';
import { HOME_HREF, hrefFor, type RouteEntry } from '../../src/ui/routes';

export const SWEEP_WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440] as const;
export const MIN_TARGET_PX = 44;
export const DRILL_CARD_VIEWPORT = { width: 375, height: 667 } as const;

const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button',
  'input:not([type=hidden])',
  'select',
  'textarea',
  'summary',
  '[role=button]',
  '[role=link]',
  '[role=checkbox]',
  '[role=radio]',
  '[role=switch]',
  '[role=tab]',
  '[role=menuitem]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * TASK-8.2 Q-1 exemption: the Chart screen's grid cells. 14 columns inside the 640 px content column cannot reach
 * 44 px wide at any width, so body cells of a chart grid are the one named exception to the 44 x 44 rule.
 */
export const CHART_CELL_EXEMPTION = 'table.chart-grid > tbody > tr > td';

function viewportOf(page: Page): { width: number; height: number } {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error('The layout sweep needs a fixed viewport');
  }
  return viewport;
}

/** Fails when the page scrolls horizontally at any of `widths` (project height kept, viewport restored). */
export async function expectNoHorizontalScroll(
  page: Page,
  label: string,
  widths: readonly number[] = SWEEP_WIDTHS,
): Promise<void> {
  const original = viewportOf(page);
  const failures: string[] = [];
  try {
    for (const width of widths) {
      await page.setViewportSize({ width, height: original.height });
      const [scrollWidth, clientWidth] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ]);
      if (scrollWidth > clientWidth) {
        failures.push(
          `Horizontal scroll on ${label} at ${width} px: scrollWidth ${scrollWidth} > clientWidth ${clientWidth}`,
        );
      }
    }
  } finally {
    await page.setViewportSize(original);
  }
  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }
}

/**
 * Fails when a visible interactive element is under 44 x 44 CSS px (43.99 float tolerance). Chart grid body cells
 * are exempt (CHART_CELL_EXEMPTION). Returns how many visible, non-exempt elements it measured.
 */
export async function expectTouchTargets(page: Page, label: string): Promise<number> {
  const measured = await page.evaluate(
    ({ selector, exempt, min }) =>
      [...document.querySelectorAll(selector)].flatMap((el) => {
        if (el.matches(exempt)) {
          return [];
        }
        const rect = el.getBoundingClientRect();
        const visible =
          rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        if (!visible) {
          return [];
        }
        const name = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim();
        return [
          {
            small: rect.width < min || rect.height < min,
            tag: el.tagName.toLowerCase().slice(0, 40),
            name: name.slice(0, 40),
            width: Math.round(rect.width * 10) / 10,
            height: Math.round(rect.height * 10) / 10,
          },
        ];
      }),
    { selector: INTERACTIVE_SELECTOR, exempt: CHART_CELL_EXEMPTION, min: MIN_TARGET_PX - 0.01 },
  );
  const small = measured.filter((t) => t.small);
  if (small.length > 0) {
    const lines = small.map((t) => `- ${t.tag} "${t.name}" (${t.width} x ${t.height})`);
    throw new Error([`Touch targets under 44 x 44 CSS px on ${label}:`, ...lines].join('\n'));
  }
  return measured.length;
}

export interface SweepScreen {
  readonly label: string;
  readonly href: string;
}

export interface MeasuredScreen extends SweepScreen {
  readonly targets: number;
}

/** Home first, then one screen per route-table entry in table order (not `order`). */
export function routeScreens(routes: readonly Pick<RouteEntry, 'label' | 'path'>[]): SweepScreen[] {
  return [
    { label: 'Home', href: HOME_HREF },
    ...routes.map((entry) => ({ label: entry.label, href: hrefFor(entry) })),
  ];
}

/**
 * Opens each screen with `visit` and runs `check` on it as `<label> (<href>)`, continuing past failures. Throws one
 * error listing every failing screen; otherwise returns each screen with its check result, in order.
 */
export async function checkScreens<R>(
  page: Page,
  screens: readonly SweepScreen[],
  visit: (page: Page, screen: SweepScreen) => Promise<void>,
  check: (page: Page, label: string) => Promise<R>,
): Promise<(SweepScreen & { readonly result: R })[]> {
  const results: (SweepScreen & { readonly result: R })[] = [];
  const failures: string[] = [];
  for (const screen of screens) {
    const label = `${screen.label} (${screen.href})`;
    try {
      await visit(page, screen);
    } catch (error) {
      failures.push(`Could not open ${label}: ${(error as Error).message}`);
      continue;
    }
    try {
      results.push({ ...screen, result: await check(page, label) });
    } catch (error) {
      failures.push((error as Error).message);
    }
  }
  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }
  return results;
}

/** checkScreens with expectTouchTargets: each screen with its measured target count, in order. */
export async function expectTouchTargetsOnScreens(
  page: Page,
  screens: readonly SweepScreen[],
  visit: (page: Page, screen: SweepScreen) => Promise<void>,
): Promise<MeasuredScreen[]> {
  const results = await checkScreens(page, screens, visit, expectTouchTargets);
  return results.map(({ label, href, result }) => ({ label, href, targets: result }));
}

/**
 * Fails when the page scrolls vertically at 375 x 667 or at the project viewport (when it differs),
 * naming each size that scrolls (viewport restored).
 */
export async function expectDrillCardFits(page: Page, label: string): Promise<void> {
  const original = viewportOf(page);
  const sizes =
    original.width === DRILL_CARD_VIEWPORT.width && original.height === DRILL_CARD_VIEWPORT.height
      ? [DRILL_CARD_VIEWPORT]
      : [DRILL_CARD_VIEWPORT, original];
  const failures: string[] = [];
  try {
    for (const size of sizes) {
      await page.setViewportSize(size);
      const [scrollHeight = 0, clientHeight = 0] = await page.evaluate(() => [
        document.documentElement.scrollHeight,
        document.documentElement.clientHeight,
      ]);
      if (scrollHeight > clientHeight) {
        failures.push(
          `Drill card does not fit ${size.width} x ${size.height} on ${label}: scrollHeight ${scrollHeight} > clientHeight ${clientHeight}`,
        );
      }
    }
  } finally {
    await page.setViewportSize(original);
  }
  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }
}

/** Returns a live array of the origin of every request the page makes from now on. */
export function recordRequestOrigins(page: Page): string[] {
  const origins: string[] = [];
  page.on('request', (request) => origins.push(new URL(request.url()).origin));
  return origins;
}

export function expectOnlyOrigin(origins: readonly string[], origin: string, label: string): void {
  const foreign = [...new Set(origins.filter((o) => o !== origin))];
  if (foreign.length > 0) {
    throw new Error(`Requests to another origin on ${label}: ${foreign.join(', ')}`);
  }
}

/**
 * Fails when a visible element matching `selector` is outside the viewport horizontally or clips its own
 * content, at any of `widths` (project height kept, viewport restored). Fails when nothing matches.
 */
export async function expectInView(
  page: Page,
  selector: string,
  label: string,
  widths: readonly number[] = SWEEP_WIDTHS,
): Promise<void> {
  const original = viewportOf(page);
  const failures: string[] = [];
  try {
    for (const width of widths) {
      await page.setViewportSize({ width, height: original.height });
      const { matched, cut } = await page.evaluate((sel) => {
        const viewport = document.documentElement.clientWidth;
        const round = (n: number) => Math.round(n * 10) / 10;
        const visible = [...document.querySelectorAll(sel)].filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        });
        return {
          matched: visible.length,
          cut: visible.flatMap((el) => {
            const rect = el.getBoundingClientRect();
            const clipped = el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
            if (rect.left >= -0.01 && rect.right <= viewport + 0.01 && !clipped) {
              return [];
            }
            const text = (el.textContent ?? '').trim().slice(0, 40);
            return [
              `${el.tagName.toLowerCase()} "${text}" (left ${round(rect.left)}, right ${round(rect.right)}, viewport ${viewport})`,
            ];
          }),
        };
      }, selector);
      if (matched === 0) {
        failures.push(`No visible ${selector} on ${label} at ${width} px`);
      }
      failures.push(...cut.map((line) => `Cut off on ${label} at ${width} px: ${line}`));
    }
  } finally {
    await page.setViewportSize(original);
  }
  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }
}

/** REQ-050.4: the only elements allowed to animate or transition, each for at most MAX_MOTION_MS in total. */
export const MOTION_ALLOWED = '.hole-cards > li, .feedback';
export const MAX_MOTION_MS = 200;

/** Waits until every animation on the page has finished or been cancelled. */
export async function finishAnimations(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))),
  );
}

/**
 * Fails when an element outside MOTION_ALLOWED has an animation or a transition (computed styles and
 * `document.getAnimations()`), or when an allowed one runs longer than MAX_MOTION_MS (delay + duration, per
 * iteration count). Then waits for running animations to finish and returns how many allowed elements have motion.
 */
export async function expectOnlyDrillMotion(page: Page, label: string): Promise<number> {
  const { failures, moving } = await page.evaluate(
    ({ allowed, max }) => {
      const ms = (time: string) => parseFloat(time) * (time.trim().endsWith('ms') ? 1 : 1000);
      const list = (value: string) => value.split(',');
      // A shorter delay or iteration list repeats to match the duration list (CSS Animations).
      const totals = (durations: string, delays: string, iterations?: string) => {
        const d = list(durations);
        const del = list(delays);
        const it = iterations === undefined ? ['1'] : list(iterations);
        return d.map((dur, i) => {
          const count = it[i % it.length]?.trim() ?? '1';
          const times = count === 'infinite' ? Infinity : parseFloat(count);
          return ms(del[i % del.length] ?? '0s') + ms(dur) * times;
        });
      };
      const describe = (el: Element) => {
        const tag = el.tagName.toLowerCase();
        const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] : '';
        const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30);
        return `${cls ? `${tag}.${cls}` : tag} "${text}"`;
      };
      const failures: string[] = [];
      let moving = 0;
      for (const el of document.querySelectorAll('*')) {
        const style = getComputedStyle(el);
        const animated = style.animationName.split(',').some((n) => n.trim() !== 'none');
        const animation = animated
          ? totals(style.animationDuration, style.animationDelay, style.animationIterationCount)
          : [];
        const transitioned = list(style.transitionDuration).some((d) => ms(d) > 0);
        const transition = transitioned
          ? totals(style.transitionDuration, style.transitionDelay)
          : [];
        if (!animated && !transitioned) continue;
        if (!el.matches(allowed)) {
          if (animated) failures.push(`- ${describe(el)}: animation ${style.animationName}`);
          if (transitioned) {
            failures.push(`- ${describe(el)}: transition ${style.transitionProperty}`);
          }
          continue;
        }
        moving += 1;
        const longest = Math.max(...animation, ...transition);
        if (longest > max) {
          failures.push(`- ${describe(el)}: ${longest} ms is over ${max} ms`);
        }
      }
      for (const a of document.getAnimations()) {
        const target = a.effect instanceof KeyframeEffect ? a.effect.target : null;
        if (target && !target.matches(allowed)) {
          failures.push(`- ${describe(target)}: running animation`);
        }
      }
      return { failures, moving };
    },
    { allowed: MOTION_ALLOWED, max: MAX_MOTION_MS },
  );
  if (failures.length > 0) {
    throw new Error([`Motion on ${label}:`, ...failures].join('\n'));
  }
  await finishAnimations(page);
  return moving;
}
