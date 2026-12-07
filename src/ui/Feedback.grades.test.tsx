// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import type { HandClass } from '../core/chart/hand-class';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import type { Grade } from '../core/grade/grade';
import { createRandom } from '../core/random/random';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { Feedback } from './Feedback';

// TASK-6.2 (REQ-021.1, REQ-046.2): every grade has its own colour and icon, and is never colour alone.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(cleanup);

function mount(node: ReactNode): HTMLElement {
  cleanup();
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(node));
  return el;
}

function click(target: Element | null | undefined): void {
  expect(target).toBeTruthy();
  act(() => (target as HTMLElement).click());
}

const UTG: SpotId = { seat: 'UTG', situation: 'unopened' };
const AA_UTG: DealtAdvancedCard = {
  spot: UTG,
  hand: 'AA',
  cards: [makeCard(12, 3), makeCard(12, 2)],
  prior: priorActionFor(UTG),
};
const UTG1_RAISE: SpotId = { seat: 'UTG+1', situation: 'raise' };
const JJ_UTG1_RAISE: DealtAdvancedCard = {
  spot: UTG1_RAISE,
  hand: 'JJ',
  cards: [makeCard(9, 3), makeCard(9, 2)],
  prior: priorActionFor(UTG1_RAISE, createRandom(1)),
};

const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const icon = (el: HTMLElement) => status(el)?.querySelector('svg[role="img"]');
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);

interface Shown {
  readonly grade: string | null | undefined;
  readonly label: string | null | undefined;
  readonly d: string | null | undefined;
}

function shown(el: HTMLElement): Shown {
  return {
    grade: status(el)?.getAttribute('data-grade'),
    label: icon(el)?.getAttribute('aria-label'),
    d: icon(el)?.querySelector('path')?.getAttribute('d'),
  };
}

function textNodes(el: Element): string[] {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: string[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode.textContent ?? '');
  return nodes;
}

const distinct = (values: readonly unknown[]) => new Set(values).size;

it('Basic and Advanced feedback use three distinct colours and icons for Correct, Acceptable and Wrong', () => {
  const basicPicks: [HandClass, string][] = [
    ['AA', 'Premium'],
    ['JJ', 'Strong'],
    ['AA', 'Playable'],
  ];
  const basic = basicPicks.map(([hand, pick]) => {
    const el = mount(<BasicDrill hands={[hand]} />);
    click(buttonByText(el, pick));
    return shown(el);
  });
  const advancedPicks: [DealtAdvancedCard, string][] = [
    [AA_UTG, 'Raise'],
    [JJ_UTG1_RAISE, 'Call'],
    [AA_UTG, 'Fold'],
  ];
  const advanced = advancedPicks.map(([card, pick]) => {
    const el = mount(<AdvancedDrill card={card} />);
    click(buttonByText(el, pick));
    return shown(el);
  });

  for (const [name, list] of [
    ['Basic', basic],
    ['Advanced', advanced],
  ] as const) {
    expect(
      list.map((s) => s.grade),
      name,
    ).toEqual(['correct', 'acceptable', 'wrong']);
    expect(distinct(list.map((s) => s.label)), name).toBe(3);
    expect(distinct(list.map((s) => s.d)), name).toBe(3);
    for (const s of list) {
      expect(s.label, name).toBeTruthy();
      expect(s.d, name).toBeTruthy();
    }
  }
  expect(advanced).toEqual(basic);

  // Read from the project root: vitest empties CSS imports and happy-dom's import.meta.url is not a file URL.
  const css = readFileSync('src/ui/app.css', 'utf8');
  const backgrounds = ['correct', 'acceptable', 'wrong'].map((g) => {
    const rules = [
      ...css.matchAll(
        new RegExp(String.raw`\.feedback-grade\[data-grade='${g}'\]\s*\{([^}]*)\}`, 'g'),
      ),
    ];
    expect(rules, g).toHaveLength(1);
    return /background:\s*([^;]+);/.exec(rules[0]?.[1] ?? '')?.[1]?.trim();
  });
  expect(backgrounds).toEqual([
    'var(--grade-correct)',
    'var(--grade-acceptable)',
    'var(--grade-wrong)',
  ]);
  // TASK-2.15 re-pin: the badge hexes now live in the :root token block.
  const tokenBlock = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  const tokens = ['correct', 'acceptable', 'wrong'].map((g) =>
    new RegExp(String.raw`--grade-${g}:\s*([^;]+);`).exec(tokenBlock)?.[1]?.trim(),
  );
  expect(tokens).toEqual(['#2f6fe0', '#9a5b00', '#a3151c']);
  expect(distinct(backgrounds)).toBe(3);
});

it('the grade word and Major are text and each grade icon has a text alternative', () => {
  const cases: [Grade, string][] = [
    [{ grade: 'correct', major: false }, 'Correct'],
    [{ grade: 'acceptable', major: false }, 'Acceptable'],
    [{ grade: 'wrong', major: false }, 'Wrong'],
    [{ grade: 'wrong', major: true }, 'Wrong'],
  ];
  const lines = [
    { label: 'Your pick', value: 'Premium' },
    { label: "Hand's tier", value: 'Premium' },
  ];
  for (const layout of ['stacked', 'row'] as const) {
    for (const [grade, word] of cases) {
      const name = `${layout} ${word}${grade.major ? ' Major' : ''}`;
      const el = mount(
        <Feedback
          grade={grade}
          lines={layout === 'row' ? [] : lines}
          layout={layout}
          onContinue={vi.fn()}
        />,
      );
      const s = status(el);
      expect(s, name).not.toBeNull();
      const text = textNodes(s as Element).join(' ');
      expect(text, name).toContain(word);
      expect(/Major/.test(text), name).toBe(grade.major);

      const i = icon(el);
      expect(i, name).toBeTruthy();
      expect(i?.getAttribute('role'), name).toBe('img');
      expect(i?.getAttribute('aria-label')?.trim(), name).toBeTruthy();
      expect(i?.hasAttribute('aria-hidden'), name).toBe(false);
      expect(
        textNodes(i as Element)
          .join('')
          .trim(),
        name,
      ).toBe('');
      expect(i?.querySelector('title'), name).toBeNull();

      const described = (buttonByText(el, 'Continue')?.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id) => document.getElementById(id));
      expect(described.length, name).toBeGreaterThan(0);
      expect(
        described.every((d) => d !== null),
        name,
      ).toBe(true);
      expect(described, name).toContain(s);
    }
  }
});
