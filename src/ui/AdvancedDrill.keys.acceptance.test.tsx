// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import type { Answer } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { gradeAdvanced, gradeText } from '../core/grade/grade';
import { ACTION_FIXTURES, ADVANCED_FIXTURES } from './advanced-fixtures';
import { AdvancedCardView, AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';

// TASK-5.12: answer an Advanced card with F, C, K or R; only the spot's legal answers respond.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SB = ADVANCED_FIXTURES.SB;
const BB_LIMPERS = ACTION_FIXTURES['BB limpers'];
const MODIFIERS = ['ctrlKey', 'metaKey', 'altKey'] as const;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = container = undefined;
}

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

function mount(node: ReactNode): HTMLElement {
  cleanup();
  const el = document.body.appendChild(document.createElement('div'));
  const r = createRoot(el);
  [container, root] = [el, r];
  act(() => r.render(node));
  return el;
}

/** A keydown on `target` (default document.body), as a key pressed with nothing focused. */
function key(k: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) {
  const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
  act(() => void target.dispatchEvent(event));
  return event;
}

const answers = (el: HTMLElement) => [
  ...el.querySelectorAll<HTMLButtonElement>('[role="group"][aria-label="Your action"] button'),
];
const attr = (el: HTMLElement, name: string) => answers(el).map((b) => b.getAttribute(name));
const texts = (el: HTMLElement) => answers(el).map((b) => b.textContent);
const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const yourAnswer = (el: HTMLElement) =>
  section(el)?.querySelector('dl > div:first-child dd')?.textContent;
const codes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((c) =>
    c.getAttribute('data-card'),
  );

it('each answer carries its key F, C, K or R and keeps its name', () => {
  const sb = mount(<AdvancedDrill card={SB} seed={1} />);
  expect(attr(sb, 'data-shortcut')).toEqual(['F', 'C', 'R']);
  expect(attr(sb, 'aria-keyshortcuts')).toEqual(['F', 'C', 'R']);
  expect(attr(sb, 'aria-label')).toEqual(['Fold', 'Call', 'Raise']);
  expect(texts(sb)).toEqual(['Fold', 'Call', 'Raise']);

  const bb = mount(<AdvancedDrill card={BB_LIMPERS} seed={1} />);
  expect(attr(bb, 'data-shortcut')).toEqual(['K', 'R']);
  expect(attr(bb, 'aria-keyshortcuts')).toEqual(['K', 'R']);
  expect(attr(bb, 'aria-label')).toEqual(['Check', 'Raise']);
  expect(texts(bb)).toEqual(['Check', 'Raise']);
});

it('F, C and R pick and grade Fold, Call and Raise on an SB unopened card', () => {
  const presses: [string, KeyboardEventInit, Answer, string][] = [
    ['f', {}, 'fold', 'Fold'],
    ['c', {}, 'call', 'Call'],
    ['r', {}, 'raise', 'Raise'],
    ['R', { shiftKey: true }, 'raise', 'Raise'],
  ];
  for (const [k, init, answer, name] of presses) {
    const spy = vi.fn<(answered: AdvancedAnswered) => void>();
    const el = mount(<AdvancedDrill card={SB} seed={1} onAnswered={spy} />);
    expect(key(k, init).defaultPrevented, k).toBe(true);
    expect(yourAnswer(el), k).toBe(name);
    expect(status(el), k).toBe(gradeText(gradeAdvanced(SB.spot, SB.hand, answer)));
    const button = answers(el).find((b) => b.textContent === name);
    expect(button?.getAttribute('aria-pressed'), k).toBe('true');
    expect(spy, k).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0].record.answer, k).toBe(answer);
  }
});

it('on a BB limpers card K picks Check and F or C pick nothing', () => {
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  const el = mount(<AdvancedDrill card={BB_LIMPERS} seed={1} onAnswered={spy} />);
  const before = codes(el);
  expect(before).toEqual(BB_LIMPERS.cards.map(formatCard));
  for (const k of ['f', 'c']) {
    expect(key(k).defaultPrevented, k).toBe(false);
    expect(section(el), k).toBeNull();
    expect(texts(el), k).toEqual(['Check', 'Raise']);
    expect(attr(el, 'aria-pressed'), k).toEqual([null, null]);
    expect(codes(el), k).toEqual(before);
    expect(spy, k).not.toHaveBeenCalled();
  }
  expect(key('k').defaultPrevented).toBe(true);
  expect(yourAnswer(el)).toBe('Check');
  expect(status(el)).toBe(gradeText(gradeAdvanced(BB_LIMPERS.spot, BB_LIMPERS.hand, 'check')));
  expect(spy).toHaveBeenCalledTimes(1);

  const sb = mount(<AdvancedDrill card={SB} seed={1} />);
  expect(key('k').defaultPrevented).toBe(false);
  expect(section(sb)).toBeNull();
  expect(attr(sb, 'aria-pressed')).toEqual([null, null, null]);
});

it('modifiers, held keys, a focused form field or the feedback leave the card alone', () => {
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  const el = mount(<AdvancedDrill card={SB} seed={1} onAnswered={spy} />);
  const input = document.body.appendChild(document.createElement('input'));
  const presses: [KeyboardEventInit, EventTarget][] = [
    [{ repeat: true }, document.body],
    [{ isComposing: true }, document.body],
    ...MODIFIERS.map((m): [KeyboardEventInit, EventTarget] => [{ [m]: true }, document.body]),
    [{}, input],
  ];
  for (const [init, target] of presses) {
    const label = `${JSON.stringify(init)} on ${(target as Element).tagName}`;
    expect(key('r', init, target).defaultPrevented, label).toBe(false);
    expect(section(el), label).toBeNull();
    expect(attr(el, 'aria-pressed'), label).toEqual([null, null, null]);
  }
  expect(spy).not.toHaveBeenCalled();

  key('f');
  for (const k of ['c', 'r', 'k']) {
    expect(key(k).defaultPrevented, k).toBe(false);
    expect(yourAnswer(el), k).toBe('Fold');
    expect(attr(el, 'aria-pressed'), k).toEqual(['true', 'false', 'false']);
  }
  expect(spy).toHaveBeenCalledTimes(1);
});

it('every answer is a focusable native button that keyboard activation picks even while guarded', () => {
  for (const [i, answer] of (['fold', 'call', 'raise'] as const).entries()) {
    const onAnswer = vi.fn<(a: Answer) => void>();
    const el = mount(<AdvancedCardView card={SB} onAnswer={onAnswer} guardAnswers />);
    expect(el.querySelector('[role="group"]')?.hasAttribute('data-tap-guard')).toBe(true);
    const buttons = answers(el);
    expect(buttons.map((b) => [b.tagName, b.getAttribute('tabindex'), b.disabled])).toEqual(
      buttons.map(() => ['BUTTON', null, false]),
    );
    expect(buttons).toHaveLength(3);
    // A programmatic click has detail 0, as keyboard activation does.
    act(() => buttons[i]?.click());
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(onAnswer).toHaveBeenCalledWith(answer);
  }
});
