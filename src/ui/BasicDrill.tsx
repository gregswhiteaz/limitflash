import { useState, type JSX } from 'react';
import { cardRank, cardSuit, formatCard, type Card } from '../core/cards/cards';
import { HAND_CLASSES, type HandClass } from '../core/chart/hand-class';
import { dealRandomBasicCard } from '../core/deal/basic-deal';
import { gradeBasic, type Grade } from '../core/grade/grade';
import { clockSeed, createRandom } from '../core/random/random';
import { TIER_NAMES, TIERS, type Tier } from '../core/tier/tier';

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

function gradeText({ grade, major }: Grade): string {
  if (grade === 'correct') return 'Correct';
  if (grade === 'acceptable') return 'Acceptable';
  return major ? 'Wrong — Major' : 'Wrong';
}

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
  const [deal] = useState(() =>
    dealRandomBasicCard(createRandom(seed ?? clockSeed()), hands ?? HAND_CLASSES),
  );
  const [pick, setPick] = useState<Tier | undefined>();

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
        <p role="status">{gradeText(gradeBasic(deal.hand, pick))}</p>
      )}
    </>
  );
}
