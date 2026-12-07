import type { ChartAction, Seat } from '../chart/chart';
import type { HandClass } from '../chart/hand-class';
import type { ActionExample, Lesson, SeatReference } from './lesson';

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
        'Tiers come straight from the chart. Hands the chart opens from the first seat sit in the top two tiers, and hands it plays only from late seats or behind other players sit lower.',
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
        '. In a middle seat the chart opens it: ',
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
        '. In the first seat the chart says ',
        { kind: 'action', seat: 'UTG', situation: 'unopened', hand: '72o', action: 'fold' },
        '.',
      ],
      [
        'To sum up: the five tiers run from the top of the chart to the bottom, and hands the chart opens from earlier seats tend to sit in higher tiers. In the Basic drill you name the tier of a dealt hand.',
      ],
    ],
  ],
};

const S = (seat: Seat): SeatReference => ({ kind: 'seat', seat });
const unopened = (hand: HandClass, seat: Seat, action: ChartAction): ActionExample => ({
  kind: 'action',
  seat,
  situation: 'unopened',
  hand,
  action,
});

const POSITION: Lesson = {
  id: 'lesson-2',
  number: 2,
  title: 'Position and seat groups',
  pages: [
    [
      [
        'Where you sit changes which hands you play. Seats after yours act after you in every betting round, so the later you sit, the more you see before you decide and the fewer players are left to act behind you.',
      ],
      [
        'That is why the same hand can be worth playing from one seat and not from the one before it. With nobody in yet, the chart says ',
        unopened('A8o', 'HJ', 'fold'),
        ', but one seat later it says ',
        unopened('A8o', 'CO', 'raise'),
        '.',
      ],
    ],
    [
      [
        'The table has nine seats. Before the flop they act in this order, and each seat belongs to one of four groups: ',
        S('UTG'),
        ', ',
        S('UTG+1'),
        ', ',
        S('MP'),
        ', ',
        S('LJ'),
        ', ',
        S('HJ'),
        ', ',
        S('CO'),
        ', ',
        S('BTN'),
        ', ',
        S('SB'),
        ' and ',
        S('BB'),
        '.',
      ],
      [
        'Early seats act first and Middle seats next. Late seats act last before the blinds. The two Blinds put in forced bets before the cards are dealt.',
      ],
      ['Every Advanced card names your seat this way, for example ', S('CO'), '.'],
    ],
    [
      [
        'From the Early seats up to eight players still act behind you, so the chart keeps its list of hands short. Hands that look fine elsewhere wait for a better seat: ',
        unopened('T9s', 'UTG', 'fold'),
        '.',
      ],
      [
        'In the Middle seats the list grows with each seat, and the same hand comes in: ',
        unopened('T9s', 'MP', 'raise'),
        '.',
      ],
      [
        'Offsuit hands join later than suited ones: ',
        unopened('QJo', 'LJ', 'fold'),
        ', but ',
        unopened('QJo', 'HJ', 'raise'),
        '.',
      ],
    ],
    [
      [
        'The Late seats open the most hands. Only the blinds are left behind the button, so the chart opens far more there: ',
        unopened('K2s', 'BTN', 'raise'),
        ', while ',
        unopened('K2s', 'CO', 'fold'),
        '.',
      ],
      [
        'The Blinds already have chips in the pot, but they act first after the flop, and that costs them. Even with nobody in yet, the small blind passes on some hands the button opens: ',
        unopened('K5s', 'SB', 'fold'),
        '.',
      ],
      [
        'To sum up: the later your group, the more hands the chart plays. Lesson 3 shows what to do when every seat before yours has stayed out.',
      ],
    ],
  ],
};

const FOLDED_TO_YOU: Lesson = {
  id: 'lesson-3',
  number: 3,
  title: 'Folded to you',
  pages: [
    [
      [
        'When every player before you has let their hand go, nobody has put chips in yet and the pot is unopened. The first player to come in sets the price for everyone after.',
      ],
      [
        'On an Advanced card the line above your answers tells you when nobody before you has come in. In the first seat there is nobody before you at all.',
      ],
      ['Here the chart gives each hand one of three answers, and which one depends on your seat.'],
    ],
    [
      [
        'From ',
        S('UTG'),
        ' only the best hands come in. Eight players act behind you, and any of them may hold something better.',
      ],
      ['The best suited hands make the list: ', unopened('QJs', 'UTG', 'raise'), '.'],
      [
        'Most offsuit hands wait for a later seat: ',
        unopened('KJo', 'UTG', 'fold'),
        '. One seat later the list is only a little longer: ',
        unopened('AJo', 'UTG+1', 'raise'),
        '.',
      ],
    ],
    [
      ['Each seat further round adds hands, because fewer players are left to act behind you.'],
      [
        'In a Middle seat: ',
        unopened('KJo', 'LJ', 'raise'),
        '. In a Late seat: ',
        unopened('A8o', 'CO', 'raise'),
        ', and from the button even ',
        unopened('65s', 'BTN', 'raise'),
        '.',
      ],
      [
        'The button opens the widest range of all, since only the two blinds can still act after you.',
      ],
    ],
    [
      [
        'In the ',
        S('SB'),
        ' only the ',
        S('BB'),
        ' is left. Half a bet is in already, so some hands just complete rather than come in for a full bet: ',
        unopened('76s', 'SB', 'call'),
        '.',
      ],
      ['Other hands are best left alone even here: ', unopened('A4o', 'SB', 'fold'), '.'],
      ['Hands no seat plays stay out everywhere: ', unopened('72o', 'BTN', 'fold'), '.'],
      [
        'To sum up: when nobody has come in, start from the short Early list and add hands with each later seat. The practice cards that follow are all in this spot.',
      ],
    ],
  ],
};

export const LESSONS: readonly Lesson[] = [HAND_TIERS, POSITION, FOLDED_TO_YOU];
