// @vitest-environment happy-dom
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { DeckChart } from './DeckChart';
import { Home } from './Home';
import { ROUTES } from './routes';

// TASK-2.15 (REQ-050.1, REQ-049.1): TLH Trainer's dark palette and system font, every colour a token in app.css.

// Read from the project root: vitest empties CSS imports and happy-dom's import.meta.url is not a file URL.
const RAW_CSS = readFileSync('src/ui/app.css', 'utf8');
const CSS = stripComments(RAW_CSS);

function stripComments(css: string): string {
  return css.replace(/\s*\/\*[\s\S]*?\*\//g, '');
}

interface Rule {
  readonly selectors: string;
  readonly body: string;
}

/** Top-level rules in file order; `@media` blocks are left out. */
function rulesOf(css: string): Rule[] {
  const topLevel = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '');
  return [...topLevel.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selectors = '', body = '']) => ({
    selectors: selectors.trim(),
    body,
  }));
}

const RULES = rulesOf(CSS);

function selectorList(rule: Rule): string[] {
  return rule.selectors.split(',').map((s) => s.trim());
}

/** The body of the single rule whose selector list contains `selector`. */
function bodyOf(selector: string): string {
  const matches = RULES.filter((rule) => selectorList(rule).includes(selector));
  expect(matches, selector).toHaveLength(1);
  return matches[0]?.body ?? '';
}

function declaration(body: string, property: string): string | undefined {
  return new RegExp(String.raw`(?:^|[;{\s])${property}:\s*([^;]+);`).exec(body)?.[1]?.trim();
}

function rootBlocks(css: string): string[] {
  return [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1] ?? '');
}

const ROOT = rootBlocks(CSS)[0] ?? '';

function token(name: string): string {
  const value = declaration(ROOT, `--${name}`);
  expect(value, name).toBeDefined();
  return value ?? '';
}

