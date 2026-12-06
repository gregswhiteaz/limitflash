import { useState, type JSX } from 'react';
import { cardRank, cardSuit, formatCard, type Card } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { BASIC_CARD_SET, dealRandomBasicCard } from '../core/deal/basic-deal';
import { gradeBasic } from '../core/grade/grade';
import { clockSeed, createRandom } from '../core/random/random';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { Feedback } from './Feedback';

export interface BasicDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. */
  readonly seed?: number;
  /** Test hook; the route deals from all 169 classes. */
  readonly hands?: readonly HandClass[];
}

// Index = Rank (2 … A) or Suit (clubs, diamonds, hearts, spades), as in src/core/cards/cards.ts.
const RANK_LABELS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const RANK_NAMES = [
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Jack',
  'Queen',
  'King',
  'Ace',
];
const SUIT_NAMES = ['clubs', 'diamonds', 'hearts', 'spades'];
const SUIT_SYMBOLS = ['♣', '♦', '♥', '♠'];

function HoleCard({ card }: { readonly card: Card }): JSX.Element {
  const rank = cardRank(card);
  const suit = cardSuit(card);
  return (
    <span
      role="img"
      aria-label={`${RANK_NAMES[rank]} of ${SUIT_NAMES[suit]}`}
      data-card={formatCard(card)}
    >
      {`${RANK_LABELS[rank]}${SUIT_SYMBOLS[suit]}`}
    </span>
  );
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
      <ul className="hole-cards" aria-label="Hole cards">
        {deal.cards.map((card) => (
          <li key={card}>
            <HoleCard card={card} />
          </li>
        ))}
      </ul>
      {pick === undefined ? (
        <div className="tier-answers" role="group" aria-labelledby="basic-prompt">
          <p id="basic-prompt">Which tier is this hand?</p>
          {TIERS.map((tier) => (
            <button key={tier} type="button" onClick={() => setPick(tier)}>
              {TIER_NAMES[tier]}
            </button>
          ))}
        </div>
      ) : (
        <Feedback
          grade={gradeBasic(deal.hand, pick)}
          lines={[
            { label: 'Your pick', value: TIER_NAMES[pick] },
            { label: "Hand's tier", value: TIER_NAMES[tierOf(deal.hand)] },
          ]}
          onContinue={onContinue}
        />
      )}
    </>
  );
}
