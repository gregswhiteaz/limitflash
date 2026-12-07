import type { JSX } from 'react';
import type { SpotId } from '../core/chart/chart';
import { chartGrid } from '../core/chart/chart-grid';
import { FULL_RING_CHART } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { spotText } from '../core/deck/deck-summary';

const RANKS = [...'AKQJT98765432'];

/** The 13×13 chart table for one spot: pairs on the diagonal, suited above, offsuit below. */
export function ChartGrid({
  spot,
  highlight,
  compact,
}: {
  spot: SpotId;
  /** This hand's cell is outlined and its spoken text ends ", your hand". */
  highlight?: HandClass;
  /** Letters only, 14 px rows (the Advanced feedback). */
  compact?: boolean;
}): JSX.Element {
  const rows = chartGrid(FULL_RING_CHART, spot);
  return (
    <table className={compact ? 'chart-grid chart-grid-compact' : 'chart-grid'}>
      <caption>{spotText(spot)}</caption>
      <thead>
        <tr>
          <td />
          {RANKS.map((rank) => (
            <th key={rank} scope="col">
              {rank}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={RANKS[r]}>
            <th scope="row">{RANKS[r]}</th>
            {row.map((cell) => (
              // The letter is hidden from assistive tech; the hidden text names the action in words.
              <td
                key={cell.hand}
                data-hand={cell.hand}
                data-action={cell.answer}
                data-borderline={cell.borderline || undefined}
                data-highlight={cell.hand === highlight || undefined}
              >
                <span className="chart-hand">{cell.hand}</span>{' '}
                <span className="chart-letter" aria-hidden="true">
                  {cell.borderline ? `${cell.letter}*` : cell.letter}
                </span>{' '}
                <span className="visually-hidden">
                  {cell.hand === highlight ? `${cell.text}, your hand` : cell.text}
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
