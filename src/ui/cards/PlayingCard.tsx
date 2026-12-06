// Ported from TLH Trainer's PlayingCard (limitholdem/src/ui/cards/PlayingCard.tsx), face only, two-colour.
import type { JSX } from 'react';
import { cardRank, cardSuit, formatCard, type Card } from '../../core/cards/cards';
import {
  CARD_HEIGHT,
  CARD_RADIUS,
  CARD_WIDTH,
  FACE_BORDER,
  FACE_FILL,
  RANK_GLYPHS,
  RANK_LABELS,
  RANK_ORIGIN,
  RANK_STROKE_WIDTH,
  SUIT_COLOURS,
  SUIT_END,
  SUIT_HEIGHT,
  SUIT_NAMES,
  SUIT_SYMBOLS,
  cardLabel,
  cardText,
  type RankLabel,
  type SuitName,
} from './card-art';

export interface CardProps {
  readonly card: Card;
}

const VIEW_BOX = `0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`;

/** The drawn face only: TLH's SVG, aria-hidden. Used inside PlayingCard and by the snapshot test. */
export function CardFace({ card }: CardProps): JSX.Element {
  formatCard(card);
  // formatCard has validated the card, so every index is in range.
  const label = RANK_LABELS[cardRank(card)] as RankLabel;
  const suitIndex = cardSuit(card);
  const suit = SUIT_NAMES[suitIndex] as SuitName;
  const colour = SUIT_COLOURS[suitIndex];
  const symbol = SUIT_SYMBOLS[suit];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={CARD_WIDTH}
      height={CARD_HEIGHT}
      viewBox={VIEW_BOX}
      aria-hidden="true"
      focusable="false"
      data-part="face"
    >
      <rect
        x={0.5}
        y={0.5}
        width={CARD_WIDTH - 1}
        height={CARD_HEIGHT - 1}
        rx={CARD_RADIUS}
        fill={FACE_FILL}
        stroke={FACE_BORDER}
        strokeWidth={1}
      />
      <g
        data-part="rank"
        data-rank={label}
        transform={`translate(${RANK_ORIGIN.x} ${RANK_ORIGIN.y})`}
        fill="none"
        stroke={colour}
        strokeWidth={RANK_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={RANK_GLYPHS[label].d} />
      </g>
      <g
        data-part="suit"
        data-suit={suit}
        transform={`translate(${SUIT_END.x - symbol.width} ${SUIT_END.y - SUIT_HEIGHT})`}
        fill={colour}
      >
        <path d={symbol.d} />
      </g>
    </svg>
  );
}

/** What screens show: the labelled card. The hidden text is a plain-text fallback (A-1). */
export function PlayingCard({ card }: CardProps): JSX.Element {
  const code = formatCard(card);
  return (
    <span className="playing-card" role="img" aria-label={cardLabel(card)} data-card={code}>
      <CardFace card={card} />
      <span className="visually-hidden">{cardText(card)}</span>
    </span>
  );
}
