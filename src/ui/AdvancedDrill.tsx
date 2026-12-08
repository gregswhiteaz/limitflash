import { useContext, useEffect, useMemo, useRef, useState, type JSX, type RefObject } from 'react';
import { ANSWER_NAMES, chartAnswerText, legalAnswers, type Answer } from '../core/answer/answer';
import { readCell } from '../core/chart/full-ring';
import type { DealtAdvancedCard } from '../core/deal/advanced-card';
import { dealLevelCard } from '../core/deal/level-deal';
import { buildAdvancedDeck, buildFocusDeck, type AdvancedDeckCard } from '../core/deck/deck';
import type { ResumableDeck } from '../core/deck/resume';
import type { FocusFilter } from '../core/focus/focus-filter';
import { gradeAdvanced, type Grade } from '../core/grade/grade';
import { levelUnlockedText, levelUnlocks, unlockedLevels, type Level } from '../core/level/level';
import { actionLine } from '../core/prior-action/action-line';
import { clockSeed, createRandom, nextAppSeed } from '../core/random/random';
import { advancedReason } from '../core/reason/reason';
import {
  buildAnswerRecord,
  TIME_OUT_ANSWER,
  TIME_OUT_GRADE,
  type AnswerRecord,
} from '../core/record/answer-record';
import type { DeckSize } from '../core/settings/settings';
import { PlayingCard } from './cards/PlayingCard';
import type { Clock } from './countdown';
import { useDeckRun } from './deck-run';
import { DeckProgress, DeckSummary, EndDeck } from './deck-view';
import { DiscardGate } from './DiscardDeck';
import { ChartGrid } from './ChartGrid';
import { Feedback, TIME_UP_TEXT } from './Feedback';
import { hasCommandModifier } from './keys';
import { isGuardedTap, useTapGuard } from './tap-guard';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext } from './stored-progress';
import { TableDiagram } from './TableDiagram';

/** What the feedback step receives once per answered card. */
export interface AdvancedAnswered {
  readonly card: DealtAdvancedCard;
  readonly grade: Grade;
  readonly record: AnswerRecord;
}

export interface AdvancedCardViewProps {
  readonly card: DealtAdvancedCard;
  /** The picked answer; undefined until the learner answers; TIME_OUT_ANSWER when the timer ran out (none pressed). */
  readonly pick?: Answer | typeof TIME_OUT_ANSWER;
  /** Called on a click of an answer button while pick is undefined. Absent: buttons render, clicks do nothing. */
  readonly onAnswer?: (answer: Answer) => void;
  /** Guard the answers for TAP_GUARD_MS whenever the card changes (set after a Continue). Default false. */
  readonly guardAnswers?: boolean;
  /** The card's h1; null renders none. Default 'Advanced drill'. */
  readonly heading?: string | null;
}

/** The key that picks each answer on an Advanced card (TASK-5.12 Q-1); only the spot's legal answers respond. */
const ANSWER_KEYS: Readonly<Record<Answer, string>> = {
  fold: 'F',
  call: 'C',
  check: 'K',
  raise: 'R',
};

