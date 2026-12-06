import { useState, type JSX } from 'react';
import { dealAdvancedCard, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { actionLine } from '../core/prior-action/action-line';
import { clockSeed, createRandom } from '../core/random/random';
import { PlayingCard } from './cards/PlayingCard';
import { TableDiagram } from './TableDiagram';

export function AdvancedCardView({ card }: { readonly card: DealtAdvancedCard }): JSX.Element {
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
    </>
  );
}

export interface AdvancedDrillProps {
  /** Test hook; the route uses clockSeed(), read once per mount. */
  readonly seed?: number;
}

export function AdvancedDrill({ seed }: AdvancedDrillProps): JSX.Element {
  // One card per screen open; the next card comes with the answers (TASK-5.10).
  const [card] = useState(() => dealAdvancedCard(createRandom(seed ?? clockSeed())));
  return <AdvancedCardView card={card} />;
}
