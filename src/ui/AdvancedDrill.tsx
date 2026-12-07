import { useContext, useEffect, useRef, useState, type JSX } from 'react';
import { ANSWER_NAMES, legalAnswers, type Answer } from '../core/answer/answer';
import type { DealtAdvancedCard } from '../core/deal/advanced-card';
import { dealLevelCard } from '../core/deal/level-deal';
import { gradeAdvanced, type Grade } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import { actionLine } from '../core/prior-action/action-line';
import { clockSeed, createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { PlayingCard } from './cards/PlayingCard';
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
}

export function AdvancedCardView({ card, pick, onAnswer }: AdvancedCardViewProps): JSX.Element {
  const answered = pick !== undefined;
  return (
    <>
      <h1>Advanced drill</h1>
      <ul className="hole-cards" aria-label="Hole cards">
        {card.cards.map((c) => (
          <li key={c}>
            <PlayingCard card={c} />
          </li>
        ))}
      </ul>
      <TableDiagram learner={card.spot.seat} prior={card.prior} />
      <p className="action-line" data-part="action-line">
        {actionLine(card.prior, card.spot.seat)}
      </p>
      <div className="advanced-answers" role="group" aria-label="Your action">
        {legalAnswers(card.spot).map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={answered ? a === pick : undefined}
            aria-disabled={answered || undefined}
            onClick={answered ? undefined : () => onAnswer?.(a)}
          >
            {ANSWER_NAMES[a]}
          </button>
        ))}
      </div>
    </>
  );
}

export interface AdvancedDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. Also names the deck id. */
  readonly seed?: number;
  /** Test hook; the route deals with dealLevelCard from the stored answers' unlocked levels. */
  readonly card?: DealtAdvancedCard;
  /** The feedback step. Called exactly once per card, with the graded record. */
  readonly onAnswered?: (answered: AdvancedAnswered) => void;
}

export function AdvancedDrill({ seed, card, onAnswered }: AdvancedDrillProps): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  // One card per screen open; feedback and the next card come with TASK-6.2.
  const [dealt] = useState(() => {
    const resolvedSeed = seed ?? clockSeed();
    return {
      seed: resolvedSeed,
      card: card ?? dealLevelCard(createRandom(resolvedSeed), unlockedLevels(answers)),
    };
  });
  const [pick, setPick] = useState<Answer | undefined>(undefined);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  // Built in the event handler, not a state updater, so StrictMode cannot hand over twice.
  const answer = (a: Answer): void => {
    if (pick !== undefined) return;
    const answeredAt = Date.now();
    const answerMs = performance.now() - shownAt.current;
    const shown = dealt.card;
    const grade = gradeAdvanced(shown.spot, shown.hand, a);
    const record = buildAnswerRecord({
      mode: 'advanced',
      hand: shown.hand,
      cards: shown.cards,
      spot: shown.spot,
      answer: a,
      answerMs,
      answeredAt,
      deckId: `advanced-${dealt.seed}`,
      lessonId: null,
    });
    setPick(a);
    onAnswered?.({ card: shown, grade, record });
  };

  return <AdvancedCardView card={dealt.card} pick={pick} onAnswer={answer} />;
}
