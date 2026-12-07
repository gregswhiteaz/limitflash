import { useContext, useEffect, useRef, useState, type JSX } from 'react';
import type { BasicCard } from '../core/deal/basic-deal';
import type { Lesson } from '../core/lesson/lesson';
import { dealBasicPractice, PRACTICE_CARD_COUNT } from '../core/lesson/practice';
import { clockSeed, createRandom } from '../core/random/random';
import { buildAnswerRecord } from '../core/record/answer-record';
import type { Tier } from '../core/tier/tier';
import { appStorage } from '../storage/app-storage';
import type { ProgressStore } from '../storage/progress-store';
import { storeAnswer } from '../storage/store-answer';
import { storeLessonTick } from '../storage/store-lesson-tick';
import { BasicCardView } from './BasicDrill';
import { LessonTicksContext } from './lesson-ticks';

export interface LessonPracticeProps {
  /** Heading text and the records' lessonId. */
  readonly lesson: Lesson;
  /** Test hook; default clockSeed(), read once per practice. */
  readonly seed?: number;
  /** Test hook: the exact cards; default dealBasicPractice(createRandom(seed)). */
  readonly cards?: readonly BasicCard[];
  /** Test hook; default appStorage().current(), read at each save. */
  readonly store?: ProgressStore;
  /** Arm the tap guard on card 1 (practice opened by a pointer click). */
  readonly guardFirstCard?: boolean;
  /** Called exactly once, on the last card's continue. */
  readonly onDone: () => void;
}

export function LessonPractice({
  lesson,
  seed,
  cards,
  store,
  guardFirstCard,
  onDone,
}: LessonPracticeProps): JSX.Element {
  // One deal per practice open (StrictMode-safe: the initialiser's result is kept once).
  const [dealt] = useState(() => cards ?? dealBasicPractice(createRandom(seed ?? clockSeed())));
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<Tier | undefined>();
  const saves = useRef<Promise<void>>(Promise.resolve());
  const done = useRef(false);
  const shownAt = useRef(0);
  const { add } = useContext(LessonTicksContext);
  useEffect(() => {
    shownAt.current = performance.now();
  }, [index]);

  const card = dealt[index] as BasicCard;

  // Saves run in the background, in answer order; the feedback never waits for them.
  const answer = (tier: Tier): void => {
    if (pick !== undefined) return;
    const answeredAt = Date.now();
    const answerMs = performance.now() - shownAt.current;
    const record = buildAnswerRecord({
      mode: 'lesson',
      hand: card.hand,
      cards: card.cards,
      spot: null,
      answer: tier,
      answerMs,
      answeredAt,
      deckId: null,
      lessonId: lesson.id,
    });
    setPick(tier);
    saves.current = saves.current
      .then(() => storeAnswer(store ?? appStorage().current(), record))
      .then(
        () => undefined,
        (error: unknown) => console.error('Answer could not be saved', error),
      );
    // Answering the last card completes the lesson, whatever the grades (D-1); the tick follows the answer's save.
    if (index === PRACTICE_CARD_COUNT - 1) {
      saves.current = saves.current
        .then(() => storeLessonTick(store ?? appStorage().current(), lesson.id, answeredAt))
        .then(add, (error: unknown) => {
          console.error('Lesson tick could not be saved', error);
          add({ lessonId: lesson.id, completedAt: answeredAt });
        });
    }
  };

  const next = (): void => {
    if (index < PRACTICE_CARD_COUNT - 1) {
      setIndex(index + 1);
      setPick(undefined);
    } else if (!done.current) {
      done.current = true;
      onDone();
    }
  };

  return (
    <>
      <h1>{`${lesson.title} practice`}</h1>
      <p className="lesson-position">{`${index + 1} / ${PRACTICE_CARD_COUNT}`}</p>
      <BasicCardView
        card={card}
        pick={pick}
        guardFirstCard={guardFirstCard}
        onAnswer={answer}
        onContinue={next}
      />
    </>
  );
}
