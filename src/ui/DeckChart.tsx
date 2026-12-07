import type { JSX } from 'react';
import { formatPercent } from '../core/accuracy/accuracy';
import type { DeckChart as DeckChartData } from '../core/deck/deck-history';

// TASK-9.5 Q-1, A-5: a 320 × 160 viewBox; the plot spans x 40..312 and y 8 (100%)..136 (0%).
const LEFT = 40;
const WIDTH = 272;
const TOP = 8;
const HEIGHT = 128;
const GRID = [
  { label: '100%', y: TOP },
  { label: '50%', y: TOP + HEIGHT / 2 },
  { label: '0%', y: TOP + HEIGHT },
];

const tenth = (v: number): number => Math.round(v * 10) / 10;

/** The accuracy of the last finished decks as a line chart (hidden from screen readers) and a visually hidden table
 *  of the same points; the empty text when no deck has a point. */
export function DeckChart({ chart }: { readonly chart: DeckChartData }): JSX.Element {
  if (chart.points.length === 0) {
    return <p data-part="deck-chart-empty">Finish a deck to see its accuracy here.</p>;
  }
  const xy = chart.points.map(({ slot, accuracy }) => ({
    x: tenth(chart.slots === 1 ? LEFT + WIDTH / 2 : LEFT + (slot * WIDTH) / (chart.slots - 1)),
    // answered > 0, so ratio is a number.
    y: tenth(TOP + (1 - (accuracy.ratio ?? 0)) * HEIGHT),
  }));
  return (
    <>
      <svg
        className="deck-chart"
        data-part="deck-chart"
        viewBox="0 0 320 160"
        aria-hidden="true"
        focusable="false"
      >
        {GRID.map(({ label, y }) => (
          <g key={label}>
            <line x1={LEFT} x2={LEFT + WIDTH} y1={y} y2={y} stroke="var(--border)" />
            <text x={34} y={y + 4} textAnchor="end" fontSize={11} fill="currentColor">
              {label}
            </text>
          </g>
        ))}
        <text x={LEFT + WIDTH / 2} y={154} textAnchor="middle" fontSize={11} fill="currentColor">
          Oldest to newest
        </text>
        {xy.length >= 2 && (
          <polyline
            points={xy.map(({ x, y }) => `${String(x)},${String(y)}`).join(' ')}
            fill="none"
            stroke="var(--chart-line)"
            strokeWidth={2}
          />
        )}
        {xy.map(({ x, y }, i) => (
          <circle key={chart.points[i]?.deckId} cx={x} cy={y} r={3} fill="var(--chart-line)" />
        ))}
      </svg>
      <div className="deck-points">
        <table className="visually-hidden" data-part="deck-points">
          <caption>Accuracy of your last finished decks, oldest first</caption>
          <thead>
            <tr>
              <th scope="col">Deck</th>
              <th scope="col">Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {chart.points.map((p, i) => (
              <tr key={p.deckId}>
                <th scope="row">Deck {i + 1}</th>
                <td>{formatPercent(p.accuracy)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
