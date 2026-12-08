// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { chartAnswer } from '../core/answer/answer';
import { readCell } from '../core/chart/full-ring';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
import { dealBasicCard } from '../core/deal/basic-deal';
import { LEVELS, levelOf, unlockedLevels, type Level } from '../core/level/level';
import { createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createMemoryProgressStore } from '../storage/memory-store';
import { FocusDrill } from './FocusDrill';
import { StoredProgressProvider } from './stored-progress';

// TASK-10.6 AC#1–AC#6: locked and "No spots" Level choices are disabled and described.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LOCKED_NOTE = 'Locked levels unlock in order at 90% accuracy.';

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

const radioByLabel = (el: Element, text: string) =>
  [...el.querySelectorAll('label')]
    .find((l) => l.textContent === text)
    ?.querySelector<HTMLInputElement>('input[type="radio"]');
const levelRadios = (el: Element) => [
  ...el.querySelectorAll<HTMLInputElement>('input[type="radio"][name="focus-level"]'),
];
const groupRadios = (el: Element) => [
  ...el.querySelectorAll<HTMLInputElement>('input[type="radio"][name="focus-group"]'),
];
const disabledLevels = (el: Element) =>
  levelRadios(el)
    .filter((r) => r.disabled)
    .map((r) => r.value);
const checkedValues = (el: Element, name: string) =>
  [...el.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`)]
    .filter((r) => r.checked)
    .map((r) => r.value);
const start = (el: Element) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === 'Start');
const answerButtons = (el: Element) => [
  ...el.querySelectorAll('[role="group"][aria-label="Your action"] button'),
];
/** The text of the visible element the radio's aria-describedby points to, or undefined. */
function description(el: Element, radio: HTMLInputElement | null | undefined): string | undefined {
  const id = radio?.getAttribute('aria-describedby');
  if (id == null) return undefined;
  const note = el.querySelector<HTMLElement>(`#${id}`);
  expect(note, `#${id}`).toBeTruthy();
  expect(note?.hidden, `#${id} hidden`).toBe(false);
  return note?.textContent ?? undefined;
}

/** 50 Correct Advanced answers in each of levels 1..n−1, so levels 1..n are unlocked. */
function unlocking(n: Level): AnswerRecord[] {
  return LEVELS.filter((l) => l < n).flatMap((level) => {
    const spot = DRILLABLE_SPOTS.find((s) => levelOf(s.situation) === level);
    if (spot === undefined) throw new Error(`no level ${String(level)} spot`);
    const answer = chartAnswer(spot, readCell(spot.seat, spot.situation, 'AA')).answer;
    return Array.from({ length: 50 }, (_, i) =>
      buildAnswerRecord({
        mode: 'advanced',
        hand: 'AA',
        cards: dealBasicCard(createRandom(i), 'AA').cards,
        spot,
        answer,
        answerMs: 1000,
        answeredAt: 1000 * level + i,
        deckId: 'deck-0-0',
        lessonId: null,
      }),
    );
  });
}

function openChooser(n: Level): HTMLElement {
  const answers = unlocking(n);
  expect(unlockedLevels(answers)).toEqual(LEVELS.filter((l) => l <= n));
  return mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={answers}
      schedules={new Map()}
    >
      <FocusDrill />
    </StoredProgressProvider>,
  );
}

const NO_SPOTS: Readonly<Record<string, readonly string[]>> = {
  Any: [],
  Early: ['4', '6'],
  Middle: ['6'],
  Late: ['6'],
  Blinds: ['3', '4'],
};

it('with levels 1 and 2 unlocked levels 3 to 6 are disabled and cannot be chosen', async () => {
  const el = openChooser(2);
  for (const label of ['Any unlocked level', 'Level 1', 'Level 2']) {
    expect(radioByLabel(el, label)?.disabled, label).toBe(false);
  }
  expect(disabledLevels(el)).toEqual(['3', '4', '5', '6']);

  await click(radioByLabel(el, 'Level 3'));
  expect(checkedValues(el, 'focus-level')).toEqual(['any']);

  for (const level of [3, 4, 5, 6]) {
    expect(
      description(el, radioByLabel(el, `Level ${String(level)}`)),
      `Level ${String(level)}`,
    ).toBe(LOCKED_NOTE);
  }
  expect(el.textContent).not.toContain('No spots');
});

