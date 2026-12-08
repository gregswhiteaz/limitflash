import { useContext, useEffect, useRef, useState, type JSX } from 'react';
import type { Answer } from '../core/answer/answer';
import {
  dealFocusCard,
  DEFAULT_FOCUS_FILTER,
  FOCUS_GROUPS,
  FOCUS_LEVELS,
  focusGroupLabel,
  focusLevelLabel,
  hasFocusSpots,
  type FocusFilter,
} from '../core/focus/focus-filter';
import { gradeAdvanced, type Grade } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import { clockSeed, createRandom } from '../core/random/random';
import { buildAnswerRecord } from '../core/record/answer-record';
import { storeAnswer } from '../storage/store-answer';
import { AdvancedCardView, AdvancedFeedback } from './AdvancedDrill';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext } from './stored-progress';

interface FocusStart {
  readonly filter: FocusFilter;
  readonly seed: number;
  readonly startedAt: number;
}

/** Focus drill (REQ-020): a seat group and a level, reset to Any on every open; Start deals from that choice. */
export function FocusDrill(): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  const [filter, setFilter] = useState<FocusFilter>(DEFAULT_FOCUS_FILTER);
  const [started, setStarted] = useState<FocusStart | null>(null);
  if (started !== null) return <FocusRun {...started} />;
  return (
    <>
      <h1>Focus drill</h1>
      <fieldset className="settings-options focus-options">
        <legend>Seat group</legend>
        {FOCUS_GROUPS.map((group) => (
          <label key={group}>
            <input
              type="radio"
              name="focus-group"
              value={group}
              checked={filter.group === group}
              onChange={() => setFilter((f) => ({ ...f, group }))}
            />
            {focusGroupLabel(group)}
          </label>
        ))}
      </fieldset>
      <fieldset className="settings-options focus-options">
        <legend>Level</legend>
        {FOCUS_LEVELS.map((level) => (
          <label key={level}>
            <input
              type="radio"
              name="focus-level"
              value={level}
              checked={filter.level === level}
              onChange={() => setFilter((f) => ({ ...f, level }))}
            />
            {focusLevelLabel(level)}
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        className="focus-start"
        disabled={!hasFocusSpots(unlockedLevels(answers), filter)}
        onClick={() => setStarted({ filter, seed: clockSeed(), startedAt: Date.now() })}
      >
        Start
      </button>
    </>
  );
}

/** An endless stream of Advanced cards from one Focus choice; each answer is stored in the background (A-3). */
function FocusRun({ filter, seed, startedAt }: FocusStart): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  const { store, recordAnswer, bestAfter } = useContext(StoredProgressContext);
  // One stream per Start; each Continue deals the next card from it.
  const [drill, setDrill] = useState(() => {
    const random = createRandom(seed);
    return { random, card: dealFocusCard(random, unlockedLevels(answers), filter) };
  });
  const [pick, setPick] = useState<Answer | undefined>(undefined);
  const [grade, setGrade] = useState<Grade | undefined>(undefined);
  // After the first Continue, each new card's answers start guarded (a double-click on Continue).
  const [continued, setContinued] = useState(false);
  const saves = useRef<Promise<void>>(Promise.resolve());
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, [drill.card]);

  const answer = (a: Answer): void => {
    if (pick !== undefined) return;
    const shown = drill.card;
    const record = buildAnswerRecord({
      mode: 'focus',
      hand: shown.hand,
      cards: shown.cards,
      spot: shown.spot,
      answer: a,
      answerMs: performance.now() - shownAt.current,
      answeredAt: Date.now(),
      deckId: `focus-${String(startedAt)}-${String(seed)}`,
      lessonId: null,
    });
    setPick(a);
    setGrade(gradeAdvanced(shown.spot, shown.hand, a));
    if (store === null) return;
    saves.current = saves.current
      .then(() => storeAnswer(store, record, bestAfter(record)))
      .then(
        (schedule) => recordAnswer(record, schedule),
        (error: unknown) => console.error('Answer could not be saved', error),
      );
  };

  // Deals in the event handler, never in a state updater (StrictMode calls updaters twice).
  const onContinue = (): void => {
    setDrill({ ...drill, card: dealFocusCard(drill.random, unlockedLevels(answers), filter) });
    setPick(undefined);
    setGrade(undefined);
    setContinued(true);
  };

  return (
    <>
      <AdvancedCardView
        heading="Focus drill"
        card={drill.card}
        pick={pick}
        onAnswer={answer}
        guardAnswers={continued}
      />
      {grade !== undefined && pick !== undefined && (
        <AdvancedFeedback card={drill.card} pick={pick} grade={grade} onContinue={onContinue} />
      )}
    </>
  );
}
