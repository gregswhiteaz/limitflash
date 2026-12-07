import { useState, type JSX } from 'react';
import type { HandClass } from '../core/chart/hand-class';
import { BASIC_CARD_SET, dealRandomBasicCard, type BasicCard } from '../core/deal/basic-deal';
import { gradeBasic } from '../core/grade/grade';
import { clockSeed, createRandom } from '../core/random/random';
import { basicReason } from '../core/reason/reason';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { PlayingCard } from './cards/PlayingCard';
import { Feedback } from './Feedback';

export interface BasicDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. */
  readonly seed?: number;
  /** Test hook; the route deals from all 169 classes. */
  readonly hands?: readonly HandClass[];
}

export function BasicDrill({ seed, hands }: BasicDrillProps): JSX.Element {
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
  /** undefined until answered; then Feedback replaces the tier answers. */
  readonly pick?: Tier;
  readonly onAnswer: (tier: Tier) => void;
  readonly onContinue: () => void;
}

/** Hole cards, then the five tier answers or (once picked) the Basic feedback. No heading. */
export function BasicCardView({
  card,
  pick,
  onAnswer,
  onContinue,
}: BasicCardViewProps): JSX.Element {
  return (
    <>
      <ul className="hole-cards" aria-label="Hole cards">
        {card.cards.map((c) => (
          <li key={c}>
            <PlayingCard card={c} />
          </li>
        ))}
      </ul>
      {pick === undefined ? (
        <div className="tier-answers" role="group" aria-labelledby="basic-prompt">
          <p id="basic-prompt">Which tier is this hand?</p>
          {TIERS.map((tier) => (
            <button key={tier} type="button" onClick={() => onAnswer(tier)}>
              {TIER_NAMES[tier]}
            </button>
          ))}
        </div>
      ) : (
        <Feedback
          grade={gradeBasic(card.hand, pick)}
          lines={[
            { label: 'Your pick', value: TIER_NAMES[pick] },
            { label: "Hand's tier", value: TIER_NAMES[tierOf(card.hand)] },
          ]}
          reason={basicReason(card.hand)}
          onContinue={onContinue}
        />
      )}
    </>
  );
}
