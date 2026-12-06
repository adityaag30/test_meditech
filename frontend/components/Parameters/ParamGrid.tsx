"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./Parameters.module.css";

export interface GridColumn {
  label: string;
  /** CSS width of the column, e.g. "60%" or "90px". */
  width?: string;
  required?: boolean;
  center?: boolean;
  /** Draws the (?) field-help marker before the label. */
  help?: boolean;
}

export interface ParamGridProps {
  /** Caption above the header row ("Include Registration Types"); also the grid's accessible name. */
  title?: string;
  /** Accessible name when the grid has no title. */
  label?: string;
  columns: GridColumn[];
  /** Cells of each row. */
  rows: ReactNode[][];
  /** Rows the box shows before it scrolls (empty rows fill the rest). */
  visibleRows?: number;
  /** Width of the box at 1920 px. */
  width?: number;
  selected?: number | null;
  /** Rows are picked with a button in their first cell (view mode). */
  onSelect?: (index: number) => void;
  /** + / × tools under the grid (edit mode); omitted handlers draw the tool greyed. */
  tools?: { onAdd?: () => void; onRemove?: () => void };
  /** Hides the header row (lists whose title is the only caption). */
  hideHeader?: boolean;
  /** Draws the title as a bold blue bar on top of the header row ("Grouping Types from Patient Class"). */
  titleBar?: boolean;
  /** Always draws the vertical scroll column with its arrows, even when the rows fit. */
  scrollRail?: boolean;
}

const ROW_H = 21;

/** Bordered list box / grid of a parameter screen: blue header cells, grey rows, fixed visible height. */
export function ParamGrid({
  title,
  label,
  columns,
  rows,
  visibleRows = 3,
  width,
  selected = null,
  onSelect,
  tools,
  hideHeader = false,
  titleBar = false,
  scrollRail = false,
}: ParamGridProps) {
  const titleId = useId();
  const fillers = Math.max(0, visibleRows - rows.length);
  const style = { width: width ? `min(100%, ${width}px)` : undefined } as CSSProperties;
  const header = hideHeader ? 0 : ROW_H;
  return (
    <div className={styles.grid} style={style}>
      {title ? (
        <p id={titleId} className={titleBar ? styles.gridTitleBar : styles.gridTitle}>
          {title}
        </p>
      ) : null}
      <div
        className={`${styles.gridScroll}${scrollRail ? " scroll-rail" : ""}`}
        style={{ maxHeight: `${header + visibleRows * ROW_H + 2}px` }}
      >
        <table aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : label}>
          <colgroup>
            {columns.map((c) => (
              <col key={c.label} style={c.width ? { width: c.width } : undefined} />
            ))}
          </colgroup>
          {hideHeader ? null : (
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c.label} scope="col">
                    {c.required ? <span aria-hidden="true">* </span> : null}
                    {c.help ? <span className={styles.helpMark} aria-hidden="true" /> : null}
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((cells, i) => (
              <tr key={i} className={selected === i ? styles.selected : undefined}>
                {cells.map((cell, j) => (
                  <td key={j} className={columns[j]?.center ? styles.center : undefined}>
                    {j === 0 && onSelect ? (
                      <button
                        type="button"
                        className={styles.cellButton}
                        aria-pressed={selected === i}
                        onClick={() => onSelect(i)}
                      >
                        {cell}
                      </button>
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {Array.from({ length: fillers }, (_, i) => (
              <tr key={`filler-${i}`} aria-hidden="true">
                {columns.map((c) => (
                  <td key={c.label} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tools ? (
        <div className={styles.tools}>
          <button
            type="button"
            className={styles.toolButton}
            aria-label={`Add to ${title ?? label ?? "list"}`}
            disabled={!tools.onAdd}
            onClick={tools.onAdd}
          >
            +
          </button>
          <button
            type="button"
            className={styles.toolButton}
            aria-label={`Remove from ${title ?? label ?? "list"}`}
            disabled={!tools.onRemove}
            onClick={tools.onRemove}
          >
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}
