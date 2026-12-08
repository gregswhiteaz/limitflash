// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { chartAnswerText } from '../core/answer/answer';
import { SEATS, type SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import { handClassAt } from '../core/chart/hand-class';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
import { App } from './App';
import { Chart } from './Chart';
import { ROUTES, routeTableErrors } from './routes';

// TASK-8.1 (REQ-029.1, REQ-029.2, REQ-005.3, REQ-010.1, REQ-046.2): the Chart screen.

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

async function settle(): Promise<void> {
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

const selectByLabel = (el: HTMLElement, label: string) => {
  const found = [...el.querySelectorAll('label')]
    .find((l) => l.textContent.startsWith(label))
    ?.querySelector('select');
  expect(found, label).toBeTruthy();
  return found as HTMLSelectElement;
};

function choose(el: HTMLElement, label: string, value: string): void {
  const select = selectByLabel(el, label);
  expect(
    [...select.options].map((o) => o.value),
    `${label} offers ${value}`,
  ).toContain(value);
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function pick(el: HTMLElement, spot: SpotId): void {
  choose(el, 'Seat', spot.seat);
  choose(el, 'Situation', spot.situation);
}

const optionValues = (el: HTMLElement, label: string) =>
  [...selectByLabel(el, label).options].map((o) => o.value);
const caption = (el: HTMLElement) => el.querySelector('table caption')?.textContent;
const bodyCells = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('tbody td')];
const cellOf = (el: HTMLElement, hand: string) =>
  el.querySelector<HTMLElement>(`tbody td[data-hand="${hand}"]`);
const letterOf = (td: Element | null) => td?.querySelector('.chart-letter')?.textContent;
const handOf = (td: Element | null) => td?.querySelector('.chart-hand')?.textContent;

/** Text content without aria-hidden subtrees, spaces collapsed: what assistive tech reads. */
function spokenText(node: Node): string {
  const walk = (n: Node): string => {
    if (n instanceof Element && n.getAttribute('aria-hidden') === 'true') return '';
    if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? '';
    return [...n.childNodes].map(walk).join('');
  };
  return walk(node).replace(/\s+/g, ' ').trim();
}

const RANK_ORDER = [...'AKQJT98765432'];
const CO_LIMPERS: SpotId = { seat: 'CO', situation: 'limpers' };

it('CO limpers shows 169 cells with pairs on the diagonal, suited above and offsuit below', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);

  expect(caption(el)).toBe('CO (Late) limpers');
  expect([...el.querySelectorAll('thead th[scope="col"]')].map((t) => t.textContent)).toEqual(
    RANK_ORDER,
  );
  expect([...el.querySelectorAll('tbody th[scope="row"]')].map((t) => t.textContent)).toEqual(
    RANK_ORDER,
  );
  const rows = [...el.querySelectorAll('tbody tr')];
  expect(rows).toHaveLength(13);
  expect(bodyCells(el)).toHaveLength(169);
  rows.forEach((tr, r) => {
    const tds = [...tr.querySelectorAll('td')];
    expect(tds).toHaveLength(13);
    tds.forEach((td, c) => {
      const hand = td.getAttribute('data-hand') ?? '';
      expect(hand).toBe(handClassAt(r, c));
      expect(handOf(td)).toBe(hand);
      if (r === c) expect(hand).toBe(RANK_ORDER[r]?.repeat(2));
      else expect(hand.endsWith(r < c ? 's' : 'o'), hand).toBe(true);
    });
  });
  expect(rows[0]?.querySelectorAll('td')[0]?.getAttribute('data-hand')).toBe('AA');
  expect(rows[12]?.querySelectorAll('td')[12]?.getAttribute('data-hand')).toBe('22');
  expect(rows[0]?.querySelectorAll('td')[1]?.getAttribute('data-hand')).toBe('AKs');
  expect(rows[1]?.querySelectorAll('td')[0]?.getAttribute('data-hand')).toBe('AKo');
});

