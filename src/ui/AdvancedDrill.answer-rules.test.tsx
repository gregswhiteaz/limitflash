// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, legalAnswers } from '../core/answer/answer';
import { makeCard } from '../core/cards/cards';
import { FULL_RING_CHART_VERSION } from '../core/chart/full-ring';
import { priorActionFor } from '../core/deal/advanced-card';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
import { dealLevelCard } from '../core/deal/level-deal';
import { unlockedLevels } from '../core/level/level';
import { createRandom } from '../core/random/random';
import { isAnswerRecord } from '../core/record/answer-record';
import { ADVANCED_FIXTURES } from './advanced-fixtures';
import { AdvancedCardView, AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';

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

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const answerButtons = (el: Element) => [
  ...el.querySelectorAll<HTMLButtonElement>('[role="group"][aria-label="Your action"] button'),
];
const answerTexts = (el: Element) => answerButtons(el).map((b) => b.textContent);
const buttonByText = (el: Element, text: string) =>
  answerButtons(el).find((b) => b.textContent === text);
const attr = (el: Element, name: string) => answerButtons(el).map((b) => b.getAttribute(name));

it('every drillable spot shows exactly its legal answers in order', () => {
  expect(DRILLABLE_SPOTS).toHaveLength(47);
  const twoButtonSpots: string[] = [];
  for (const spot of DRILLABLE_SPOTS) {
    const card = {
      spot,
      hand: 'AKo',
      cards: [makeCard(12, 2), makeCard(11, 1)] as const,
      prior: priorActionFor(spot, createRandom(1)),
    };
    const el = mount(<AdvancedCardView card={card} />);
    const name = `${spot.seat} ${spot.situation}`;
    expect(answerTexts(el), name).toEqual(legalAnswers(spot).map((a) => ANSWER_NAMES[a]));
    if (answerTexts(el).length === 2) {
      expect(answerTexts(el), name).toEqual(['Check', 'Raise']);
      twoButtonSpots.push(name);
    } else {
      expect(answerTexts(el), name).toEqual(['Fold', 'Call', 'Raise']);
    }
  }
  expect(twoButtonSpots).toEqual(['BB limpers']);
});

it('a second click neither changes the pick nor hands over a second record', () => {
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  const el = mount(<AdvancedDrill card={ADVANCED_FIXTURES.SB} onAnswered={spy} />);
  expect(attr(el, 'aria-pressed')).toEqual([null, null, null]);
  expect(attr(el, 'aria-disabled')).toEqual([null, null, null]);

  click(buttonByText(el, 'Fold'));
  click(buttonByText(el, 'Raise'));
  click(buttonByText(el, 'Fold'));

  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy.mock.calls[0]?.[0].record.answer).toBe('fold');
  expect(attr(el, 'aria-pressed')).toEqual(['true', 'false', 'false']);
  expect(attr(el, 'aria-disabled')).toEqual(['true', 'true', 'true']);
});

it("the handed-over record has the screen's deck id, clock values and a valid shape", () => {
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  const card = ADVANCED_FIXTURES.CO;
  const el = mount(<AdvancedDrill seed={42} card={card} onAnswered={spy} />);

  const before = Date.now();
  click(buttonByText(el, 'Raise'));
  const after = Date.now();

  expect(spy).toHaveBeenCalledTimes(1);
  const handed = spy.mock.calls[0]?.[0] as AdvancedAnswered;
  const { record } = handed;
  expect(record.deckId).toBe('advanced-42');
  expect(record.lessonId).toBeNull();
  expect(record.chartVersion).toBe(FULL_RING_CHART_VERSION);
  expect(record.answeredAt).toBeGreaterThanOrEqual(before);
  expect(record.answeredAt).toBeLessThanOrEqual(after);
  expect(Number.isInteger(record.answerMs)).toBe(true);
  expect(record.answerMs).toBeGreaterThanOrEqual(0);
  expect(isAnswerRecord(record)).toBe(true);
  expect(handed.card).toBe(card);
  expect(handed.grade).toEqual({ grade: record.grade, major: record.major });
});

it('the routed drill deals unopened cards whose Raise can be picked without a handler', () => {
  for (let seed = 0; seed < 10; seed++) {
    const el = mount(<AdvancedDrill seed={seed} />);
    expect(answerTexts(el), `seed ${seed}`).toEqual(['Fold', 'Call', 'Raise']);
    expect(() => click(answerButtons(el)[2])).not.toThrow();
    expect(attr(el, 'aria-pressed'), `seed ${seed}`).toEqual(['false', 'false', 'true']);
  }
});

it('each Advanced card hands over one record timed from when that card was shown', () => {
  const seed = 5;
  const twin = createRandom(seed);
  const levels = unlockedLevels([]);
  dealLevelCard(twin, levels);
  const deal2 = dealLevelCard(twin, levels);

  let now = 1000;
  const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
  try {
    const spy = vi.fn<(answered: AdvancedAnswered) => void>();
    const el = mount(<AdvancedDrill seed={seed} onAnswered={spy} />);
    now = 1500;
    click(answerButtons(el)[0]);
    now = 9000;
    click([...el.querySelectorAll('button')].find((b) => b.textContent === 'Continue'));
    now = 9400;
    click(answerButtons(el)[0]);

    expect(spy).toHaveBeenCalledTimes(2);
    const records = spy.mock.calls.map(([handed]) => handed.record);
    expect(records.map((r) => r.answerMs)).toEqual([500, 400]);
    expect(records.map((r) => r.deckId)).toEqual([`advanced-${seed}`, `advanced-${seed}`]);
    expect(records[1]?.hand).toBe(deal2.hand);
    expect(records[1]?.spot).toEqual(deal2.spot);
  } finally {
    clock.mockRestore();
  }
});