it('with all levels unlocked exactly the six empty group and level pairs show No spots', async () => {
  const el = openChooser(6);
  for (const [group, empty] of Object.entries(NO_SPOTS)) {
    await click(radioByLabel(el, group));
    expect(checkedValues(el, 'focus-group'), group).toEqual([group.toLowerCase()]);
    expect(disabledLevels(el), group).toEqual(empty);
    expect(
      groupRadios(el).filter((r) => r.disabled),
      group,
    ).toEqual([]);
    for (const radio of levelRadios(el)) {
      const at = `${group} ${radio.value}`;
      if (radio.disabled) {
        expect(description(el, radio), at).toBe('No spots');
        continue;
      }
      expect(description(el, radio), at).toBeUndefined();
      await click(radio);
      expect(checkedValues(el, 'focus-level'), at).toEqual([radio.value]);
      expect(start(el)?.disabled, at).toBe(false);
    }
    await click(radioByLabel(el, 'Any unlocked level'));
  }
  expect(el.textContent).not.toContain(LOCKED_NOTE);
});

it('with all levels unlocked the Any group offers every level and no No spots note', async () => {
  const el = openChooser(6);
  expect(checkedValues(el, 'focus-group')).toEqual(['any']);
  const radios = levelRadios(el);
  expect(radios).toHaveLength(7);
  for (const radio of radios) {
    expect(radio.disabled, radio.value).toBe(false);
    await click(radio);
    expect(checkedValues(el, 'focus-level'), radio.value).toEqual([radio.value]);
    expect(start(el)?.disabled, radio.value).toBe(false);
  }
  expect(el.textContent).not.toContain('No spots');
});

it('changing Blinds level 6 to Early shows No spots and no drill can start', async () => {
  const el = openChooser(6);
  await click(radioByLabel(el, 'Blinds'));
  await click(radioByLabel(el, 'Level 6'));
  expect(start(el)?.disabled).toBe(false);

  await click(radioByLabel(el, 'Early'));
  const six = radioByLabel(el, 'Level 6');
  expect(six?.disabled).toBe(true);
  expect(description(el, six)).toBe('No spots');
  // Q-2: the chosen level stays checked, shown disabled.
  expect(checkedValues(el, 'focus-level')).toEqual(['6']);
  expect(start(el)?.disabled).toBe(true);
  await click(start(el));
  expect(el.querySelectorAll('fieldset')).toHaveLength(2);
  expect(answerButtons(el)).toEqual([]);

  await click(radioByLabel(el, 'Blinds'));
  expect(six?.disabled).toBe(false);
  expect(start(el)?.disabled).toBe(false);
});

it('with levels 1 to 5 unlocked Early level 6 shows No spots', async () => {
  const el = openChooser(5);
  await click(radioByLabel(el, 'Early'));
  expect(disabledLevels(el)).toEqual(['4', '6']);
  expect(description(el, radioByLabel(el, 'Level 6'))).toBe('No spots');
  expect(description(el, radioByLabel(el, 'Level 4'))).toBe('No spots');
  for (const level of [1, 2, 3, 5]) {
    expect(radioByLabel(el, `Level ${String(level)}`)?.disabled, `Level ${String(level)}`).toBe(
      false,
    );
  }
  expect(el.textContent).not.toContain(LOCKED_NOTE);
});

it('with only level 1 unlocked every group with Any unlocked level can start', async () => {
  const el = openChooser(1);
  for (const group of Object.keys(NO_SPOTS)) {
    await click(radioByLabel(el, group));
    expect(checkedValues(el, 'focus-level'), group).toEqual(['any']);
    expect(radioByLabel(el, 'Any unlocked level')?.disabled, group).toBe(false);
    expect(start(el)?.disabled, group).toBe(false);
  }
  expect(checkedValues(el, 'focus-group')).toEqual(['blinds']);
  await click(start(el));
  expect(el.querySelectorAll('fieldset')).toHaveLength(0);
  expect(answerButtons(el).length).toBeGreaterThan(0);
});