it('switching to UTG offers only unopened and re-raise and falls back to UTG unopened', () => {
  const el = mount(<Chart />);
  pick(el, { seat: 'MP', situation: 'raise-and-calls' });
  expect(caption(el)).toBe('MP (Middle) raise-and-calls');

  choose(el, 'Seat', 'UTG');

  expect(optionValues(el, 'Situation')).toEqual(['unopened', 're-raise']);
  expect(selectByLabel(el, 'Situation').value).toBe('unopened');
  expect(selectByLabel(el, 'Seat').value).toBe('UTG');
  expect(caption(el)).toBe('UTG (Early) unopened');
  expect(letterOf(cellOf(el, 'AA'))).toBe('R');
  expect(letterOf(cellOf(el, '72o'))).toBe('F');
});

it('the pickable seat and situation pairs are exactly the 47 drillable spots', () => {
  const el = mount(<Chart />);
  expect(optionValues(el, 'Seat')).toEqual(SEATS);

  const pairs: string[] = [];
  for (const seat of SEATS) {
    choose(el, 'Seat', seat);
    pairs.push(...optionValues(el, 'Situation').map((situation) => `${seat} ${situation}`));
  }
  expect(pairs).toHaveLength(47);
  expect(new Set(pairs).size).toBe(47);
  expect(new Set(pairs)).toEqual(new Set(DRILLABLE_SPOTS.map((s) => `${s.seat} ${s.situation}`)));
  for (const absent of [
    'UTG raise',
    'UTG raise-and-calls',
    'UTG re-raise-not-mine',
    'UTG+1 raise-and-calls',
    'UTG+1 re-raise-not-mine',
  ]) {
    expect(pairs).not.toContain(absent);
  }
});

it('CO limpers cells show hand and letter and each action uses its own distinct colour token', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);

  for (const [hand, letter, action] of [
    ['22', 'C', 'call'],
    ['AA', 'R', 'raise'],
    ['72o', 'F', 'fold'],
  ] as const) {
    const td = cellOf(el, hand);
    expect(handOf(td), hand).toBe(hand);
    expect(letterOf(td), hand).toBe(letter);
    expect(td?.getAttribute('data-action'), hand).toBe(action);
  }
  const letters = { raise: 'R', call: 'C', fold: 'F' } as const;
  for (const td of bodyCells(el)) {
    const hand = td.getAttribute('data-hand') ?? '';
    const { action } = readCell('CO', 'limpers', hand);
    expect(td.getAttribute('data-action'), hand).toBe(action);
    expect(letterOf(td)?.replace('*', ''), hand).toBe(letters[action]);
  }

  const css = readFileSync('src/ui/app.css', 'utf8');
  const background = (action: string) => {
    const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, selectors]) =>
      (selectors ?? '')
        .split(',')
        .map((s) => s.trim())
        .includes(`.chart-grid td[data-action='${action}']`),
    );
    expect(rules, action).toHaveLength(1);
    return /background:\s*([^;]+);/.exec(rules[0]?.[2] ?? '')?.[1]?.trim();
  };
  expect(background('raise')).toBe('var(--action-raise)');
  expect(background('call')).toBe('var(--action-call)');
  expect(background('check')).toBe('var(--action-call)');
  expect(background('fold')).toBe('var(--action-fold)');

  const root = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  const token = (name: string) =>
    new RegExp(String.raw`--action-${name}:\s*([^;]+);`).exec(root)?.[1]?.trim().toLowerCase();
  const tokens = ['raise', 'call', 'fold'].map(token);
  expect(tokens).toEqual(['#b42318', '#1d6b3a', '#dfe2e6']);
  expect(new Set(tokens).size).toBe(3);
});

it('CO limpers marks K9s and ATo as borderline and not 22', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);

  expect(cellOf(el, 'K9s')?.getAttribute('data-borderline')).toBe('true');
  expect(letterOf(cellOf(el, 'K9s'))).toBe('F*');
  expect(cellOf(el, 'ATo')?.getAttribute('data-borderline')).toBe('true');
  expect(letterOf(cellOf(el, 'ATo'))).toBe('R*');
  expect(cellOf(el, '22')?.hasAttribute('data-borderline')).toBe(false);
  expect(letterOf(cellOf(el, '22'))).toBe('C');

  const marked = bodyCells(el).filter((td) => letterOf(td)?.includes('*'));
  expect(marked.map((td) => td.getAttribute('data-hand')).sort()).toEqual(['ATo', 'K9s']);
  expect(el.querySelectorAll('tbody td[data-borderline="true"]')).toHaveLength(2);
});