/** Violations of the all-tokens invariant (section 5) in a stylesheet. */
function tokenViolations(css: string): string[] {
  const clean = stripComments(css);
  const roots = rootBlocks(clean);
  const findings: string[] = [];
  if (roots.length !== 1) findings.push(`${String(roots.length)} :root blocks`);
  for (const rule of rulesOf(clean).concat(
    [...clean.matchAll(/@media[^{]*\{([\s\S]*?\})\s*\}/g)].flatMap((m) => rulesOf(m[1] ?? '')),
  )) {
    if (selectorList(rule).includes(':root')) continue;
    const literal = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(|\bCanvas(?:Text)?\b/i.exec(rule.body);
    if (literal) findings.push(`${literal[0]} in ${rule.selectors}`);
  }
  for (const [, name = '', value = ''] of (roots[0] ?? '').matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    if (!/^#[0-9a-f]{6}$/.test(value.trim())) findings.push(`${name}: ${value.trim()}`);
  }
  return findings;
}

/** WCAG 2.x contrast ratio of two `#rrggbb` colours (A-7). */
function contrast(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

it("the token file holds TLH Trainer's palette and every colour in app.css", () => {
  expect(rootBlocks(CSS)).toHaveLength(1);
  expect(declaration(ROOT, 'color-scheme')).toBe('dark');
  const tlh = {
    bg: '#0e0f12',
    text: '#f2f3f5',
    'text-muted': '#a7aeb8',
    surface: '#1a1d22',
    border: '#343a43',
    felt: '#2F6B4F',
    rail: '#24543E',
  };
  for (const [name, hex] of Object.entries(tlh)) {
    expect(token(name), name).toBe(hex.toLowerCase());
  }

  expect(tokenViolations(RAW_CSS)).toEqual([]);
  expect(readFileSync('src/ui/DeckChart.tsx', 'utf8')).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  const cssFiles = (readdirSync('src', { recursive: true }) as string[]).filter((f) =>
    f.endsWith('.css'),
  );
  expect(cssFiles).toEqual([join('ui', 'app.css')]);

  // The invariant check can fail.
  expect(tokenViolations(`${RAW_CSS}\n.x{color:#fff}`)).toEqual(['#fff in .x']);
  expect(tokenViolations(`${RAW_CSS}\n.x{background:Canvas}`)).toEqual(['Canvas in .x']);
  expect(tokenViolations(`${RAW_CSS}\n:root{--y:#000000;}`)).toEqual(['2 :root blocks']);
  expect(tokenViolations(RAW_CSS.replace('--bg: #0e0f12', '--bg: #0E0F12'))).toEqual([
    '--bg: #0E0F12',
  ]);
});

it('Home matches the approved snapshot', async () => {
  const markup = renderToStaticMarkup(<Home routes={ROUTES} />);
  const wrapped = `<div id="root"><main id="app-root">${markup}</main></div>`;
  document.body.innerHTML = wrapped;
  // First-run Home: Start here, no Resume deck.
  expect(document.querySelector('.start-here')).not.toBeNull();
  expect(document.querySelector('.resume-deck')).toBeNull();

  const applies = (selector: string): boolean => {
    try {
      return document.querySelector(selector.replace(/::(before|after)/g, '')) !== null;
    } catch {
      return false;
    }
  };
  const kept = RULES.filter((rule) => {
    const list = selectorList(rule);
    return list.includes(':root') || list.some(applies);
  });
  const keptSelectors = kept.map((rule) => rule.selectors);
  expect(keptSelectors).toContain(':root');
  expect(keptSelectors).toContain('body');
  expect(keptSelectors).toContain('.home-entries a');

  const page =
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>LimitFlash</title>\n' +
    `<style>\n${kept.map((rule) => `${rule.selectors}{${rule.body}}`).join('\n')}\n</style>\n` +
    `</head>\n<body>${wrapped}</body>\n</html>\n`;
  expect(page).not.toMatch(/<link|<script|url\(/);
  await expect(page).toMatchFileSnapshot('./__snapshots__/home.html');
});

it('grade badges take token colours and keep AA contrast with white text', () => {
  expect(declaration(bodyOf('.feedback-grade'), 'color')).toBe('var(--ink-light)');
  expect(token('ink-light')).toBe('#ffffff');
  const expected = { correct: '#2f6fe0', acceptable: '#9a5b00', wrong: '#a3151c' };
  for (const [grade, hex] of Object.entries(expected)) {
    expect(declaration(bodyOf(`.feedback-grade[data-grade='${grade}']`), 'background')).toBe(
      `var(--grade-${grade})`,
    );
    expect(token(`grade-${grade}`)).toBe(hex);
    expect(contrast(token('ink-light'), hex), grade).toBeGreaterThanOrEqual(4.5);
  }
});

it('chart action letters keep 4.5:1 and the action colours stay distinct from each other and the page', () => {
  const cells = [
    { selector: ".chart-grid td[data-action='raise']", action: 'raise', ink: 'ink-light' },
    { selector: ".chart-grid td[data-action='call']", action: 'call', ink: 'ink-light' },
    { selector: ".chart-grid td[data-action='check']", action: 'call', ink: 'ink-light' },
    { selector: ".chart-grid td[data-action='fold']", action: 'fold', ink: 'ink-dark' },
  ];
  for (const { selector, action, ink } of cells) {
    const body = bodyOf(selector);
    expect(declaration(body, 'background'), selector).toBe(`var(--action-${action})`);
    expect(declaration(body, 'color'), selector).toBe(`var(--${ink})`);
    expect(contrast(token(ink), token(`action-${action}`)), selector).toBeGreaterThanOrEqual(4.5);
  }
  const actions = ['raise', 'call', 'fold'].map((a) => token(`action-${a}`));
  expect(new Set(actions).size).toBe(3);
  expect(actions).not.toContain(token('bg'));
});

it('text, muted text, links and table labels keep AA contrast on the palette', () => {
  expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 5);
  expect(contrast('#f2f3f5', '#0e0f12')).toBeCloseTo(17.26, 2);
  const pairs: [string, string][] = [
    ['text', 'bg'],
    ['text', 'surface'],
    ['text-muted', 'bg'],
    ['text-muted', 'surface'],
    ['link', 'bg'],
    ['text', 'felt'],
    ['ink-light', 'grade-correct'],
    ['ink-light', 'grade-acceptable'],
    ['ink-light', 'grade-wrong'],
    ['ink-light', 'action-raise'],
    ['ink-light', 'action-call'],
    ['ink-dark', 'action-fold'],
  ];
  for (const [fg, bg] of pairs) {
    expect(contrast(token(fg), token(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  }

  const highlight = bodyOf('.chart-grid td[data-highlight]');
  expect(declaration(highlight, 'outline')).toBe('3px solid var(--ink-dark)');
  expect(token('ink-dark')).toBe('#14171c');
  expect(declaration(bodyOf('body'), 'background')).toBe('var(--bg)');
  expect(declaration(bodyOf('body'), 'color')).toBe('var(--text)');
  expect(declaration(bodyOf('a'), 'color')).toBe('var(--link)');
});

it('the deck chart draws with palette tokens', () => {
  const accuracy = (ratio: number) => ({
    answered: 10,
    correct: ratio * 10,
    acceptable: 0,
    wrong: 10 - ratio * 10,
    ratio,
  });
  const svg = renderToStaticMarkup(
    <DeckChart
      chart={{
        slots: 2,
        points: [
          { slot: 0, deckId: 'a', accuracy: accuracy(0.5) },
          { slot: 1, deckId: 'b', accuracy: accuracy(0.8) },
        ],
      }}
    />,
  );
  const lines = [...svg.matchAll(/<line [^>]*>/g)].map(([tag]) => tag);
  expect(lines).toHaveLength(3);
  for (const line of lines) expect(line).toContain('stroke="var(--border)"');
  expect(svg).toMatch(/<polyline [^>]*stroke="var\(--chart-line\)"/);
  const circles = [...svg.matchAll(/<circle [^>]*>/g)].map(([tag]) => tag);
  expect(circles).toHaveLength(2);
  for (const circle of circles) expect(circle).toContain('fill="var(--chart-line)"');
  expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  expect(contrast(token('chart-line'), token('bg'))).toBeGreaterThanOrEqual(3);
});