const FORM_CONTROLS = 'input, select, textarea';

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
  useEffect(() => {
    // Attached only while the card waits for an answer, so a key never changes a pick (TASK-5.12 A-3).
    if (answered || onAnswer === undefined) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.repeat || event.isComposing || hasCommandModifier(event)) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.closest(FORM_CONTROLS) !== null || target.isContentEditable)
      ) {
        return;
      }
      const key = event.key.toUpperCase();
      const answer = legalAnswers(card.spot).find((a) => ANSWER_KEYS[a] === key);
      if (answer === undefined) return;
      event.preventDefault();
      onAnswer(answer);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [card, answered, onAnswer]);
  return (
    <>
      {heading !== null && <h1>{heading}</h1>}
      {/* Hidden, not unmounted, once answered so the chart grid fits one screen (TASK-6.4 Q-1). */}
      <ul className="hole-cards" aria-label="Hole cards" hidden={answered}>
        {card.cards.map((c) => (
          <li key={c}>
            <PlayingCard card={c} />
          </li>
        ))}
      </ul>
      {/* Hidden once answered so the feedback fits one screen (TASK-6.3 D-1). */}
      {!answered && <TableDiagram learner={card.spot.seat} prior={card.prior} />}
      <p className="action-line" data-part="action-line" hidden={answered}>
        {actionLine(card.prior, card.spot.seat)}
      </p>
      <div ref={groupRef} className="advanced-answers" role="group" aria-label="Your action">
        {legalAnswers(card.spot).map((a) => (
          // The key badge is drawn by CSS from data-shortcut, so the name and text stay the answer name.
          <button
            key={a}
            type="button"
            aria-label={ANSWER_NAMES[a]}
            aria-keyshortcuts={ANSWER_KEYS[a]}
            data-shortcut={ANSWER_KEYS[a]}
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
  /** TIME_OUT_ANSWER when the timer ran out: the caller passes TIME_OUT_GRADE as `grade`. */
  readonly pick: Answer | typeof TIME_OUT_ANSWER;
  readonly grade: Grade;
  readonly onContinue: () => void;
  /** Levels this answer unlocked (TASK-7.8); each shows a notice. */
  readonly unlocked?: readonly Level[];
}

/** The feedback of an answered Advanced card: the answer, the chart's answer, the reason, and the spot's grid with
 *  the hand outlined (outside the Feedback section, so a tap on the grid does not continue). */
export function AdvancedFeedback({
  card,
  pick,
  grade,
  onContinue,
  unlocked,
}: AdvancedFeedbackProps): JSX.Element {
  const { spot, hand } = card;
  const cell = readCell(spot.seat, spot.situation, hand);
  return (
    <>
      <Feedback
        grade={grade}
        lines={[
          {
            label: 'Your answer',
            value: pick === TIME_OUT_ANSWER ? TIME_UP_TEXT : ANSWER_NAMES[pick],
          },
          { label: 'Chart', value: chartAnswerText(spot, cell) },
        ]}
        layout="row"
        reason={advancedReason(spot, hand, cell)}
        notices={unlocked?.map(levelUnlockedText)}
        onContinue={onContinue}
      />
      <ChartGrid spot={spot} highlight={hand} compact />
    </>
  );
}

export interface AdvancedDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. Seeds the card stream and names the deck id. */
  readonly seed?: number;
  /** Test hook for the first card; later cards (and the route's first) come from dealLevelCard on the stream. */
  readonly card?: DealtAdvancedCard;
  /** The feedback step. Called exactly once per card, with the graded record. */
  readonly onAnswered?: (answered: AdvancedAnswered) => void;
  /** Test hook for deck mode: called once per deck; default nextAppSeed. */
  readonly seeds?: () => number;
  /** Test hook for deck mode (TASK-7.5 Q-2); wins over Settings; the route deals the Settings deck size. */
  readonly deckSize?: DeckSize;
  /** Deck mode: the stored deck the screen's first deck continues (TASK-7.6). */
  readonly resume?: AdvancedResume;
  /** Test hook for deck mode (TASK-10.4 A-6): the answer countdown's clock. */
  readonly clock?: Clock;
}

type AdvancedResume = Extract<ResumableDeck, { readonly mode: 'advanced' }>;
/** A stored Advanced or Focus deck to continue. */
type DeckResume = Extract<ResumableDeck, { readonly mode: 'advanced' | 'focus' }>;
type AdvancedPick = Answer | typeof TIME_OUT_ANSWER;

/** With `seed` or `card` (test hooks): the seeded one-card stream, storing nothing. Otherwise (the route): a stored
 *  deck of the Settings deck size from the unlocked levels (TASK-7.15 D-5, TASK-7.13). */
export function AdvancedDrill({
  seed,
  card,
  onAnswered,
  seeds = nextAppSeed,
  deckSize,
  resume,
  clock,
}: AdvancedDrillProps): JSX.Element {
  return seed !== undefined || card !== undefined ? (
    <AdvancedStream seed={seed} card={card} onAnswered={onAnswered} />
  ) : (
    <AdvancedDecks
      seeds={seeds}
      onAnswered={onAnswered}
      deckSize={deckSize}
      resume={resume}
      clock={clock}
    />
  );
}

/** Consecutive decks of one screen: "Another deck" remounts the deck on the shared write chain (TASK-7.4 D-3, D-4).
 *  With `filter`, every deck is a Focus deck of that filter (TASK-7.12 D-1). */
export function AdvancedDecks({
  seeds,
  onAnswered,
  deckSize,
  resume,
  filter,
  clock,
}: {
  readonly seeds: () => number;
  readonly onAnswered?: (answered: AdvancedAnswered) => void;
  readonly deckSize?: DeckSize;
  readonly resume?: DeckResume;
  readonly filter?: FocusFilter;
  /** Test hook (TASK-10.4 A-6): the answer countdown's clock. */
  readonly clock?: Clock;
}): JSX.Element {
  const [deckNo, setDeckNo] = useState(0);
  const chain = useRef(Promise.resolve());
  return (
    <DiscardGate resumed={resume !== undefined} chain={chain}>
      {(discarded) => (
        <AdvancedDeck
          key={deckNo}
          seeds={seeds}
          onAnswered={onAnswered}
          deckSize={deckSize}
          filter={filter}
          resume={deckNo === 0 ? resume : undefined}
          guardFirst={discarded && deckNo === 0}
          chain={chain}
          clock={clock}
          onAnother={() => setDeckNo((n) => n + 1)}
        />
      )}
    </DiscardGate>
  );
}

function AdvancedDeck({
  seeds,
  onAnswered,
  deckSize,
  filter,
  resume,
  guardFirst,
  chain,
  clock,
  onAnother,
}: {
  readonly seeds: () => number;
  readonly onAnswered?: (answered: AdvancedAnswered) => void;
  readonly deckSize?: DeckSize;
  readonly filter?: FocusFilter;
  readonly resume?: DeckResume;
  /** Guard card 1's answers against the tap on "Yes, discard it" (TASK-7.9 A-4). */
  readonly guardFirst: boolean;
  readonly chain: RefObject<Promise<void>>;
  readonly clock?: Clock;
  readonly onAnother: () => void;
}): JSX.Element {
  const answers = useContext(StoredAnswersContext);
  const { schedules } = useContext(StoredProgressContext);
  const mode = filter === undefined ? 'advanced' : 'focus';
  const run = useDeckRun<AdvancedDeckCard, AdvancedPick>({
    mode,
    filter,
    build: (seed, now, size) => {
      const options = { size, schedules, unlocked: unlockedLevels(answers), now, seed };
      return filter === undefined ? buildAdvancedDeck(options) : buildFocusDeck(options, filter);
    },
    seeds,
    deckSize,
    chain,
    resume,
    onTimeOut: () => answer(TIME_OUT_ANSWER),
    clock,
  });
  // After the first Continue, each new card's answers start guarded (a double-click on Continue), and card 1's after
  // "Yes, discard it" (TASK-7.9 A-4).
  const [continued, setContinued] = useState(guardFirst);
  const { card: shown, pick } = run;
  // Replayed from the stored session, so an answer that was not stored never shows a notice (A-1).
  const unlocks = useMemo(() => levelUnlocks(answers), [answers]);

  /** Answers the shown card with `a`, or as timed out (REQ-008.1); onAnswered is called either way (A-3). */
  const answer = (a: AdvancedPick): void => {
    const timedOut = a === TIME_OUT_ANSWER;
    const record = buildAnswerRecord({
      mode,
      hand: shown.hand,
      cards: shown.cards,
      spot: shown.spot,
      answer: timedOut ? null : a,
      answerMs: run.elapsed(),
      answeredAt: Date.now(),
      deckId: run.record.id,
      lessonId: null,
      retry: run.retry,
    });
    const grade = timedOut ? TIME_OUT_GRADE : gradeAdvanced(shown.spot, shown.hand, a);
    run.answer(a, record, () => onAnswered?.({ card: shown, grade, record }));
  };

  const onContinue = (): void => {
    run.next();
    setContinued(true);
  };

  if (run.ended) {
    return (
      <DeckSummary
        answered={run.answered}
        total={run.total}
        records={run.answers}
        onAnother={onAnother}
        rankChanges={run.rankChanges}
        unlocked={unlocks.filter((u) => u.answer.deckId === run.record.id).flatMap((u) => u.levels)}
      />
    );
  }
  return (
    <>
      <h1>{mode === 'advanced' ? 'Advanced drill' : 'Focus drill'}</h1>
      <DeckProgress answered={run.answered} total={run.total} secondsLeft={run.secondsLeft} />
      <EndDeck onEnd={run.end} />
      <AdvancedCardView
        heading={null}
        card={shown}
        pick={pick}
        onAnswer={answer}
        guardAnswers={continued}
      />
      {pick !== undefined && (
        <AdvancedFeedback
          card={shown}
          pick={pick}
          grade={
            pick === TIME_OUT_ANSWER ? TIME_OUT_GRADE : gradeAdvanced(shown.spot, shown.hand, pick)
          }
          unlocked={unlocks.find((u) => u.answer === run.answers.at(-1))?.levels}
          onContinue={onContinue}
        />
      )}
    </>
  );
}

function AdvancedStream({
  seed,
  card,
  onAnswered,
}: Omit<AdvancedDrillProps, 'seeds'>): JSX.Element {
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
