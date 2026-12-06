import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { formatCard } from '../../core/cards/cards';
import {
  RANK_GLYPHS,
  RANK_LABELS,
  SUIT_COLOURS,
  SUIT_NAMES,
  SUIT_SYMBOLS,
  cardLabel,
  cardText,
} from './card-art';
import { CardFace, PlayingCard } from './PlayingCard';

const CARDS = Array.from({ length: 52 }, (_, card) => card);
const INVALID = [52, -1, 1.5, NaN];

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

function attr(name: string, value: string): string {
  return `${name}="${value}"`;
}

it('every card has its spoken name and a text fallback', () => {
  const examples: [number, string, string][] = [
    [51, 'Ace of spades', 'A♠'],
    [46, 'King of hearts', 'K♥'],
    [34, 'Ten of hearts', '10♥'],
    [0, 'Two of clubs', '2♣'],
  ];
  for (const [card, label, text] of examples) {
    expect(cardLabel(card), formatCard(card)).toBe(label);
    expect(cardText(card), formatCard(card)).toBe(text);
  }

  const labels = CARDS.map((card) => cardLabel(card));
  expect(new Set(labels).size).toBe(52);
  for (const card of CARDS) {
    const code = formatCard(card);
    expect(cardLabel(card), code).toMatch(
      /^(Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Jack|Queen|King|Ace) of (clubs|diamonds|hearts|spades)$/,
    );
    expect(cardText(card), code).toMatch(/^(10|[2-9JQKA])[♣♦♥♠]$/);
  }

  for (const card of INVALID) {
    const error = new RangeError(`Invalid card: ${String(card)}`);
    expect(() => cardLabel(card), String(card)).toThrow(error);
    expect(() => cardText(card), String(card)).toThrow(error);
  }
});

it('PlayingCard draws every card with a corner rank glyph and suit symbol and no image', () => {
  for (const card of CARDS) {
    const code = formatCard(card);
    const markup = renderToStaticMarkup(<PlayingCard card={card} />);
    const rank = RANK_LABELS[card >> 2] ?? '';
    const suit = SUIT_NAMES[card & 3] ?? 'clubs';
    const colour = SUIT_COLOURS[card & 3] ?? '';
    const symbol = SUIT_SYMBOLS[suit];
    const glyph = RANK_GLYPHS[rank as keyof typeof RANK_GLYPHS];

    expect(count(markup, 'role="img"'), code).toBe(1);
    expect(markup, code).toMatch(
      new RegExp(
        `^<span class="playing-card" role="img" ${attr('aria-label', cardLabel(card))} ${attr('data-card', code)}>`,
      ),
    );
    expect(count(markup, '<svg'), code).toBe(1);
    expect(markup, code).toMatch(/<svg [^>]*aria-hidden="true"[^>]*>/);
    expect(markup, code).toMatch(/<svg [^>]*viewBox="0 0 60 84"[^>]*>/);

    expect(count(markup, 'data-part="rank"'), code).toBe(1);
    const rankGroup = /<g data-part="rank"[^>]*>(.*?)<\/g>/.exec(markup);
    expect(rankGroup?.[0], code).toContain(attr('data-rank', rank));
    expect(rankGroup?.[0], code).toContain('transform="translate(6 6)"');
    expect(rankGroup?.[0], code).toContain(attr('stroke', colour));
    expect(rankGroup?.[1], code).toBe(`<path d="${glyph.d}"></path>`);

    expect(count(markup, 'data-part="suit"'), code).toBe(1);
    const suitGroup = /<g data-part="suit"[^>]*>(.*?)<\/g>/.exec(markup);
    expect(suitGroup?.[0], code).toContain(attr('data-suit', suit));
    expect(suitGroup?.[0], code).toContain(`transform="translate(${54 - symbol.width} 48)"`);
    expect(suitGroup?.[0], code).toContain(attr('fill', colour));
    expect(suitGroup?.[1], code).toBe(`<path d="${symbol.d}"></path>`);

    expect(markup, code).toContain(`<span class="visually-hidden">${cardText(card)}</span>`);
    for (const banned of ['<img', '<image', 'href=', 'url(', '<text']) {
      expect(markup, `${code} ${banned}`).not.toContain(banned);
    }
  }

  const as = renderToStaticMarkup(<PlayingCard card={51} />);
  expect(as).toContain('data-rank="A"');
  expect(as).toContain('data-suit="spades"');
  expect(as).toContain('translate(26 48)');
  expect(as).toContain('#111111');
  const kh = renderToStaticMarkup(<PlayingCard card={46} />);
  expect(kh).toContain('data-rank="K"');
  expect(kh).toContain('data-suit="hearts"');
  expect(kh).toContain('translate(24 48)');
  expect(kh).toContain('#B42318');

  expect(() => renderToStaticMarkup(<PlayingCard card={52} />)).toThrow(
    new RangeError('Invalid card: 52'),
  );
});

it('the As Kh hole cards match the approved snapshot', async () => {
  const image =
    '<svg xmlns="http://www.w3.org/2000/svg" width="132" height="84" viewBox="0 0 132 84">' +
    '<g transform="translate(0 0)">' +
    renderToStaticMarkup(<CardFace card={51} />) +
    '</g>' +
    '<g transform="translate(72 0)">' +
    renderToStaticMarkup(<CardFace card={46} />) +
    '</g></svg>\n';
  await expect(image).toMatchFileSnapshot('./__snapshots__/hole-cards-As-Kh.svg');
});
