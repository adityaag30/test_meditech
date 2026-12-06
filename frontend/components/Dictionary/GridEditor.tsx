"use client";

import { useId, useState, type CSSProperties } from "react";
import useSWR from "swr";
import { LookupField } from "@/components/common/LookupField";
import { dictionaryKeys, type DictionaryInfo } from "@/lib/dictionaries/api";
import type { GridLookupDef, RecordGridDef } from "@/lib/dictionaries/types";
import { fetcher } from "@/lib/fetcher";
import { EntryLookup } from "./EntryLookup";
import styles from "./Dictionary.module.css";
import editorStyles from "./GridEditor.module.css";

const ROW_H = 21;

export interface GridEditorProps {
  grid: RecordGridDef;
  rows: string[][];
  onChange: (rows: string[][]) => void;
}

/**
 * Edit mode of an `editable` grid (Field Map value map, Type list, value ranges): every cell is typed,
 * a lookup column's arrow opens its dictionary's lookup, + inserts a row above the current one and
 * × deletes the current row. Rows are written to the entry on Save.
 */
export function GridEditor({ grid, rows, onChange }: GridEditorProps) {
  const baseId = useId();
  const titleId = useId();
  const [current, setCurrent] = useState(0);
  const [lookupCell, setLookupCell] = useState<{ row: number; col: number } | null>(null);
  const width = grid.columns.length;
  const shown = Math.max(grid.rows, rows.length + 1);
  const total = grid.columns.reduce((sum, c) => sum + c.width, 0);
  const label = grid.title ?? grid.columns[0]?.label ?? "";

  const cell = (r: number, c: number) => rows[r]?.[c] ?? "";
  const setCell = (r: number, c: number, value: string) => {
    const next = rows.map((row) => [...row]);
    while (next.length <= r) next.push(Array.from({ length: width }, () => ""));
    const row = next[r];
    while (row.length < width) row.push("");
    row[c] = value;
    onChange(next);
  };
  const insertRow = () => {
    const at = Math.min(current, rows.length);
    const next = rows.map((row) => [...row]);
    next.splice(
      at,
      0,
      Array.from({ length: width }, () => ""),
    );
    onChange(next);
  };
  const deleteRow = () => {
    if (current >= rows.length) return;
    onChange(rows.filter((_, i) => i !== current));
  };
  const lookupDef: GridLookupDef | undefined = lookupCell ? grid.columns[lookupCell.col]?.lookup : undefined;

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

  return (
    <div className={styles.recordGridTitled} style={outer}>
      {grid.title ? (
        <p id={titleId} className={styles.recordGridTitle}>
          {grid.title}
        </p>
      ) : null}
      <div
        className={`${styles.recordGrid} ${grid.plainHeader ? styles.plainHeader : ""} scroll-rail`}
        style={{ maxHeight: `${(grid.rows + 1) * ROW_H + 2}px` }}>
        <table aria-labelledby={grid.title ? titleId : undefined} aria-label={grid.title ? undefined : label}>
          <colgroup>
            {grid.columns.map((c) => (
              <col key={c.label} style={{ width: `${(c.width / total) * 100}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {grid.columns.map((c) => (
                <th key={c.label} scope="col">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: shown }, (_, r) => (
              <tr key={r}>
                {grid.columns.map((c, j) => {
                  const id = `${baseId}-${r}-${j}`;
                  const name = `${c.label} row ${r + 1}`;
                  return (
                    <td key={c.label} className={editorStyles.cell}>
                      {c.lookup ? (
                        <LookupField
                          id={id}
                          aria-label={name}
                          lookupLabel={`Look up ${c.label} row ${r + 1}`}
                          className={editorStyles.lookupCell}
                          value={cell(r, j)}
                          maxLength={255}
                          onFocus={() => setCurrent(r)}
                          onChange={(e) => setCell(r, j, e.target.value)}
                          onLookup={() => {
                            setCurrent(r);
                            setLookupCell({ row: r, col: j });
                          }}
                        />
                      ) : (
                        <input
                          id={id}
                          aria-label={name}
                          className={editorStyles.input}
                          value={cell(r, j)}
                          maxLength={255}
                          autoComplete="off"
                          onFocus={() => setCurrent(r)}
                          onChange={(e) => setCell(r, j, e.target.value)}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {grid.rowTools ? (
        <div className={styles.rowTools}>
          <button type="button" className={styles.rowTool} aria-label={`Insert ${label} row`} onClick={insertRow}>
            +
          </button>
          <button
            type="button"
            className={styles.rowTool}
            aria-label={`Delete ${label} row`}
            disabled={current >= rows.length}
            onClick={deleteRow}
          >
            ×
          </button>
        </div>
      ) : null}
      {lookupDef ? (
        <CellLookup
          def={lookupDef}
          onClose={() => setLookupCell(null)}
          onPick={(mnemonic) => {
            if (lookupCell) setCell(lookupCell.row, lookupCell.col, mnemonic);
            setLookupCell(null);
          }}
        />
      ) : null}
    </div>
  );
}

/** The looked-up dictionary's lookup, titled as that dictionary names it. */
function CellLookup({
  def,
  onClose,
  onPick,
}: {
  def: GridLookupDef;
  onClose: () => void;
  onPick: (m: string) => void;
}) {
  const { data: info } = useSWR<DictionaryInfo | undefined>(
    dictionaryKeys.info(def.dictionary),
    fetcher<DictionaryInfo>,
  );
  return (
    <EntryLookup
      open
      slug={def.dictionary}
      title={info?.lookup_title ?? ""}
      version={null}
      override={def.lookup}
      onClose={onClose}
      onConfirm={(rows) => {
        if (rows[0]) onPick(rows[0].mnemonic);
        else onClose();
      }}
    />
  );
}

/** Rows typed in an editable grid, without the blank rows (saved as the attribute's value). */
export function filledRows(value: unknown): string[][] {
  if (!Array.isArray(value)) return [];
  return value
    .map((row) => (Array.isArray(row) ? row.map((c) => String(c ?? "")) : [String(row ?? "")]))
    .filter((row) => row.some((c) => c.trim() !== ""));
}
