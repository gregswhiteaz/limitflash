// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import type { Grade } from '../core/grade/grade';
import { Feedback } from './Feedback';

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

const LINES = [
  { label: 'Your answer', value: 'Raise' },
  { label: 'Chart answer', value: 'Call' },
];

function feedback(onContinue: () => void, grade: Grade = { grade: 'correct', major: false }) {
  return mount(<Feedback grade={grade} lines={LINES} onContinue={onContinue} />);
}

const section = (el: HTMLElement) => el.querySelector('section');
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const lines = (el: HTMLElement) =>
  [...el.querySelectorAll('dl > div')].map((row) => [
    row.querySelector('dt')?.textContent,
    row.querySelector('dd')?.textContent,
  ]);

function key(target: EventTarget, k: string, type = 'keydown', repeat = false): KeyboardEvent {
  const event = new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, repeat });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
}

function click(target: Element | null | undefined): void {
  expect(target).toBeTruthy();
  act(() => (target as HTMLElement).click());
}

it('Feedback shows the grade text and its lines in order and focuses Continue', () => {
  const cases: [Grade, string][] = [
    [{ grade: 'correct', major: false }, 'Correct'],
    [{ grade: 'acceptable', major: false }, 'Acceptable'],
    [{ grade: 'wrong', major: false }, 'Wrong'],
    [{ grade: 'wrong', major: true }, 'Wrong — Major'],
  ];
  for (const [grade, text] of cases) {
    const el = feedback(vi.fn(), grade);
    expect(section(el)?.getAttribute('aria-label'), text).toBe('Feedback');
    expect(status(el)?.textContent).toBe(text);
    expect(lines(el)).toEqual([
      ['Your answer', 'Raise'],
      ['Chart answer', 'Call'],
    ]);
    expect(buttons(el).map((b) => b.textContent)).toEqual(['Continue']);
    const button = buttons(el)[0];
    expect(document.activeElement).toBe(button);
    const described = (button?.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id));
    expect(described).toEqual([status(el), el.querySelector('dl')]);
  }
});

it('Feedback continues once per click, tap, Enter or Space and ignores repeats, other keys and outside targets', () => {
  const cases: [string, (el: HTMLElement) => void, number][] = [
    ['click Continue', (el) => click(buttons(el)[0]), 1],
    ['click status', (el) => click(status(el)), 1],
    ['click section', (el) => click(section(el)), 1],
    ['Enter on body', () => key(document.body, 'Enter'), 1],
    ['Space on body', () => key(document.body, ' '), 1],
    [
      'repeat Enter',
      () => expect(key(document.body, 'Enter', 'keydown', true).defaultPrevented).toBe(true),
      0,
    ],
    ['keyup Enter', () => key(document.body, 'Enter', 'keyup'), 0],
    ['Escape', () => key(document.body, 'Escape'), 0],
    [
      'Enter on an outside button and link',
      () => {
        const button = document.createElement('button');
        const link = document.createElement('a');
        link.href = '#/';
        document.body.append(button, link);
        key(button, 'Enter');
        key(link, 'Enter');
        button.remove();
        link.remove();
      },
      0,
    ],
    [
      'click outside',
      () => {
        const outside = document.createElement('p');
        document.body.append(outside);
        click(outside);
        outside.remove();
      },
      0,
    ],
  ];
  for (const [name, run, calls] of cases) {
    const onContinue = vi.fn();
    const el = feedback(onContinue);
    run(el);
    expect(onContinue, name).toHaveBeenCalledTimes(calls);
  }

  const onContinue = vi.fn();
  feedback(onContinue);
  cleanup();
  key(document.body, 'Enter');
  expect(onContinue).not.toHaveBeenCalled();
});

it('row layout with no lines renders the badge and Continue only and describes Continue by the grade', () => {
  const onContinue = vi.fn();
  const el = mount(
    <Feedback
      grade={{ grade: 'correct', major: false }}
      lines={[]}
      layout="row"
      onContinue={onContinue}
    />,
  );
  expect(section(el)?.className).toBe('feedback feedback-row');
  expect(el.querySelector('dl')).toBeNull();
  expect(buttons(el).map((b) => b.textContent)).toEqual(['Continue']);
  const button = buttons(el)[0];
  expect(document.activeElement).toBe(button);
  expect(button?.getAttribute('aria-describedby')).toBe(status(el)?.id);
  click(button);
  expect(onContinue).toHaveBeenCalledTimes(1);

  const stacked = feedback(vi.fn());
  expect(section(stacked)?.className).toBe('feedback');
  expect(stacked.querySelector('dl')).not.toBeNull();
});

it('an optional reason renders between the grade and Continue and describes Continue', () => {
  const following = (a: Node | null | undefined, b: Node | null | undefined) =>
    ((a as Node).compareDocumentPosition(b as Node) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  const onContinue = vi.fn();
  const el = mount(
    <Feedback
      grade={{ grade: 'correct', major: false }}
      lines={[]}
      layout="row"
      reason="R."
      onContinue={onContinue}
    />,
  );
  const reasons = el.querySelectorAll('p.feedback-reason[data-part="reason"]');
  expect(reasons).toHaveLength(1);
  const reason = reasons[0];
  expect(reason?.textContent).toBe('R.');
  expect(reason?.id).toBeTruthy();
  const button = buttons(el)[0];
  expect(following(status(el), reason)).toBe(true);
  expect(following(reason, button)).toBe(true);
  expect(button?.getAttribute('aria-describedby')).toBe(`${status(el)?.id} ${reason?.id}`);
  click(reason);
  expect(onContinue).toHaveBeenCalledTimes(1);

  const stacked = mount(
    <Feedback
      grade={{ grade: 'correct', major: false }}
      lines={LINES}
      reason="R."
      onContinue={vi.fn()}
    />,
  );
  const stackedReason = stacked.querySelector('[data-part="reason"]');
  expect(buttons(stacked)[0]?.getAttribute('aria-describedby')).toBe(
    `${status(stacked)?.id} ${stackedReason?.id} ${stacked.querySelector('dl')?.id}`,
  );

  const none = mount(
    <Feedback
      grade={{ grade: 'correct', major: false }}
      lines={[]}
      layout="row"
      onContinue={vi.fn()}
    />,
  );
  expect(none.querySelector('[data-part="reason"]')).toBeNull();
  expect(none.querySelector('.feedback-reason')).toBeNull();
  expect(buttons(none)[0]?.getAttribute('aria-describedby')).toBe(status(none)?.id);
  expect(section(none)?.children).toHaveLength(2);
});
