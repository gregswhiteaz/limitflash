import { useContext, useMemo, type JSX } from 'react';
import { formatAccuracy } from '../core/accuracy/accuracy';
import { deckTotals, RECENT_DECKS, recentDeckChart } from '../core/deck/deck-history';
import { LEVEL_SITUATIONS, LEVELS, unlockedLevels } from '../core/level/level';
import { basedOnText, MASTERY_WINDOW, masteryByCategory } from '../core/mastery/mastery';
import { nextRankRule } from '../core/rank/next-rank';
import { evaluateRank, higherRank, RANK_NAMES } from '../core/rank/rank';
import {
  missedCardRecall,
  RECALL_TARGET_PERCENT,
  recallTargetMark,
  reviewsText,
} from '../core/recall/recall';
import { DeckChart } from './DeckChart';
import { NextRank } from './NextRank';
import { StoredAnswersContext, StoredDecksContext } from './stored-answers';
import { StoredProgressContext } from './stored-progress';

/** Progress screen (REQ-030, REQ-031): the current and best rank, the next rank's conditions, mastery per category, missed-card recall, the unlocked
 *  levels, the deck totals and recent-deck chart, and the storage notices. */
export function Progress(): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  const mastery = useMemo(() => masteryByCategory(answers), [answers]);
  const unlocked = useMemo(() => unlockedLevels(answers), [answers]);
  const evaluation = useMemo(() => evaluateRank(answers), [answers]);
  const { rank } = evaluation;
  const { best } = useContext(StoredProgressContext);
  const recall = useMemo(() => missedCardRecall(answers), [answers]);
  const mark = recallTargetMark(recall);
  const decks = useContext(StoredDecksContext);
  const chart = useMemo(() => recentDeckChart(decks, answers), [decks, answers]);
  const totals = useMemo(() => deckTotals(decks, answers), [decks, answers]);
  return (
    <>
      <h1>Progress</h1>
      <p>Progress is stored on this device only.</p>
      <p>Safari can clear this data when the app goes unopened for weeks.</p>
      <h2>Rank</h2>
      <p>
        <span>
          Current rank: <strong data-part="rank">{RANK_NAMES[rank]}</strong>
        </span>
        <span aria-hidden="true"> · </span>
        <span>
          Best: <strong data-part="best-rank">{RANK_NAMES[higherRank(best, rank)]}</strong>
        </span>
      </p>
      <NextRank next={nextRankRule(evaluation)} />
      <h2>Mastery</h2>
      <p>Accuracy over your last {MASTERY_WINDOW} cards in each category.</p>
      <table className="mastery-table">
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Accuracy</th>
            <th scope="col">Based on</th>
          </tr>
        </thead>
        <tbody>
          {mastery.map((m) => (
            <tr key={m.id} data-category={m.id}>
              <th scope="row">{m.label}</th>
              <td>{m.enough ? formatAccuracy(m.accuracy) : 'Not enough cards yet'}</td>
              <td>{basedOnText(m.accuracy.answered)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Missed-card recall</h2>
      <p>Accuracy on the first review of each card after you answered it Wrong.</p>
      <p>
        <strong data-part="recall">{formatAccuracy(recall)}</strong> based on{' '}
        <span data-part="recall-reviews">{reviewsText(recall.answered)}</span>
      </p>
      <p data-part="recall-target">
        Target: {RECALL_TARGET_PERCENT}%
        {mark !== null && (
          <>
            . <strong data-part="recall-mark">{mark}</strong>
          </>
        )}
      </p>
      <h2>Levels</h2>
      <ul className="level-list">
        {LEVELS.map((level) => {
          const open = unlocked.includes(level);
          return (
            <li key={level} data-level={level} data-unlocked={open}>
              Level {level} ({LEVEL_SITUATIONS[level].join(', ')}): {open ? 'unlocked' : 'locked'}
            </li>
          );
        })}
      </ul>
      <h2>Decks</h2>
      <p>
        Cards answered: <strong data-part="cards-answered">{totals.cardsAnswered}</strong>
      </p>
      <p>
        Decks finished: <strong data-part="decks-finished">{totals.decksFinished}</strong>
      </p>
      <p>Accuracy of each of your last {RECENT_DECKS} finished decks, oldest to newest.</p>
      <DeckChart chart={chart} />
    </>
  );
}
