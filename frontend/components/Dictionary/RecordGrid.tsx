"use client";

import { useId, useState, type CSSProperties } from "react";
import type { AttributeValue } from "@/lib/dictionaries/api";
import type { RecordGridDef } from "@/lib/dictionaries/types";
import styles from "./Dictionary.module.css";

const ROW_H = 21;

/** Rows of a list attribute: a string per row, or one string per column. */
function toRows(value: AttributeValue | undefined): string[][] {
  if (!Array.isArray(value)) return [];
  return value.map((row) => (Array.isArray(row) ? row : [row]));
}

export interface RecordGridProps {
  grid: RecordGridDef;
  value: AttributeValue | undefined;
  /** Edit mode (columns with an `editIndex` show that cell instead). */
  editing?: boolean;
  /** Picked row, when the caller tracks it (master grid of linked grids). */
  picked?: number | null;
  onPick?: (row: number) => void;
}

/** A Main-tab grid of a list attribute (e.g. SubClasses, ICD-10 Groupings), scrolling past `rows`. */
export function RecordGrid({ grid, value, editing = false, picked: pickedProp, onPick }: RecordGridProps) {
  const titleId = useId();
  const baseId = useId();
  const [pickedState, setPicked] = useState<number | null>(null);
  const rows = toRows(value);
  const picked =
    pickedProp !== undefined ? pickedProp : (pickedState ?? (grid.firstRowCurrent && rows.length ? 0 : null));
  const pick = (i: number) => (onPick ? onPick(i) : setPicked(i));
  const cellOf = (cells: string[], j: number) => {
    const c = grid.columns[j];
    return cells[(editing ? c.editIndex : undefined) ?? c.index ?? j] ?? "";
  };
  const filler = Math.max(0, grid.rows - rows.length);
  const total = grid.columns.reduce((sum, c) => sum + c.width, 0);
  const maxHeight = `${(grid.rows + 1) * ROW_H + 2}px`;
  const outer = {
    ...(grid.maxWidth ? { maxWidth: `${grid.maxWidth}px` } : {}),
    ...(grid.indent
      ? {
          marginLeft: `min(${grid.indent}px, 2vw)`,
          width: `calc(100% - min(${grid.indent}px, 2vw))`,
        }
      : {}),
    ...(grid.gap !== undefined ? { marginTop: `${grid.gap}px` } : {}),
  } as CSSProperties;
  const wrapped = Boolean(grid.title || grid.rowTools);
  const rowClass = (i: number) => (picked === i ? styles.gridPicked : undefined);
  const table = (
    <div
      className={`${styles.recordGrid} ${grid.plainHeader ? styles.plainHeader : ""} scroll-rail`}
      style={wrapped ? { maxHeight } : { ...outer, maxHeight }}
    >
      <table aria-labelledby={grid.title ? titleId : undefined}>
        <colgroup>
          {grid.numbered ? <col style={{ width: "22px" }} /> : null}
          {grid.columns.map((c) => (
            <col key={c.label} style={{ width: `${(c.width / total) * 100}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {grid.numbered ? (
              <th scope="col">
                <span className="visually-hidden">Row</span>
              </th>
            ) : null}
            {grid.columns.map((c) => (
              <th key={c.label} scope="col" style={grid.boldHeader ? { fontWeight: 700 } : undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={`${cells.join("|")}-${i}`} className={rowClass(i)}>
              {grid.numbered ? <td className={styles.gridRowNumber}>{i + 1}</td> : null}
              {grid.columns.map((c, j) => (
                <td
                  key={c.label}
                  className={c.check ? styles.gridCheckCell : undefined}
                  style={c.swatch ? swatchStyle(cellOf(cells, j)) : undefined}
                >
                  {c.check ? (
                    cellOf(cells, j) === "Y" ? (
                      <>
                        <span aria-hidden="true">✓</span>
                        <span className="visually-hidden">Yes</span>
                      </>
                    ) : null
                  ) : c.radios ? (
                    <RadioCell
                      name={`${baseId}-${i}`}
                      label={`${c.label} ${cellOf(cells, 0)}`}
                      options={c.radios}
                      value={cellOf(cells, j)}
                    />
                  ) : grid.selectable && j === 0 ? (
                    <button
                      type="button"
                      className={styles.gridRowButton}
                      aria-pressed={picked === i}
                      onClick={() => pick(i)}
                    >
                      {cellOf(cells, j)}
                    </button>
                  ) : grid.currentFirst && i === 0 && j === 0 && cellOf(cells, j) ? (
                    <span className={styles.gridSelectedText}>{cellOf(cells, j)}</span>
                  ) : (
                    cellOf(cells, j)
                  )}
                </td>
              ))}
            </tr>
          ))}
          {Array.from({ length: filler }, (_, i) => (
            <tr key={`empty-${i}`} aria-hidden="true">
              {grid.numbered ? <td /> : null}
              {grid.columns.map((c) => (
                <td key={c.label}>
                  {c.radios && editing ? (
                    <span className={styles.radioCell}>
                      {c.radios.map((o) => (
                        <span key={o} className={styles.radioCellItem}>
                          <span className={styles.radioGlyph} />
                          {o}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  if (!wrapped) return table;
  return (
    <div className={styles.recordGridTitled} style={outer}>
      {grid.title ? (
        <p id={titleId} className={styles.recordGridTitle}>
          {grid.title}
        </p>
      ) : null}
      {table}
      {grid.rowTools ? <RowTools label={grid.columns[0]?.label ?? ""} /> : null}
    </div>
  );
}

/** Colours a style cell may name (Color Scheme Fg / Bkg Style), as the product paints them. */
const SWATCHES: Record<string, string> = {
  yellow: "#e8e81c",
  red: "#d23c3c",
  green: "#3fae4a",
  blue: "#3a6fd0",
  orange: "#ef9a2c",
  purple: "#8a4fc0",
  pink: "#ef8fc0",
  white: "#ffffff",
  black: "#000000",
  gray: "#9aa0a6",
};

function swatchStyle(value: string): CSSProperties | undefined {
  const colour = SWATCHES[value.trim().toLowerCase()];
  if (!colour) return undefined;
  const dark = ["red", "blue", "purple", "black", "green"].includes(value.trim().toLowerCase());
  return { background: colour, color: dark ? "#ffffff" : "#000000" };
}

/** The + / × buttons under a multiple (rows are added and removed in the product's row editor). */
function RowTools({ label }: { label: string }) {
  return (
    <div className={styles.rowTools}>
      <button type="button" className={styles.rowTool} aria-label={`Insert ${label} row`} disabled>
        +
      </button>
      <button type="button" className={styles.rowTool} aria-label={`Delete ${label} row`} disabled>
        ×
      </button>
    </div>
  );
}

/** A cell holding one of a few values, drawn as a read-only radio set (Body Button Access). */
function RadioCell({ name, label, options, value }: { name: string; label: string; options: string[]; value: string }) {
  return (
    <span className={styles.radioCell} role="radiogroup" aria-label={label} aria-readonly="true">
      {options.map((o) => (
        <label key={o} className={styles.radioCellItem}>
          <input
            type="radio"
            name={name}
            className={styles.checkInput}
            checked={value === o}
            readOnly
            onClick={(e) => e.preventDefault()}
          />
          {o}
        </label>
      ))}
    </span>
  );
}
