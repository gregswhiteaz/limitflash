import { useContext, useEffect, useRef, useState, type JSX } from 'react';
import type { Answer } from '../core/answer/answer';
import type { Situation } from '../core/chart/chart';
import type { DealtAdvancedCard } from '../core/deal/advanced-card';
import type { BasicCard } from '../core/deal/basic-deal';
import { gradeAdvanced } from '../core/grade/grade';
import type { Lesson } from '../core/lesson/lesson';
import {
  dealAdvancedPractice,
  dealBasicPractice,
  hasBasicPractice,
  practiceSituations,
  PRACTICE_CARD_COUNT,
} from '../core/lesson/practice';
import { clockSeed, createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import type { Tier } from '../core/tier/tier';
import { appStorage } from '../storage/app-storage';
import type { ProgressStore } from '../storage/progress-store';
import { storeAnswer } from '../storage/store-answer';
import { storeLessonTick } from '../storage/store-lesson-tick';
import { AdvancedCardView, AdvancedFeedback } from './AdvancedDrill';
import { BasicCardView } from './BasicDrill';
import { LessonTicksContext } from './lesson-ticks';
import { StoredProgressContext } from './stored-progress';

export interface LessonPracticeProps {
  /** Heading text and the records' lessonId. */
  readonly lesson: Lesson;
  /** Test hook; default clockSeed(), read once per practice. */
  readonly seed?: number;
  /** Test hook: the exact Basic cards; default dealBasicPractice(createRandom(seed)). */
  readonly cards?: readonly BasicCard[];
  /** Test hook: the exact Advanced cards; default dealAdvancedPractice(createRandom(seed), the lesson's scope). */
  readonly advancedCards?: readonly DealtAdvancedCard[];
  /** Test hook; default appStorage().current(), read at each save. */
  readonly store?: ProgressStore;
  /** Arm the tap guard on card 1 (practice opened by a pointer click). */
  readonly guardFirstCard?: boolean;
  /** Called exactly once, on the last card's continue. */
  readonly onDone: () => void;
}

/** Basic practice for lesson 1, Advanced practice for a lesson with a practice scope (D-1). */
export function LessonPractice(props: LessonPracticeProps): JSX.Element {
  if (hasBasicPractice(props.lesson)) return <BasicLessonPractice {...props} />;
  const situations = practiceSituations(props.lesson);
  if (situations === undefined) throw new RangeError(`Lesson ${props.lesson.id} has no practice`);
  return <AdvancedLessonPractice {...props} situations={situations} />;
}

/** The position, pick, timing, serial save chain, tick and onDone shared by both practice modes. */
function useLessonRun<P>(
  lesson: Lesson,
  store: ProgressStore | undefined,
  onDone: () => void,
): {
  index: number;
  pick: P | undefined;
  elapsed: () => number;
  save: (picked: P, record: AnswerRecord) => void;
  next: () => void;
} {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<P | undefined>();
  const saves = useRef<Promise<void>>(Promise.resolve());
  const done = useRef(false);
  const shownAt = useRef(0);
  const { add } = useContext(LessonTicksContext);
  const { recordAnswer, bestAfter } = useContext(StoredProgressContext);
  useEffect(() => {
    shownAt.current = performance.now();
  }, [index]);

  // Saves run in the background, in answer order; the feedback never waits for them. Each stored answer
  // refreshes the session so the next deck sees it (TASK-7.3 A-6).
  const save = (picked: P, record: AnswerRecord): void => {
    setPick(picked);
    saves.current = saves.current
      .then(() => storeAnswer(store ?? appStorage().current(), record, bestAfter(record)))
      .then(
        (schedule) => recordAnswer(record, schedule),
        (error: unknown) => console.error('Answer could not be saved', error),
      );
    // Answering the last card completes the lesson, whatever the grades (D-1); the tick follows the answer's save.
    if (index === PRACTICE_CARD_COUNT - 1) {
      saves.current = saves.current
        .then(() => storeLessonTick(store ?? appStorage().current(), lesson.id, record.answeredAt))
        .then(add, (error: unknown) => {
          console.error('Lesson tick could not be saved', error);
          add({ lessonId: lesson.id, completedAt: record.answeredAt });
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

  return { index, pick, elapsed: () => performance.now() - shownAt.current, save, next };
}

function BasicLessonPractice({
  lesson,
  seed,
  cards,
  store,
  guardFirstCard,
  onDone,
}: LessonPracticeProps): JSX.Element {
  // One deal per practice open (StrictMode-safe: the initialiser's result is kept once).
  const [dealt] = useState(() => cards ?? dealBasicPractice(createRandom(seed ?? clockSeed())));
  const { index, pick, elapsed, save, next } = useLessonRun<Tier>(lesson, store, onDone);
  const card = dealt[index] as BasicCard;

  const answer = (tier: Tier): void => {
    if (pick !== undefined) return;
    const answeredAt = Date.now();
    const answerMs = elapsed();
    save(
      tier,
      buildAnswerRecord({
        mode: 'lesson',
        hand: card.hand,
        cards: card.cards,
        spot: null,
        answer: tier,
        answerMs,
        answeredAt,
        deckId: null,
        lessonId: lesson.id,
      }),
    );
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

function AdvancedLessonPractice({
  lesson,
  seed,
  advancedCards,
  store,
  guardFirstCard,
  onDone,
  situations,
}: LessonPracticeProps & { readonly situations: readonly Situation[] }): JSX.Element {
  const [dealt] = useState(
    () => advancedCards ?? dealAdvancedPractice(createRandom(seed ?? clockSeed()), situations),
  );
  const { index, pick, elapsed, save, next } = useLessonRun<Answer>(lesson, store, onDone);
  const card = dealt[index] as DealtAdvancedCard;

  const answer = (a: Answer): void => {
    if (pick !== undefined) return;
    const answeredAt = Date.now();
    const answerMs = elapsed();
    save(
      a,
      buildAnswerRecord({
        mode: 'lesson',
        hand: card.hand,
        cards: card.cards,
        spot: card.spot,
        answer: a,
        answerMs,
        answeredAt,
        deckId: null,
        lessonId: lesson.id,
      }),
    );
  };

  return (
    <>
      <h1>{`${lesson.title} practice`}</h1>
      <p className="lesson-position">{`${index + 1} / ${PRACTICE_CARD_COUNT}`}</p>
      <AdvancedCardView
        heading={null}
        card={card}
        pick={pick}
        onAnswer={answer}
        guardAnswers={index > 0 || guardFirstCard === true}
      />
      {pick !== undefined && (
        <AdvancedFeedback
          card={card}
          pick={pick}
          grade={gradeAdvanced(card.spot, card.hand, pick)}
          onContinue={next}
        />
      )}
    </>
  );
}
