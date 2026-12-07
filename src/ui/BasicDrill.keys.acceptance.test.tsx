// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import { dealBasicCard, dealRandomBasicCard } from '../core/deal/basic-deal';
import { buildBasicDeck } from '../core/deck/deck';
import { gradeBasic, gradeText } from '../core/grade/grade';
import { LESSONS } from '../core/lesson/lessons';
import { createRandom } from '../core/random/random';
import { TIER_NAMES, TIERS } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { BasicDrill } from './BasicDrill';
import { LessonPractice } from './LessonPractice';
import { StoredProgressProvider } from './stored-progress';

// TASK-4.4: answer a Basic card with the keys 1 to 5; keys held with Ctrl, Cmd or Alt are left to the browser.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SEED = 1;
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];
const SHORTCUTS = ['1', '2', '3', '4', '5'];
const MODIFIERS = ['ctrlKey', 'metaKey', 'altKey'] as const;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = container = undefined;
}

afterEach(cleanup);

function mount(node: ReactNode): HTMLElement {
  cleanup();
  const el = document.body.appendChild(document.createElement('div'));
  const r = createRoot(el);
  [container, root] = [el, r];
  act(() => r.render(node));
  return el;
}

async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

/** A keydown on document.body, as a key pressed with nothing focused. */
function key(k: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
  act(() => void document.body.dispatchEvent(event));
  return event;
}

const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const answers = (el: HTMLElement) => [...el.querySelectorAll('[role="group"] button')];
const buttonTexts = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].map((b) => b.textContent);
const codes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((c) =>
    c.getAttribute('data-card'),
  );
const yourPick = (el: HTMLElement) =>
  section(el)?.querySelector('dl > div:first-child dd')?.textContent;
const twinDeals = (count: number) => {
  const twin = createRandom(SEED);
  return Array.from({ length: count }, () => dealRandomBasicCard(twin));
};

it('keys 1 to 5 pick and grade Premium, Strong, Playable, Speculative and Trash', async () => {
  const [first] = twinDeals(1);
  const [card] = buildBasicDeck({ size: 20, schedules: new Map(), now: Date.now(), seed: 21 });
  for (const [i, tier] of TIERS.entries()) {
    let el = mount(<BasicDrill seed={SEED} />);
    expect(codes(el)).toEqual(first?.cards.map(formatCard));
    expect(key(SHORTCUTS[i] ?? '').defaultPrevented).toBe(true);
    expect(yourPick(el)).toBe(TIER_NAMES[tier]);
    expect(status(el)).toBe(gradeText(gradeBasic(first?.hand ?? '', tier)));

    const store = createMemoryProgressStore();
    el = mount(
      <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
        <BasicDrill seeds={() => 21} />
      </StoredProgressProvider>,
    );
    await settle();
    expect(codes(el)).toEqual(card?.cards.map(formatCard));
    expect(key(SHORTCUTS[i] ?? '').defaultPrevented).toBe(true);
    await settle();
    const grade = gradeBasic(card?.hand ?? '', tier);
    expect(yourPick(el)).toBe(TIER_NAMES[tier]);
    expect(status(el)).toBe(gradeText(grade));
    // A Wrong answer queues a retry of the card, so the deck grows by one.
    expect(el.querySelector('.deck-progress')?.textContent).toBe(
      grade.grade === 'wrong' ? '1 / 21' : '1 / 20',
    );
  }
});

it('each answer button carries its shortcut 1 to 5 and keeps the tier name', () => {
  const buttons = answers(mount(<BasicDrill seed={SEED} />));
  expect(buttons.map((b) => b.getAttribute('data-shortcut'))).toEqual(SHORTCUTS);
  expect(buttons.map((b) => b.getAttribute('aria-keyshortcuts'))).toEqual(SHORTCUTS);
  expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(TIER_TEXTS);
  expect(buttons.map((b) => b.textContent)).toEqual(TIER_TEXTS);
});

