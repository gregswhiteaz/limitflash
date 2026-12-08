import { useContext, useEffect, useRef, useState, type JSX, type RefObject } from 'react';
import type { HandClass } from '../core/chart/hand-class';
import { BASIC_CARD_SET, dealRandomBasicCard, type BasicCard } from '../core/deal/basic-deal';
import { buildBasicDeck, type BasicDeckCard } from '../core/deck/deck';
import type { ResumableDeck } from '../core/deck/resume';
import { gradeBasic } from '../core/grade/grade';
import { clockSeed, createRandom, nextAppSeed } from '../core/random/random';
import { basicReason } from '../core/reason/reason';
import { buildAnswerRecord, TIME_OUT_ANSWER, TIME_OUT_GRADE } from '../core/record/answer-record';
import type { DeckSize } from '../core/settings/settings';
import { TIER_NAMES, TIERS, tierNumber, tierOf, type Tier } from '../core/tier/tier';
import { PlayingCard } from './cards/PlayingCard';
import type { Clock } from './countdown';
import { useDeckRun } from './deck-run';
import { DeckProgress, DeckSummary, EndDeck } from './deck-view';
import { DiscardGate } from './DiscardDeck';
import { Feedback, TIME_UP_TEXT } from './Feedback';
import { hasCommandModifier } from './keys';
import { StoredProgressContext } from './stored-progress';
import { isGuardedTap, useTapGuard } from './tap-guard';
import { TierGrid } from './TierGrid';

export interface BasicDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. */
  readonly seed?: number;
  /** Test hook; the route deals from all 169 classes. */
  readonly hands?: readonly HandClass[];
  /** Test hook for deck mode: called once per deck; default nextAppSeed. */
  readonly seeds?: () => number;
  /** Test hook for deck mode (TASK-7.5 Q-2); wins over Settings; the route deals the Settings deck size. */
  readonly deckSize?: DeckSize;
  /** Deck mode: the stored deck the screen's first deck continues (TASK-7.6). */
  readonly resume?: BasicResume;
  /** Test hook for deck mode (TASK-10.4 A-6): the answer countdown's clock. */
  readonly clock?: Clock;
}

type BasicResume = Extract<ResumableDeck, { readonly mode: 'basic' }>;
type BasicPick = Tier | typeof TIME_OUT_ANSWER;

/** With `seed` or `hands` (test hooks): the seeded one-card stream, storing nothing. Otherwise (the route): a
 *  stored deck of the Settings deck size (TASK-7.15 D-5, TASK-7.13). */
export function BasicDrill({
  seed,
  hands,
  seeds = nextAppSeed,
  deckSize,
  resume,
  clock,
}: BasicDrillProps): JSX.Element {
  return seed !== undefined || hands !== undefined ? (
    <BasicStream seed={seed} hands={hands} />
  ) : (
    <BasicDecks seeds={seeds} deckSize={deckSize} resume={resume} clock={clock} />
  );
}

