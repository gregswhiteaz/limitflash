import { useEffect, useRef, type JSX } from 'react';
import { formatAccuracy } from '../core/accuracy/accuracy';
import { formatSeconds, summarizeDeck } from '../core/deck/deck-summary';
import { levelUnlockedText, type Level } from '../core/level/level';
import { rankChangeText, type RankStep } from '../core/rank/rank';
import type { AnswerRecord } from '../core/record/answer-record';
import { TAP_GUARD_MS } from './Feedback';

export interface DeckCountProps {
  readonly answered: number;
  readonly total: number;
}

/** The deck's progress line under the drill heading. Not a live region (TASK-7.3 D-6). With `secondsLeft`, the
 *  card's countdown sits at the line's right end (TASK-10.4 D-1, D-2); role timer is never announced per second. */
export function DeckProgress({
  answered,
  total,
  secondsLeft,
}: DeckCountProps & { readonly secondsLeft?: number | null }): JSX.Element {
  return (
    <p className="deck-progress">
      {`${answered} / ${total}`}
      {typeof secondsLeft === 'number' && (
        <span className="countdown" role="timer">{`${secondsLeft} s left`}</span>
      )}
    </p>
  );
}

/** Ends the deck at once, with no confirmation (TASK-7.7 Q-1). Placed after DeckProgress, pinned on the Back to Home
 *  row by CSS. */
export function EndDeck({ onEnd }: { readonly onEnd: () => void }): JSX.Element {
  return (
    <button type="button" className="end-deck" onClick={onEnd}>
      End deck
    </button>
  );
}

/** The deck end's heading and final count; DeckSummary renders it first. Takes focus (TASK-7.3 A-4). */
export function DeckComplete({ answered, total }: DeckCountProps): JSX.Element {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        Deck complete
      </h1>
      <DeckProgress answered={answered} total={total} />
    </>
  );
}

export interface DeckSummaryProps extends DeckCountProps {
  /** The deck's answer records, in answer order. */
  readonly records: readonly AnswerRecord[];
  readonly onAnother: () => void;
  /** Levels this deck's answers unlocked, ascending; one notice line each (TASK-7.8). */
  readonly unlocked?: readonly Level[];
  /** Rank changes this deck's answers caused, in order; one line each (TASK-9.10). */
  readonly rankChanges?: readonly RankStep[];
}

/** The deck summary (TASK-7.4 Q-1): the figures, "Another deck" and "Home", then any Wrong cards, then any retry
 *  cards marked "Retry" with their grade (TASK-7.5 Q-5). Retries are left out of the figures and Wrong cards. */
export function DeckSummary({
  answered,
  total,
  records,
  onAnother,
  unlocked = [],
  rankChanges = [],
}: DeckSummaryProps): JSX.Element {
  const { accuracy, major, medianMs, wrong, retries } = summarizeDeck(records);
  // A double tap on the last Continue must not land on the actions (A-6). A ref, not a DOM attribute, so the
  // summary's markup does not change when the guard lapses. Keyboard activation (detail 0) always passes.
  const guarded = useRef(true);
  useEffect(() => {
    guarded.current = true;
    const timer = setTimeout(() => {
      guarded.current = false;
    }, TAP_GUARD_MS);
    return () => clearTimeout(timer);
  }, []);
  const isGuardedTap = (event: { readonly detail: number }): boolean =>
    event.detail > 0 && guarded.current;
  const figures: readonly (readonly [string, string])[] = [
    ['Accuracy', formatAccuracy(accuracy)],
    ['Correct', String(accuracy.correct)],
    ['Acceptable', String(accuracy.acceptable)],
    ['Wrong', String(accuracy.wrong)],
    ['Major', String(major)],
    ['Median answer time', formatSeconds(medianMs)],
  ];
  return (
    <>
      <DeckComplete answered={answered} total={total} />
      <dl className="deck-summary">
        {figures.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {unlocked.map((level) => (
        <p key={level} className="level-unlocked" data-part="level-unlocked">
          {levelUnlockedText(level)}
        </p>
      ))}
      {rankChanges.map((step, i) => (
        <p key={i} className="rank-change" data-part="rank-change">
          {rankChangeText(step)}
        </p>
      ))}
      <div className="deck-actions">
        <button
          type="button"
          onClick={(event) => {
            if (!isGuardedTap(event)) onAnother();
          }}
        >
          Another deck
        </button>
        {/* A literal: importing HOME_HREF from routes.ts would be an import cycle (A-5). */}
        <a
          href="#/"
          onClick={(event) => {
            if (isGuardedTap(event)) event.preventDefault();
          }}
        >
          Home
        </a>
      </div>
      {wrong.length > 0 && (
        <>
          <h2 id="wrong-cards">Wrong cards</h2>
          <ul className="wrong-cards" aria-labelledby="wrong-cards">
            {wrong.map((row, i) => (
              <li key={i}>
                <span className="wrong-card">
                  <span data-part="hand">{row.hand}</span>
                  {row.spot !== null && (
                    <>
                      {' · '}
                      <span data-part="spot">{row.spot}</span>
                    </>
                  )}
                </span>
                <span className="wrong-answers">
                  {row.spot === null ? 'Your pick: ' : 'Your answer: '}
                  <span data-part="answer">{row.answer}</span>
                  {row.spot === null ? " · Hand's tier: " : ' · Chart: '}
                  <span data-part="chart">{row.chart}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {retries.length > 0 && (
        <>
          <h2 id="retry-cards">Retry cards</h2>
          <ul className="retry-cards" aria-labelledby="retry-cards">
            {retries.map((row, i) => (
              <li key={i}>
                <span className="wrong-card">
                  <span data-part="tag">Retry</span>
                  {' · '}
                  <span data-part="hand">{row.hand}</span>
                  {row.spot !== null && (
                    <>
                      {' · '}
                      <span data-part="spot">{row.spot}</span>
                    </>
                  )}
                </span>
                <span className="wrong-answers">
                  <span data-part="grade">{row.grade}</span>
                  {row.spot === null ? ' · Your pick: ' : ' · Your answer: '}
                  <span data-part="answer">{row.answer}</span>
                  {row.spot === null ? " · Hand's tier: " : ' · Chart: '}
                  <span data-part="chart">{row.chart}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