it('BB limpers shows K for call and no C or F', () => {
  const el = mount(<Chart />);
  pick(el, { seat: 'BB', situation: 'limpers' });

  const td = cellOf(el, '72o');
  expect(letterOf(td)).toBe('K');
  expect(td?.getAttribute('data-action')).toBe('check');
  expect(td?.querySelector('.visually-hidden')?.textContent).toBe('Check');

  const letters = bodyCells(el).map((c) => letterOf(c)?.replace('*', ''));
  expect(letters.filter((l) => l === 'K')).toHaveLength(151);
  expect(letters.filter((l) => l === 'R')).toHaveLength(18);
  expect(letters.some((l) => l === 'C' || l === 'F')).toBe(false);
});

it('every cell of every pickable spot names its action in its letter and accessible text', () => {
  const el = mount(<Chart />);
  const firstLetter: Record<string, string> = { Raise: 'R', Call: 'C', Fold: 'F', Check: 'K' };
  let spots = 0;
  for (const seat of SEATS) {
    choose(el, 'Seat', seat);
    for (const situation of optionValues(el, 'Situation')) {
      const spot = { seat, situation } as SpotId;
      choose(el, 'Situation', situation);
      expect(caption(el)).toContain(`${seat} (`);
      const cells = bodyCells(el);
      expect(cells).toHaveLength(169);
      for (const td of cells) {
        const hand = td.getAttribute('data-hand') ?? '';
        const text = chartAnswerText(spot, readCell(seat, spot.situation, hand));
        const letter = letterOf(td) ?? '';
        expect(letter, `${seat} ${situation} ${hand}`).toMatch(/^[RCFK]\*?$/);
        expect(spokenText(td), `${seat} ${situation} ${hand}`).toBe(`${hand} ${text}`);
        expect(letter.charAt(0), `${seat} ${situation} ${hand}`).toBe(
          firstLetter[text.split(' ')[0] ?? ''],
        );
      }
      spots += 1;
    }
  }
  expect(spots).toBe(47);
}, 30_000);

it('Home lists Chart fifth in REQ-010.1 order, Chart opens the chart screen and Back to Home returns', async () => {
  expect(ROUTES.map(({ id, label, path, order }) => ({ id, label, path, order }))).toContainEqual({
    id: 'chart',
    label: 'Chart',
    path: '/chart',
    order: 5,
  });
  expect(routeTableErrors(ROUTES)).toEqual([]);

  history.replaceState(null, '', '/');
  const el = mount(<App />);
  const links = () =>
    [...el.querySelectorAll('nav[aria-label="Activities"] a')].map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ]);
  const home = [
    ['Learn', '#/learn'],
    ['Basic drill', '#/basic'],
    ['Advanced drill', '#/advanced'],
    ['Focus drill', '#/focus'],
    ['Chart', '#/chart'],
    ['Progress', '#/progress'],
    ['Settings', '#/settings'],
  ];
  expect(links()).toEqual(home);

  await click([...el.querySelectorAll('a')].find((a) => a.textContent === 'Chart'));

  expect(location.hash).toBe('#/chart');
  expect([...el.querySelectorAll('h1')].map((h) => h.textContent)).toEqual(['Chart']);
  expect(caption(el)).toBe('UTG (Early) unopened');
  expect(bodyCells(el)).toHaveLength(169);

  await click([...el.querySelectorAll('a')].find((a) => a.textContent === 'Back to Home'));

  expect(location.hash).toBe('#/');
  expect([...el.querySelectorAll('h1')].map((h) => h.textContent)).toEqual(['LimitFlash']);
  expect(links()).toEqual(home);
});
