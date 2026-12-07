import { useState, type JSX, type KeyboardEvent } from 'react';
import type { SpotId } from '../core/chart/chart';
import { chartGrid } from '../core/chart/chart-grid';
import { FULL_RING_CHART } from '../core/chart/full-ring';
import { handClassAt, type HandClass } from '../core/chart/hand-class';
import { spotText } from '../core/deck/deck-summary';

export const RANKS = [...'AKQJT98765432'];
const LAST = RANKS.length - 1;

/** The cell a grid key moves to from (row, col), or null for any other key (WAI-ARIA grid pattern). */
function moveTo(e: KeyboardEvent, row: number, col: number): [number, number] | null {
  switch (e.key) {
    case 'ArrowUp':
      return [Math.max(row - 1, 0), col];
    case 'ArrowDown':
      return [Math.min(row + 1, LAST), col];
    case 'ArrowLeft':
      return [row, Math.max(col - 1, 0)];
    case 'ArrowRight':
      return [row, Math.min(col + 1, LAST)];
    case 'Home':
      return e.ctrlKey ? [0, 0] : [row, 0];
    case 'End':
      return e.ctrlKey ? [LAST, LAST] : [row, LAST];
    default:
      return null;
  }
}

/** The rank header row shared by the chart and tier grids. */
export function GridHead(): JSX.Element {
  return (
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
  );
}

/**
 * The 13×13 chart table for one spot: pairs on the diagonal, suited above, offsuit below. With `onSelect` it is a
 * roving-tabindex grid: one tab stop, arrows/Home/End move focus, and a click, Enter or Space selects a cell.
 */
export function ChartGrid({
  spot,
  highlight,
  compact,
  selected,
  onSelect,
}: {
  spot: SpotId;
  /** This hand's cell is outlined and its spoken text ends ", your hand". */
  highlight?: HandClass;
  /** Letters only, 14 px rows (the Advanced feedback). */
  compact?: boolean;
  /** The selected hand's cell is marked aria-selected (selectable grid only). */
  selected?: HandClass;
  /** Makes the cells selectable; without it the grid has no role, tab stop or handlers. */
  onSelect?: (hand: HandClass) => void;
}): JSX.Element {
  const rows = chartGrid(FULL_RING_CHART, spot);
  const [active, setActive] = useState<HandClass>(selected ?? 'AA');

  const select = (hand: HandClass) => {
    setActive(hand);
    onSelect?.(hand);
  };

  const onKeyDown = (
    e: KeyboardEvent<HTMLTableCellElement>,
    hand: HandClass,
    row: number,
    col: number,
  ) => {
    // Leave modified keys to the browser (Alt/Cmd+Arrow = back/forward); only Ctrl+Home/End are grid keys.
    if (e.altKey || e.metaKey || (e.ctrlKey && e.key !== 'Home' && e.key !== 'End')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(hand);
      return;
    }
    const next = moveTo(e, row, col);
    if (!next) return;
    e.preventDefault();
    const target = handClassAt(...next);
    setActive(target);
    e.currentTarget
      .closest('tbody')
      ?.querySelector<HTMLElement>(`td[data-hand="${target}"]`)
      ?.focus();
  };

  return (
    <table
      className={compact ? 'chart-grid chart-grid-compact' : 'chart-grid'}
      role={onSelect ? 'grid' : undefined}
    >
      <caption>{spotText(spot)}</caption>
      <GridHead />
      <tbody>
        {rows.map((row, r) => (
          <tr key={RANKS[r]}>
            <th scope="row">{RANKS[r]}</th>
            {row.map((cell, c) => (
              // The letter is hidden from assistive tech; the hidden text names the action in words.
              <td
                key={cell.hand}
                data-hand={cell.hand}
                data-action={cell.answer}
                data-borderline={cell.borderline || undefined}
                data-highlight={cell.hand === highlight || undefined}
                {...(onSelect && {
                  role: 'gridcell',
                  tabIndex: cell.hand === active ? 0 : -1,
                  'aria-selected': cell.hand === selected,
                  onClick: () => select(cell.hand),
                  onFocus: () => setActive(cell.hand),
                  onKeyDown: (e: KeyboardEvent<HTMLTableCellElement>) =>
                    onKeyDown(e, cell.hand, r, c),
                })}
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
