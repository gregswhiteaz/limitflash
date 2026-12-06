import { expect, it } from 'vitest';
import { ACTIVITIES, ROUTES, routeTableErrors } from './routes';
import { SEVEN_STUB_ROUTES } from './stub-routes';

const LABELS = [
  'Learn',
  'Basic drill',
  'Advanced drill',
  'Focus drill',
  'Chart',
  'Progress',
  'Settings',
];

const basic = { id: 'basic', label: 'Basic drill', path: '/basic', order: 2 } as const;

it('the app route table registers only REQ-010.1 activities', () => {
  expect(routeTableErrors(ROUTES)).toEqual([]);
  expect(routeTableErrors(SEVEN_STUB_ROUTES)).toEqual([]);
});

it('routeTableErrors names an entry that is not a REQ-010.1 activity', () => {
  const table = [
    ...ROUTES.map(({ id, label, path, order }) => ({ id, label, path, order })),
    { id: 'poker', label: 'Poker', path: '/poker', order: 8 } as const,
  ];
  const before = structuredClone(table);

  expect(routeTableErrors(table)).toEqual(['Route "poker" (/poker) is not a REQ-010.1 activity']);
  expect(table).toEqual(before);
});

it('routeTableErrors names a wrong label or order and duplicate ids or paths', () => {
  const cases: [string, Parameters<typeof routeTableErrors>[0], string[]][] = [
    ['empty table', [], []],
    [
      'wrong label and order',
      [{ id: 'chart', label: 'Charts', path: '/chart', order: 4 }],
      [
        'Route "chart" has label "Charts"; REQ-010.1 names it "Chart"',
        'Route "chart" has order 4; REQ-010.1 puts it at 5',
      ],
    ],
    ['duplicate id', [basic, { ...basic }], ['Route "basic" is registered more than once']],
    [
      'duplicate path',
      [basic, { id: 'chart', label: 'Chart', path: '/basic', order: 5 }],
      ['Route "chart" uses path "/basic", already used by "basic"'],
    ],
  ];

  for (const [name, table, expected] of cases) {
    const before = structuredClone(table);

    expect(routeTableErrors(table), name).toEqual(expected);
    expect(table, name).toEqual(before);
  }
});

it('ACTIVITIES lists the REQ-010.1 activities in Home order', () => {
  expect(ACTIVITIES.map((a) => a.label)).toEqual(LABELS);
  expect(ACTIVITIES.map((a) => a.id)).toEqual([
    'learn',
    'basic',
    'advanced',
    'focus',
    'chart',
    'progress',
    'settings',
  ]);
});
