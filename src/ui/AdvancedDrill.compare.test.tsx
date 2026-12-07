// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { createRandom } from '../core/random/random';
import { AdvancedDrill } from './AdvancedDrill';

// TASK-6.5 (REQ-021.2, REQ-005.3, REQ-046.2): "Your answer" and "Chart" lines in the Advanced feedback.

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

function makeDealt(
  spot: SpotId,
  hand: string,
  cards: DealtAdvancedCard['cards'],
): DealtAdvancedCard {
  return { spot, hand, cards, prior: priorActionFor(spot, createRandom(1)) };
}

const LJ_UNOPENED: SpotId = { seat: 'LJ', situation: 'unopened' };
const UTG1_RAISE: SpotId = { seat: 'UTG+1', situation: 'raise' };
const UTG_UNOPENED: SpotId = { seat: 'UTG', situation: 'unopened' };
const BB_LIMPERS: SpotId = { seat: 'BB', situation: 'limpers' };

const KQO = makeDealt(LJ_UNOPENED, 'KQo', [makeCard(11, 3), makeCard(10, 2)]);
const JJ = makeDealt(UTG1_RAISE, 'JJ', [makeCard(9, 3), makeCard(9, 2)]);
const AJO = makeDealt(UTG_UNOPENED, 'AJo', [makeCard(12, 3), makeCard(9, 2)]);
const SEVEN_TWO = makeDealt(BB_LIMPERS, '72o', [makeCard(5, 3), makeCard(0, 2)]);

const SEED = 3;

const group = (el: HTMLElement) => el.querySelector('[role="group"][aria-label="Your action"]');
const buttonByText = (el: HTMLElement, text: string) =>
  [...(group(el)?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
    (b) => b.textContent === text,
  );
const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const reason = (el: HTMLElement) => el.querySelector('[data-part="reason"]');
const answerLines = (el: HTMLElement) => section(el)?.querySelector('dl.feedback-lines');
const lines = (el: HTMLElement) =>
  [...(answerLines(el)?.querySelectorAll('div') ?? [])].map((d) => [
    d.querySelector('dt')?.textContent,
    d.querySelector('dd')?.textContent,
  ]);
const continueButton = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === 'Continue');

/** Mounts the drill on `card` and clicks the answer named `pick`. */
function answer(card: DealtAdvancedCard, pick: string): HTMLElement {
  const el = mount(<AdvancedDrill seed={SEED} card={card} />);
  click(buttonByText(el, pick));
  expect(section(el), `${card.hand} ${pick}`).toBeTruthy();
  return el;
}

const occurrences = (text: string, part: string) => text.split(part).length - 1;

it('KQo in LJ unopened answered Call shows Your answer Call, Chart Raise and no also OK', () => {
  expect(readCell('LJ', 'unopened', 'KQo')).toMatchObject({ action: 'raise', borderline: false });
  const el = answer(KQO, 'Call');
  expect(lines(el)).toEqual([
    ['Your answer', 'Call'],
    ['Chart', 'Raise'],
  ]);
  expect(section(el)?.textContent).not.toContain('also OK');
});

it('JJ in UTG+1 facing a raise shows Chart Raise and Call also OK whatever was answered', () => {
  expect(readCell('UTG+1', 'raise', 'JJ')).toMatchObject({
    action: 'raise',
    borderline: true,
    alternative: 'call',
  });
  const raised = answer(JJ, 'Raise');
  expect(lines(raised)).toEqual([
    ['Your answer', 'Raise'],
    ['Chart', 'Raise (Call also OK)'],
  ]);
  expect(occurrences(section(raised)?.textContent ?? '', 'Call also OK')).toBe(1);

  const folded = answer(JJ, 'Fold');
  expect(lines(folded)).toEqual([
    ['Your answer', 'Fold'],
    ['Chart', 'Raise (Call also OK)'],
  ]);
});

it('AJo in UTG unopened answered Fold shows Your answer Fold, Chart Raise and Fold also OK', () => {
  expect(readCell('UTG', 'unopened', 'AJo')).toMatchObject({
    action: 'raise',
    borderline: true,
    alternative: 'fold',
  });
  const el = answer(AJO, 'Fold');
  expect(lines(el)).toEqual([
    ['Your answer', 'Fold'],
    ['Chart', 'Raise (Fold also OK)'],
  ]);
});

it('72o in BB limpers answered Raise shows Chart Check and the word Call nowhere', () => {
  expect(readCell('BB', 'limpers', '72o')).toMatchObject({ action: 'call' });
  const el = answer(SEVEN_TWO, 'Raise');
  expect(lines(el)).toEqual([
    ['Your answer', 'Raise'],
    ['Chart', 'Check'],
  ]);
  expect(el.textContent).not.toMatch(/\bcall/i);
});

it('the answer lines are action words after the grade and before the reason and describe Continue', () => {
  const cases: readonly [DealtAdvancedCard, string][] = [
    [KQO, 'Call'],
    [JJ, 'Raise'],
    [JJ, 'Fold'],
    [AJO, 'Fold'],
    [SEVEN_TWO, 'Raise'],
  ];
  for (const [card, pick] of cases) {
    const name = `${card.hand} ${pick}`;
    const el = answer(card, pick);
    const dl = answerLines(el) as Element;
    expect(dl, name).toBeTruthy();
    expect(
      (status(el) as Element).compareDocumentPosition(dl) & Node.DOCUMENT_POSITION_FOLLOWING,
      name,
    ).toBeTruthy();
    expect(
      dl.compareDocumentPosition(reason(el) as Element) & Node.DOCUMENT_POSITION_FOLLOWING,
      name,
    ).toBeTruthy();
    const dds = [...dl.querySelectorAll('dd')];
    expect(dds, name).toHaveLength(2);
    for (const dd of dds) {
      expect(dd.textContent, name).toMatch(
        /^(Fold|Check|Call|Raise)( \((Fold|Check|Call|Raise) also OK\))?$/,
      );
    }
    for (const part of dl.querySelectorAll('dt, dd')) {
      expect(part.hasAttribute('style'), name).toBe(false);
      expect(part.hasAttribute('data-grade'), name).toBe(false);
    }
    const describedBy = continueButton(el)?.getAttribute('aria-describedby')?.split(' ');
    expect(describedBy, name).toContain(dl.id);
    expect(describedBy, name).toContain((status(el) as Element).id);
    expect(describedBy, name).toContain((reason(el) as Element).id);
  }
});
