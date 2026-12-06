import type { Lesson } from './lesson';

// Tier names, chart actions and hand classes appear only through references (D-4).
const HAND_TIERS: Lesson = {
  id: 'lesson-1',
  number: 1,
  title: 'Hand tiers',
  pages: [
    [
      [
        'Every starting hand belongs to one of five tiers. A tier tells you, in one word, how much the chart likes a hand.',
      ],
      [
        'Tiers come straight from the chart. The earlier the seat from which the chart puts money in with a hand, the higher its tier.',
      ],
      [
        'Learn the five tiers and you know the shape of the whole chart before you learn a single seat. The next pages give each tier its one-line definition and an example.',
      ],
    ],
    [
      ['The top two tiers are the hands you are glad to play from any seat.'],
      [{ kind: 'definition', tier: 'premium' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: 'AKs', tier: 'premium' },
        '. These hands put in more money even after an early player has already opened.',
      ],
      [{ kind: 'definition', tier: 'strong' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: 'AQs', tier: 'strong' },
        '. In the first seat, with nobody in yet, the chart says ',
        { kind: 'action', seat: 'UTG', situation: 'unopened', hand: 'AQs', action: 'raise' },
        '.',
      ],
    ],
    [
      ['The middle tiers need help from your seat or from the players already in.'],
      [{ kind: 'definition', tier: 'playable' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: 'A9s', tier: 'playable' },
        '. Once you reach the middle seats the chart opens it: ',
        { kind: 'action', seat: 'HJ', situation: 'unopened', hand: 'A9s', action: 'raise' },
        '.',
      ],
      [{ kind: 'definition', tier: 'speculative' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: '76s', tier: 'speculative' },
        '. It wants a cheap look at the flop from a good seat: ',
        { kind: 'action', seat: 'BTN', situation: 'limpers', hand: '76s', action: 'call' },
        '.',
      ],
    ],
    [
      ['The bottom tier holds every hand left over.'],
      [{ kind: 'definition', tier: 'trash' }, '.'],
      [
        'For example, ',
        { kind: 'tier', hand: '72o', tier: 'trash' },
        '. In the first seat, as in every other, the chart says ',
        { kind: 'action', seat: 'UTG', situation: 'unopened', hand: '72o', action: 'fold' },
        '.',
      ],
      [
        'To sum up: the five tiers run from the top of the chart to the bottom, and the earlier a hand can enter the pot, the higher its tier. In the Basic drill you name the tier of a dealt hand.',
      ],
    ],
  ],
};

export const LESSONS: readonly Lesson[] = [HAND_TIERS];
