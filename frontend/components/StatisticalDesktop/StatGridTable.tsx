"use client";

import { useEffect, useRef } from "react";
import type { StatGrid, StatSelection } from "./types";
import styles from "./StatisticalDesktop.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");

export interface StatGridTableProps {
  grid: StatGrid;
  heading: string;
  selection: StatSelection;
  onSelect: (sel: StatSelection) => void;
}

/** Dimension × period grid with Range Total column and Total row; cells and row headings select. */
export function StatGridTable({ grid, heading, selection, onSelect }: StatGridTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The grid opens scrolled to its newest columns, with the first visible day column starting
    // right at the sticky row heading (never a partial, headerless column beside it).
    const el = scrollRef.current;
    if (!el) return;
    const head = el.querySelector<HTMLElement>("thead th");
    const headWidth = head?.offsetWidth ?? 0;
    el.style.scrollPaddingLeft = `${headWidth}px`;
    const max = el.scrollWidth - el.clientWidth;
    const starts = Array.from(el.querySelectorAll<HTMLElement>(`thead .${styles.colHead}`)).map((c) => c.offsetLeft - headWidth);
    const target = starts.filter((x) => x <= max + 0.5).pop() ?? 0;
    el.scrollLeft = Math.max(0, target);
  }, [grid.columns.length, grid.range_thru]);

  const isRow = (key: string | null) => selection.row === key && selection.bucket === null;
  const isCell = (key: string | null, bucket: string) => selection.row === key && selection.bucket === bucket;
  const cellClass = (key: string | null, bucket: string) =>
    [styles.cell, isRow(key) || isCell(key, bucket) ? styles.selectedCell : ""].filter(Boolean).join(" ");

  const cell = (key: string | null, bucket: string, label: string, value: number) => (
    <td key={bucket} className={cellClass(key, bucket)}>
      <button
        type="button"
        className={styles.cellButton}
        aria-label={`${label} ${grid.columns.find((c) => c.key === bucket)?.label ?? bucket}: ${fmt(value)}`}
        aria-pressed={isCell(key, bucket)}
        onClick={() => onSelect({ row: key, bucket })}
      >
        {fmt(value)}
      </button>
    </td>
  );

  const rowHead = (key: string | null, label: string) => (
    <th scope="row" className={[styles.rowHead, isRow(key) ? styles.selectedCell : ""].filter(Boolean).join(" ")}>
      <button
        type="button"
        className={styles.cellButton}
        title={label}
        aria-pressed={isRow(key)}
        onClick={() => onSelect({ row: key, bucket: null })}
      >
        {label}
      </button>
    </th>
  );

  return (
    <div className={styles.gridFrame}>
      <div className={styles.gridScroll} ref={scrollRef}>
        <table className={styles.grid}>
          <thead>
            <tr>
              <th scope="col" className={styles.rowHead}>
                {heading}
              </th>
              {grid.columns.map((c) => (
                <th key={c.key} scope="col" className={styles.colHead}>
                  {c.label}
                </th>
              ))}
              <th scope="col" className={styles.totalHead}>
                Range Total
              </th>
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((r) => (
              <tr key={r.key}>
                {rowHead(r.key, r.label)}
                {grid.columns.map((c, i) => cell(r.key, c.key, r.label, r.counts[i] ?? 0))}
                <td className={`${styles.cell} ${styles.totalCell} ${isRow(r.key) ? styles.selectedCell : ""}`}>{fmt(r.total)}</td>
              </tr>
            ))}
            <tr className={styles.totalRow}>
              {rowHead(null, "Total")}
              {grid.columns.map((c, i) => cell(null, c.key, "Total", grid.totals[i] ?? 0))}
              <td className={`${styles.cell} ${styles.totalCell}`}>{fmt(grid.grand_total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {grid.rows.length === 0 ? <p className={styles.empty}>There are no statistics to show for the selected criteria</p> : null}
    </div>
  );
}
