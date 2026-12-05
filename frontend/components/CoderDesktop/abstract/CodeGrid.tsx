"use client";

import { useId, type CSSProperties } from "react";
import { LookupField } from "@/components/common/LookupField";
import styles from "./Abstract.module.css";

export type CellKind = "text" | "lookup" | "readonly" | "check";

export interface CodeGridColumn<R> {
  label: string;
  /** Relative width (the reference's column width at 1920 px). */
  width: number;
  kind: CellKind;
  get: (row: R) => string | boolean;
  set?: (row: R, value: string | boolean) => R;
  /** Opens the column's lookup for a row (`lookup` cells; F9 / Alt+Down too). */
  onLookup?: (row: number) => void;
  /** Called when a typed value is left (resolves a code's name). */
  onCommit?: (row: number, value: string) => void;
  required?: boolean;
  /** The lookup cell shows the picked value and is filled only through its lookup. */
  pickOnly?: boolean;
  maxLength?: number;
  align?: "center";
}

export type RowTools = "full" | "basic" | "none";

export interface CodeGridProps<R> {
  /** Accessible name of the grid (its caption when it has one). */
  label: string;
  /** Caption bar above the column headers. */
  title?: string;
  columns: CodeGridColumn<R>[];
  rows: R[];
  onChange: (rows: R[]) => void;
  blank: () => R;
  /** Visible rows before the grid scrolls. */
  visibleRows: number;
  current: number;
  onCurrent: (row: number) => void;
  /** Leading read-only "Num" column. */
  numbered?: boolean;
  tools?: RowTools;
  /** Column headers as plain text above the cells (no blue header band). */
  plainHeader?: boolean;
  className?: string;
}

const ROW_H = 20;

function move<R>(rows: R[], from: number, to: number): R[] {
  const next = [...rows];
  const [r] = next.splice(from, 1);
  next.splice(to, 0, r);
  return next;
}

/**
 * Editable grid of an abstract screen: every cell typed in place, lookup cells with an arrow, check
 * boxes, one blank row at the end for a new line, and the + → ↑ ↓ × row tools under it.
 */
export function CodeGrid<R>({
  label,
  title,
  columns,
  rows,
  onChange,
  blank,
  visibleRows,
  current,
  onCurrent,
  numbered = false,
  tools = "basic",
  plainHeader = false,
  className,
}: CodeGridProps<R>) {
  const baseId = useId();
  const titleId = useId();
  const shown = Math.max(visibleRows, rows.length + 1);
  const total = columns.reduce((s, c) => s + c.width, 0) + (numbered ? 60 : 0);

  const update = (r: number, col: CodeGridColumn<R>, value: string | boolean) => {
    if (!col.set) return;
    if (r >= rows.length) {
      if (value === "" || value === false) return;
      onChange([...rows, col.set(blank(), value)]);
      return;
    }
    onChange(rows.map((row, i) => (i === r && col.set ? col.set(row, value) : row)));
  };

  const at = Math.min(current, rows.length);
  const toolButtons = (
    <div className={styles.rowTools}>
      <button type="button" className={styles.rowTool} aria-label={`Insert ${label} row`} onClick={() => {
        const next = [...rows];
        next.splice(at, 0, blank());
        onChange(next);
      }}>
        +
      </button>
      {tools === "full" ? (
        <>
          <button type="button" className={styles.rowTool} aria-label={`Insert ${label} row after`}
            disabled={current >= rows.length}
            onClick={() => {
              const next = [...rows];
              next.splice(at + 1, 0, blank());
              onChange(next);
              onCurrent(at + 1);
            }}>
            →
          </button>
          <button type="button" className={styles.rowTool} aria-label={`Move ${label} row up`}
            disabled={current === 0 || current >= rows.length}
            onClick={() => {
              onChange(move(rows, current, current - 1));
              onCurrent(current - 1);
            }}>
            ↑
          </button>
          <button type="button" className={styles.rowTool} aria-label={`Move ${label} row down`}
            disabled={current >= rows.length - 1}
            onClick={() => {
              onChange(move(rows, current, current + 1));
              onCurrent(current + 1);
            }}>
            ↓
          </button>
        </>
      ) : null}
      <button type="button" className={styles.rowTool} aria-label={`Delete ${label} row`}
        disabled={current >= rows.length}
        onClick={() => {
          onChange(rows.filter((_, i) => i !== current));
          onCurrent(Math.max(0, Math.min(current, rows.length - 2)));
        }}>
        ×
      </button>
    </div>
  );

  return (
    <div className={[styles.codeGrid, className].filter(Boolean).join(" ")}>
      {title ? (
        <p id={titleId} className={styles.gridCaption}>
          {title}
        </p>
      ) : null}
      <div
        className={styles.gridScroll}
        style={{ maxHeight: `${(visibleRows + 1) * (ROW_H + 1) + 2}px` } as CSSProperties}
      >
        <table aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : label}>
          <colgroup>
            {numbered ? <col style={{ width: `${(60 / total) * 100}%` }} /> : null}
            {columns.map((c) => (
              <col key={c.label} style={{ width: `${(c.width / total) * 100}%` }} />
            ))}
          </colgroup>
          <thead className={plainHeader ? styles.plainHead : undefined}>
            <tr>
              {numbered ? <th scope="col">Num</th> : null}
              {columns.map((c) => (
                <th key={c.label} scope="col">
                  {c.required ? "* " : ""}
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: shown }, (_, r) => {
              const row = r < rows.length ? rows[r] : null;
              const active = r === current;
              return (
                <tr key={r} className={active ? styles.currentRow : undefined}>
                  {numbered ? <td className={styles.numCell}>{row ? r + 1 : ""}</td> : null}
                  {columns.map((c, j) => {
                    const id = `${baseId}-${r}-${j}`;
                    const name = `${c.label} row ${r + 1}`;
                    const value = row ? c.get(row) : c.kind === "check" ? false : "";
                    if (c.kind === "check") {
                      return (
                        <td key={c.label} className={styles.checkCell}>
                          <input
                            type="checkbox"
                            aria-label={name}
                            checked={Boolean(value)}
                            disabled={!row || !c.set}
                            onFocus={() => onCurrent(r)}
                            onChange={(e) => update(r, c, e.target.checked)}
                          />
                        </td>
                      );
                    }
                    if (c.kind === "readonly" || (!c.set && !c.onLookup)) {
                      return (
                        <td key={c.label} className={styles.readonlyCell}>
                          {String(value)}
                        </td>
                      );
                    }
                    return (
                      <td key={c.label} className={styles.editCell}>
                        {c.kind === "lookup" ? (
                          <LookupField
                            id={id}
                            aria-label={name}
                            lookupLabel={`Look up ${c.label} row ${r + 1}`}
                            className={styles.lookupCell}
                            value={String(value)}
                            readOnly={c.pickOnly}
                            maxLength={c.maxLength ?? 16}
                            onFocus={() => onCurrent(r)}
                            onChange={(e) => update(r, c, e.target.value.toUpperCase())}
                            onBlur={(e) => c.onCommit?.(r, e.target.value)}
                            onLookup={() => {
                              onCurrent(r);
                              c.onLookup?.(r);
                            }}
                          />
                        ) : (
                          <input
                            id={id}
                            aria-label={name}
                            className={styles.cellInput}
                            value={String(value)}
                            maxLength={c.maxLength ?? 80}
                            autoComplete="off"
                            onFocus={() => onCurrent(r)}
                            onChange={(e) => update(r, c, e.target.value)}
                            onBlur={(e) => c.onCommit?.(r, e.target.value)}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {tools !== "none" ? toolButtons : null}
    </div>
  );
}
