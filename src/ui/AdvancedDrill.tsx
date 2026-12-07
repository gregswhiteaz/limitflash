import { useContext, useEffect, useRef, useState, type JSX } from 'react';
import { ANSWER_NAMES, chartAnswerText, legalAnswers, type Answer } from '../core/answer/answer';
import { readCell } from '../core/chart/full-ring';
import type { DealtAdvancedCard } from '../core/deal/advanced-card';
import { dealLevelCard } from '../core/deal/level-deal';
import { gradeAdvanced, type Grade } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import { actionLine } from '../core/prior-action/action-line';
import { clockSeed, createRandom } from '../core/random/random';
import { advancedReason } from '../core/reason/reason';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { PlayingCard } from './cards/PlayingCard';
import { Feedback } from './Feedback';
import { isGuardedTap, useTapGuard } from './tap-guard';
import { StoredAnswersContext } from './stored-answers';
import { TableDiagram } from './TableDiagram';

/** What the feedback step receives once per answered card. */
export interface AdvancedAnswered {
  readonly card: DealtAdvancedCard;
  readonly grade: Grade;
  readonly record: AnswerRecord;
}

export interface AdvancedCardViewProps {
  readonly card: DealtAdvancedCard;
  /** The picked answer; undefined until the learner answers. */
  readonly pick?: Answer;
  /** Called on a click of an answer button while pick is undefined. Absent: buttons render, clicks do nothing. */
  readonly onAnswer?: (answer: Answer) => void;
  /** Guard the answers for TAP_GUARD_MS whenever the card changes (set after a Continue). Default false. */
  readonly guardAnswers?: boolean;
  /** The card's h1; null renders none. Default 'Advanced drill'. */
  readonly heading?: string | null;
}

export function AdvancedCardView({
  card,
  pick,
  onAnswer,
  guardAnswers,
  heading = 'Advanced drill',
}: AdvancedCardViewProps): JSX.Element {
  const answered = pick !== undefined;
  const groupRef = useRef<HTMLDivElement>(null);
  useTapGuard(groupRef, guardAnswers === true, card);
  return (
    <>
      {heading !== null && <h1>{heading}</h1>}
      <ul className="hole-cards" aria-label="Hole cards">
        {card.cards.map((c) => (
          <li key={c}>
            <PlayingCard card={c} />
          </li>
        ))}
      </ul>
      {/* Hidden once answered so the feedback fits one screen (TASK-6.3 D-1). */}
      {!answered && <TableDiagram learner={card.spot.seat} prior={card.prior} />}
      <p className="action-line" data-part="action-line">
        {actionLine(card.prior, card.spot.seat)}
      </p>
      <div ref={groupRef} className="advanced-answers" role="group" aria-label="Your action">
        {legalAnswers(card.spot).map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={answered ? a === pick : undefined}
            aria-disabled={answered || undefined}
            onClick={
              answered
                ? undefined
                : (event) => {
                    if (!isGuardedTap(event)) onAnswer?.(a);
                  }
            }
          >
            {ANSWER_NAMES[a]}
          </button>
        ))}
      </div>
    </>
  );
}

export interface AdvancedFeedbackProps {
  readonly card: DealtAdvancedCard;
  readonly pick: Answer;
  readonly grade: Grade;
  readonly onContinue: () => void;
}

/** The feedback of an answered Advanced card: the answer, the chart's answer and the reason. */
export function AdvancedFeedback({
  card,
  pick,
  grade,
  onContinue,
}: AdvancedFeedbackProps): JSX.Element {
  const { spot, hand } = card;
  const cell = readCell(spot.seat, spot.situation, hand);
  return (
    <Feedback
      grade={grade}
      lines={[
        { label: 'Your answer', value: ANSWER_NAMES[pick] },
        { label: 'Chart', value: chartAnswerText(spot, cell) },
      ]}
      layout="row"
      reason={advancedReason(spot, hand, cell)}
      onContinue={onContinue}
    />
  );
}

export interface AdvancedDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. Seeds the card stream and names the deck id. */
  readonly seed?: number;
  /** Test hook for the first card; later cards (and the route's first) come from dealLevelCard on the stream. */
  readonly card?: DealtAdvancedCard;
  /** The feedback step. Called exactly once per card, with the graded record. */
  readonly onAnswered?: (answered: AdvancedAnswered) => void;
}

export function AdvancedDrill({ seed, card, onAnswered }: AdvancedDrillProps): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  // One stream per screen open; each Continue deals the next card from it.
  const [drill, setDrill] = useState(() => {
    const resolvedSeed = seed ?? clockSeed();
    const random = createRandom(resolvedSeed);
    return {
      seed: resolvedSeed,
      random,
      card: card ?? dealLevelCard(random, unlockedLevels(answers)),
    };
  });
  const [pick, setPick] = useState<Answer | undefined>(undefined);
  const [grade, setGrade] = useState<Grade | undefined>(undefined);
  // After the first Continue, each new card's answers start guarded (a double-click on Continue).
  const [continued, setContinued] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, [drill.card]);

  // Built in the event handler, not a state updater, so StrictMode cannot hand over twice.
  const answer = (a: Answer): void => {
    if (pick !== undefined) return;
    const answeredAt = Date.now();
    const answerMs = performance.now() - shownAt.current;
    const shown = drill.card;
    const graded = gradeAdvanced(shown.spot, shown.hand, a);
    const record = buildAnswerRecord({
      mode: 'advanced',
      hand: shown.hand,
      cards: shown.cards,
      spot: shown.spot,
      answer: a,
      answerMs,
      answeredAt,
      deckId: `advanced-${drill.seed}`,
      lessonId: null,
    });
    setPick(a);
    setGrade(graded);
    onAnswered?.({ card: shown, grade: graded, record });
  };

  // Deals in the event handler, never in a state updater (StrictMode calls updaters twice).
  const onContinue = (): void => {
    const next = dealLevelCard(drill.random, unlockedLevels(answers));
    setDrill({ ...drill, card: next });
    setPick(undefined);
    setGrade(undefined);
    setContinued(true);
  };

  return (
    <>
      <AdvancedCardView card={drill.card} pick={pick} onAnswer={answer} guardAnswers={continued} />
      {grade !== undefined && pick !== undefined && (
        <AdvancedFeedback card={drill.card} pick={pick} grade={grade} onContinue={onContinue} />
      )}
    </>
  );
}
