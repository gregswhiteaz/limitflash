// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { isAnswerRecord } from '../core/record/answer-record';
import { createMemoryProgressStore } from '../storage/memory-store';
import { App } from './App';
import { FocusDrill } from './FocusDrill';
import { StoredProgressProvider } from './stored-progress';

// TASK-10.1 AC#1, AC#5: Start opens the Focus drill, and each answer is stored with mode focus.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(() => {
  cleanup();
  history.replaceState(null, '', '/');
});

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

const headings = (el: Element) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const linkByText = (el: Element, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const radioByLabel = (el: Element, text: string) =>
  [...el.querySelectorAll('label')]
    .find((l) => l.textContent === text)
    ?.querySelector('input[type="radio"]');
const checkedValues = (el: Element, name: string) =>
  [...el.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`)]
    .filter((r) => r.checked)
    .map((r) => r.value);
const answerButtons = (el: Element) => [
  ...el.querySelectorAll('[role="group"][aria-label="Your action"] button'),
];

it("a Middle and Level 1 Focus drill stores each answer with mode focus and the card's spot", async () => {
  const store = createMemoryProgressStore();
  const el = mount(
    <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
      <FocusDrill />
    </StoredProgressProvider>,
  );
  await click(radioByLabel(el, 'Middle'));
  await click(radioByLabel(el, 'Level 1'));
  await click([...el.querySelectorAll('button')].find((b) => b.textContent === 'Start'));

  const seat = el.querySelector('[data-part="your-seat"]')?.textContent ?? '';
  const S = seat.split(' ')[0];
  expect(['MP', 'LJ', 'HJ']).toContain(S);
  await click(answerButtons(el)[0]);
  await settle();

  const records = await store.readAnswers();
  expect(records).toHaveLength(1);
  const [R] = records;
  expect(isAnswerRecord(R)).toBe(true);
  expect(R?.mode).toBe('focus');
  expect(R?.spot).toEqual({ seat: S, situation: 'unopened' });
  expect(R?.deckId).toMatch(/^deck-\d+-\d+$/);
  expect((await store.readDecks()).map((d) => (d as { id: string }).id)).toEqual([R?.deckId]);
  expect(R?.lessonId).toBeNull();
  expect((await store.readEntries('schedules')).size).toBe(1);
});

it('Start opens the Focus drill, is disabled for a choice with no spot, and Home then Focus drill shows the chooser again', async () => {
  history.replaceState(null, '', '/');
  const el = mount(<App />);
  await click(linkByText(el, 'Focus drill'));

  const buttons = () => [...el.querySelectorAll('button')];
  expect(buttons().map((b) => b.textContent)).toEqual(['Start']);
  const start = () => buttons().find((b) => b.textContent === 'Start');
  expect(start()?.hasAttribute('disabled')).toBe(false);

  // TASK-10.6 Q-3: locked Level 2 is disabled, so the click is ignored; the disabled-Start case is TASK-10.6 SPEC-04.
  expect(radioByLabel(el, 'Level 2')?.hasAttribute('disabled')).toBe(true);
  await click(radioByLabel(el, 'Level 2'));
  expect(checkedValues(el, 'focus-level')).toEqual(['any']);
  expect(start()?.hasAttribute('disabled')).toBe(false);
  expect(headings(el)).toEqual(['Focus drill']);
  expect(el.querySelectorAll('fieldset')).toHaveLength(2);

  await click(radioByLabel(el, 'Level 1'));
  expect(start()?.hasAttribute('disabled')).toBe(false);
  await click(start());
  expect(el.querySelectorAll('fieldset')).toHaveLength(0);
  expect(headings(el)).toEqual(['Focus drill']);
  expect(answerButtons(el).length).toBeGreaterThan(0);

  await click(linkByText(el, 'Back to Home'));
  expect(headings(el)).toEqual(['LimitFlash']);
  await click(linkByText(el, 'Focus drill'));
  expect(el.querySelectorAll('fieldset')).toHaveLength(2);
  expect(checkedValues(el, 'focus-group')).toEqual(['any']);
  expect(checkedValues(el, 'focus-level')).toEqual(['any']);
});