it('0, 6, F, a held key or a modifier with a digit picks nothing', () => {
  const el = mount(<BasicDrill seed={SEED} />);
  const before = codes(el);
  const presses: [string, KeyboardEventInit][] = [
    ['0', {}],
    ['6', {}],
    ['f', {}],
    ['F', { shiftKey: true }],
    ['1', { repeat: true }],
    ['1', { isComposing: true }],
    ...MODIFIERS.map((m): [string, KeyboardEventInit] => ['1', { [m]: true }]),
  ];
  for (const [k, init] of presses) {
    const label = `${k} ${JSON.stringify(init)}`;
    expect(key(k, init).defaultPrevented, label).toBe(false);
    expect(buttonTexts(el), label).toEqual(TIER_TEXTS);
    expect(codes(el), label).toEqual(before);
    expect(section(el), label).toBeNull();
  }
  key('1');
  expect(yourPick(el)).toBe('Premium');
});

it('Ctrl, Cmd or Alt with Enter or Space on the feedback deals nothing and is not prevented', () => {
  const [deal1, deal2] = twinDeals(2).map((d) => d.cards.map(formatCard));
  const el = mount(<BasicDrill seed={SEED} />);
  key('3');
  for (const k of ['Enter', ' ']) {
    for (const m of MODIFIERS) {
      for (const repeat of [false, true]) {
        const label = `${JSON.stringify(k)} ${m} repeat=${String(repeat)}`;
        expect(key(k, { [m]: true, repeat }).defaultPrevented, label).toBe(false);
        expect(yourPick(el), label).toBe('Playable');
        expect(codes(el), label).toEqual(deal1);
      }
    }
  }
  expect(key('Enter').defaultPrevented).toBe(true);
  expect(section(el)).toBeNull();
  expect(codes(el)).toEqual(deal2);
});

it('Ctrl, Cmd or Alt with Space on the focused Continue deals nothing and is not prevented', () => {
  const [deal1, deal2] = twinDeals(2).map((d) => d.cards.map(formatCard));
  const el = mount(<BasicDrill seed={SEED} />);
  key('3');
  const button = el.querySelector('.feedback-continue') as HTMLButtonElement;
  expect(document.activeElement).toBe(button);
  for (const m of MODIFIERS) {
    const init = { key: ' ', bubbles: true, cancelable: true, [m]: true };
    const down = new KeyboardEvent('keydown', init);
    act(() => void button.dispatchEvent(down));
    expect(down.defaultPrevented, m).toBe(false);
    act(() => void button.dispatchEvent(new KeyboardEvent('keyup', init)));
    // The browser's native Space activation: a click with detail 0 that carries the held modifier.
    act(
      () =>
        void button.dispatchEvent(
          new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0, [m]: true }),
        ),
    );
    expect(yourPick(el), m).toBe('Playable');
    expect(codes(el), m).toEqual(deal1);
  }
  act(() => button.click());
  expect(section(el)).toBeNull();
  expect(codes(el)).toEqual(deal2);
});

it('lesson 1 practice answers with the number keys once per card', async () => {
  const store = createMemoryProgressStore();
  const cards = (['AA', 'K8s', '72o', 'QQ', 'T9s'] as const).map((hand) =>
    dealBasicCard(createRandom(1), hand),
  );
  const lesson = LESSONS[0] as (typeof LESSONS)[number];
  const el = mount(
    <LessonPractice lesson={lesson} cards={cards} store={store} onDone={() => undefined} />,
  );
  key('2');
  key('1');
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(1));
  await settle();
  expect(yourPick(el)).toBe('Strong');
  const stored = await store.readAnswers();
  expect(stored).toHaveLength(1);
  expect(stored[0]).toMatchObject({ hand: 'AA', answer: 'strong' });
});

it('every answer is a focusable native button that keyboard activation picks even while guarded', () => {
  for (const [i, tier] of TIERS.entries()) {
    const el = mount(<BasicDrill seed={SEED} />);
    key('1');
    act(() => (el.querySelector('.feedback-continue') as HTMLElement).click());
    expect(el.querySelector('[role="group"]')?.hasAttribute('data-tap-guard')).toBe(true);
    const buttons = answers(el) as HTMLButtonElement[];
    expect(buttons.map((b) => [b.tagName, b.getAttribute('tabindex'), b.disabled])).toEqual(
      TIER_TEXTS.map(() => ['BUTTON', null, false]),
    );
    // A programmatic click has detail 0, as keyboard activation does.
    act(() => buttons[i]?.click());
    expect(yourPick(el)).toBe(TIER_NAMES[tier]);
  }
});
