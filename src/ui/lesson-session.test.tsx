// @vitest-environment happy-dom
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import type { HandClass } from '../core/chart/hand-class';
import { dealBasicCard } from '../core/deal/basic-deal';
import { LESSONS } from '../core/lesson/lessons';
import { createRandom } from '../core/random/random';
import type { AnswerRecord } from '../core/record/answer-record';
import { cardKey, type CardSchedule } from '../core/schedule/schedule';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import * as storeAnswerModule from '../storage/store-answer';
import { LessonPractice } from './LessonPractice';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-7.3 AC#7: lesson practice answers refresh the session (SPEC-11).

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LESSON_1 = LESSONS[0] as (typeof LESSONS)[number];
const HANDS: HandClass[] = ['72o', 'AA', 'KK', 'QQ', 'JJ'];
const CARDS = HANDS.map((hand) => dealBasicCard(createRandom(1), hand));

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
  vi.restoreAllMocks();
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
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const session: {
  answers: readonly AnswerRecord[];
  schedules: ReadonlyMap<string, CardSchedule>;
} = { answers: [], schedules: new Map() };

function Probe(): null {
  const answers = useContext(StoredAnswersContext);
  const { schedules } = useContext(StoredProgressContext);
  useEffect(() => {
    session.answers = answers;
    session.schedules = schedules;
  });
  return null;
}

function practice(store: ProgressStore, provided: boolean): HTMLElement {
  session.answers = [];
  session.schedules = new Map();
  const lesson = (
    <LessonPractice lesson={LESSON_1} cards={CARDS} store={store} onDone={() => undefined} />
  );
  return mount(
    provided ? (
      <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
        <Probe />
        {lesson}
      </StoredProgressProvider>
    ) : (
      lesson
    ),
  );
}

async function answerAll(el: HTMLElement): Promise<void> {
  for (const hand of HANDS) {
    click(buttonByText(el, TIER_NAMES[tierOf(hand)]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

it('a lesson answer whose save fails is logged and leaves the session unchanged', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const memory = createMemoryProgressStore();
  const diskFull = new Error('disk full');
  const failing: ProgressStore = { ...memory, addAnswer: () => Promise.reject(diskFull) };
  const el = practice(failing, true);
  click(buttonByText(el, TIER_NAMES[tierOf('72o')]));
  await settle();
  expect(error).toHaveBeenCalledExactlyOnceWith('Answer could not be saved', diskFull);
  expect(session.answers).toEqual([]);
  expect(session.schedules).toEqual(new Map());
});

it('outside a provider lesson practice stores its answers as before', async () => {
  const error = vi.spyOn(console, 'error');
  const store = createMemoryProgressStore();
  const el = practice(store, false);
  await answerAll(el);
  expect((await store.readAnswers()).map((a) => a.hand)).toEqual(HANDS);
  expect(error).not.toHaveBeenCalled();
});

it('in a provider the session holds each schedule storeAnswer resolved, in answer order', async () => {
  const resolved: CardSchedule[] = [];
  const real = storeAnswerModule.storeAnswer;
  vi.spyOn(storeAnswerModule, 'storeAnswer').mockImplementation(async (store, record) => {
    const schedule = await real(store, record);
    resolved.push(schedule);
    return schedule;
  });
  const store = createMemoryProgressStore();
  const el = practice(store, true);
  await answerAll(el);
  expect(resolved).toHaveLength(5);
  expect([...session.schedules.entries()]).toEqual(
    HANDS.map((hand, i) => [cardKey(hand, null), resolved[i]]),
  );
  expect(session.answers).toEqual(await store.readAnswers());
});