/** Consecutive decks of one screen: "Another deck" remounts the deck on the shared write chain (TASK-7.4 D-3, D-4). */
function BasicDecks({
  seeds,
  deckSize,
  resume,
  clock,
}: {
  readonly seeds: () => number;
  readonly deckSize?: DeckSize;
  readonly resume?: BasicResume;
  readonly clock?: Clock;
}): JSX.Element {
  const [deckNo, setDeckNo] = useState(0);
  const chain = useRef(Promise.resolve());
  return (
    <DiscardGate resumed={resume !== undefined} chain={chain}>
      {(discarded) => (
        <BasicDeck
          key={deckNo}
          seeds={seeds}
          deckSize={deckSize}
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

function BasicDeck({
  seeds,
  deckSize,
  resume,
  guardFirst,
  chain,
  clock,
  onAnother,
}: {
  readonly seeds: () => number;
  readonly deckSize?: DeckSize;
  readonly resume?: BasicResume;
  /** Guard card 1's answers against the tap on "Yes, discard it" (TASK-7.9 A-4). */
  readonly guardFirst: boolean;
  readonly chain: RefObject<Promise<void>>;
  readonly clock?: Clock;
  readonly onAnother: () => void;
}): JSX.Element {
  const { schedules } = useContext(StoredProgressContext);
  const run = useDeckRun<BasicDeckCard, BasicPick>({
    mode: 'basic',
    build: (seed, now, size) => buildBasicDeck({ size, schedules, now, seed }),
    seeds,
    deckSize,
    chain,
    resume,
    onTimeOut: () => onPick(TIME_OUT_ANSWER),
    clock,
  });
  const { card } = run;

  /** Answers the shown card with `pick`, or as timed out (REQ-008.1). */
  const onPick = (pick: BasicPick): void => {
    const record = buildAnswerRecord({
      mode: 'basic',
      hand: card.hand,
      cards: card.cards,
      spot: null,
      answer: pick === TIME_OUT_ANSWER ? null : pick,
      answerMs: run.elapsed(),
      answeredAt: Date.now(),
      deckId: run.record.id,
      lessonId: null,
      retry: run.retry,
    });
    run.answer(pick, record);
  };

  if (run.ended) {
    return (
      <DeckSummary
        answered={run.answered}
        total={run.total}
        records={run.answers}
        onAnother={onAnother}
        rankChanges={run.rankChanges}
      />
    );
  }
  return (
    <>
      <h1>Basic drill</h1>
      <DeckProgress answered={run.answered} total={run.total} secondsLeft={run.secondsLeft} />
      <EndDeck onEnd={run.end} />
      <BasicCardView
        card={card}
        pick={run.pick}
        guardFirstCard={guardFirst}
        onAnswer={onPick}
        onContinue={run.next}
      />
    </>
  );
}

function BasicStream({ seed, hands }: Omit<BasicDrillProps, 'seeds'>): JSX.Element {
  // One stream per screen open; each Continue deals the next card from it.
  const [drill, setDrill] = useState(() => {
    const random = createRandom(seed ?? clockSeed());
    return { random, card: dealRandomBasicCard(random, hands ?? BASIC_CARD_SET) };
  });
  const [pick, setPick] = useState<Tier | undefined>();
  const deal = drill.card;

  // Deals in the event handler, never in a state updater (StrictMode calls updaters twice).
  const onContinue = (): void => {
    const card = dealRandomBasicCard(drill.random, hands ?? BASIC_CARD_SET);
    setDrill({ random: drill.random, card });
    setPick(undefined);
  };

  return (
    <>
      <h1>Basic drill</h1>
      <BasicCardView card={deal} pick={pick} onAnswer={setPick} onContinue={onContinue} />
    </>
  );
}

export interface BasicCardViewProps {
  readonly card: BasicCard;
  /** undefined until answered; then Feedback replaces the tier answers. TIME_OUT_ANSWER when the timer ran out. */
  readonly pick?: Tier | typeof TIME_OUT_ANSWER;
  /** Guard card 1's answers against the tap that opened it. */
  readonly guardFirstCard?: boolean;
  readonly onAnswer: (tier: Tier) => void;
  readonly onContinue: () => void;
}

/** Hole cards, then the five tier answers or (once picked, hole cards hidden) the Basic feedback and tier grid. No
 *  heading. */
export function BasicCardView({
  card,
  pick,
  guardFirstCard,
  onAnswer,
  onContinue,
}: BasicCardViewProps): JSX.Element {
  // After the first Continue, every new card's answers start guarded (a double-click on Continue).
  const [continued, setContinued] = useState(false);
  const continueAndGuard = (): void => {
    setContinued(true);
    onContinue();
  };
  const timedOut = pick === TIME_OUT_ANSWER;
  return (
    <>
      <ul className="hole-cards" aria-label="Hole cards" hidden={pick !== undefined}>
        {card.cards.map((c) => (
          <li key={c}>
            <PlayingCard card={c} />
          </li>
        ))}
      </ul>
      {pick === undefined ? (
        <TierAnswers guarded={continued || guardFirstCard === true} onAnswer={onAnswer} />
      ) : (
        <>
          <Feedback
            grade={timedOut ? TIME_OUT_GRADE : gradeBasic(card.hand, pick)}
            lines={[
              { label: 'Your pick', value: timedOut ? TIME_UP_TEXT : TIER_NAMES[pick] },
              { label: "Hand's tier", value: TIER_NAMES[tierOf(card.hand)] },
            ]}
            reason={basicReason(card.hand)}
            onContinue={continueAndGuard}
          />
          <TierGrid highlight={card.hand} compact />
        </>
      )}
    </>
  );
}

function TierAnswers({
  guarded,
  onAnswer,
}: {
  readonly guarded: boolean;
  readonly onAnswer: (tier: Tier) => void;
}): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useTapGuard(ref, guarded);
  useEffect(() => {
    // Keys 1 to 5 pick a tier; a held key or a browser shortcut (Ctrl, Cmd or Alt) never does.
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.repeat || event.isComposing || hasCommandModifier(event)) return;
      const tier = TIERS.find((t) => String(tierNumber(t)) === event.key);
      if (tier === undefined) return;
      event.preventDefault();
      onAnswer(tier);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onAnswer]);
  return (
    <div ref={ref} className="tier-answers" role="group" aria-labelledby="basic-prompt">
      <p id="basic-prompt">Which tier is this hand?</p>
      {TIERS.map((tier) => {
        const shortcut = String(tierNumber(tier));
        return (
          // The digit badge is drawn by CSS from data-shortcut, so the name and text stay the tier name.
          <button
            key={tier}
            type="button"
            aria-label={TIER_NAMES[tier]}
            aria-keyshortcuts={shortcut}
            data-shortcut={shortcut}
            onClick={(event) => {
              if (!isGuardedTap(event)) onAnswer(tier);
            }}
          >
            {TIER_NAMES[tier]}
          </button>
        );
      })}
    </div>
  );
}
