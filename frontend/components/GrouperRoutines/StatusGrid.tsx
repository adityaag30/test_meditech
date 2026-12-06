"use client";

import { useId, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import styles from "./StatusGrid.module.css";

export interface StatusColumn<T> {
  key: string;
  label: ReactNode;
  /** Column width (table-layout fixed), e.g. "18%" or "88px". */
  width: string;
  align?: "start" | "end" | "center";
  render: (row: T) => ReactNode;
}

export interface StatusGridProps<T> {
  /** Accessible name of the grid (also the visible caption unless `title` is given). */
  label: string;
  /** Centred caption in the blue title band; omit for a grid without a band. */
  title?: ReactNode;
  columns: StatusColumn<T>[];
  rows: T[];
  getKey: (row: T, index: number) => string;
  /** Striped filler rows drawn up to this count, as the product's fixed-height grids do. */
  minRows?: number;
  /** Rows shown before the grid scrolls. */
  maxRows?: number;
  /** Selected (green) row; rows are keyboard-selectable when `onSelect` is given. */
  selected?: number | null;
  onSelect?: (index: number) => void;
  /** Extra class per row (indented step rows). */
  rowClassName?: (row: T) => string | undefined;
  className?: string;
  /** With no rows, the first (empty) row still carries the green cursor, as the product draws it. */
  cursorOnEmpty?: boolean;
}

const ROW_H = 19;

/** Read-only job / load grid of the status screens: blue title band, blue headers, striped rows. */
export function StatusGrid<T>({
  label,
  title,
  columns,
  rows,
  getKey,
  minRows = 1,
  maxRows = 5,
  selected = null,
  onSelect,
  rowClassName,
  className,
  cursorOnEmpty = false,
}: StatusGridProps<T>) {
  const titleId = useId();
  const rowRefs = useRef<Array<HTMLTableRowElement | null>>([]);
  const style = { "--grid-max-h": `${(maxRows + 1) * ROW_H + 2}px` } as CSSProperties;
  const fillers = Math.max(0, minRows - rows.length);
  const selectable = Boolean(onSelect);
  const focusIndex = selected ?? 0;

  const onKeyDown = (e: KeyboardEvent<HTMLTableRowElement>, index: number) => {
    if (!onSelect) return;
    let next = index;
    if (e.key === "ArrowDown") next = Math.min(rows.length - 1, index + 1);
    else if (e.key === "ArrowUp") next = Math.max(0, index - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = rows.length - 1;
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(index);
      return;
    } else return;
    e.preventDefault();
    onSelect(next);
    rowRefs.current[next]?.focus();
  };

  return (
    <div className={[styles.panel, className].filter(Boolean).join(" ")} style={style}>
      {title ? (
        <p id={titleId} className={styles.title}>
          {title}
        </p>
      ) : null}
      <div className={styles.scroll}>
        <table
          className={styles.table}
          role={selectable ? "grid" : undefined}
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : label}
        >
          <colgroup>
            {columns.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr className={styles.headRow}>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={styles.head}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const cls = [styles.row, selected === i ? styles.selected : "", rowClassName?.(row) ?? ""]
                .filter(Boolean)
                .join(" ");
              const cells = columns.map((c) => (
                <td key={c.key} className={[styles.cell, c.align ? styles[c.align] : ""].join(" ")}>
                  {c.render(row)}
                </td>
              ));
              return selectable ? (
                <tr
                  key={getKey(row, i)}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  className={cls}
                  aria-selected={selected === i}
                  tabIndex={i === focusIndex ? 0 : -1}
                  onClick={() => onSelect?.(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                >
                  {cells}
                </tr>
              ) : (
                <tr key={getKey(row, i)} className={cls}>
                  {cells}
                </tr>
              );
            })}
            {Array.from({ length: fillers }, (_, i) => (
              <tr
                key={`filler-${i}`}
                className={[styles.row, cursorOnEmpty && !rows.length && i === 0 ? styles.selected : ""].join(" ")}
                aria-hidden="true"
              >
                {columns.map((c) => (
                  <td key={c.key} className={styles.cell} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
