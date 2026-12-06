"use client";

import { useState, type ReactNode } from "react";
import { LookupField } from "@/components/common/LookupField";
import styles from "./TestPatient.module.css";

export interface CodeRow {
  code: string;
  name: string;
}

export interface CodeRowsProps<T extends CodeRow> {
  /** Grid caption, e.g. "Diagnosis Data". */
  title: string;
  /** Header of the code column ("Code" / "Procedure"). */
  codeLabel: string;
  rows: T[];
  blank: T;
  onChange: (rows: T[]) => void;
  onLookup: (index: number) => void;
  lookupLabel: string;
  /** Extra columns after Name. */
  extra?: Array<{ key: string; label: ReactNode; width: string; render: (row: T, index: number) => ReactNode }>;
  /** Show the insert / move / remove row tools. */
  tools?: boolean;
  minRows?: number;
}

/** Editable code grid of the Test Case tab: Num, code with lookup, name, extra columns; a blank row to add to. */
export function CodeRows<T extends CodeRow>({
  title,
  codeLabel,
  rows,
  blank,
  onChange,
  onLookup,
  lookupLabel,
  extra = [],
  tools = false,
  minRows = 5,
}: CodeRowsProps<T>) {
  const [current, setCurrent] = useState(0);
  const shown = [...rows, blank];
  const fillers = Math.max(0, minRows - shown.length);
  const set = (i: number, patch: Partial<T>) => {
    const next = [...rows];
    if (i >= rows.length) next.push({ ...blank, ...patch });
    else next[i] = { ...next[i], ...patch };
    onChange(next.filter((r, k) => k < rows.length || r.code.trim()));
  };
  const move = (from: number, to: number) => {
    if (from < 0 || to < 0 || from >= rows.length || to >= rows.length) return;
    const next = [...rows];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
    setCurrent(to);
  };
  const hasRow = current < rows.length;

  return (
    <section className={styles.codeGrid} aria-label={title}>
      <p className={styles.gridTitle}>{title}</p>
      <table className={styles.table}>
        <colgroup>
          <col style={{ width: "48px" }} />
          <col style={{ width: "150px" }} />
          <col />
          {extra.map((c) => (
            <col key={c.key} style={{ width: c.width }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Num</th>
            <th scope="col">{codeLabel}</th>
            <th scope="col">Name</th>
            {extra.map((c) => (
              <th key={c.key} scope="col">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, i) => (
            <tr key={i} className={i === current ? styles.currentRow : undefined}>
              <td className={styles.num}>{i < rows.length ? i + 1 : ""}</td>
              <td>
                <LookupField
                  className={styles.codeField}
                  value={row.code}
                  maxLength={8}
                  aria-label={`${codeLabel} ${i + 1}`}
                  lookupLabel={lookupLabel}
                  onFocus={() => setCurrent(i)}
                  onLookup={() => {
                    setCurrent(i);
                    onLookup(i);
                  }}
                  onChange={(e) => set(i, { code: e.target.value.toUpperCase(), name: "" } as Partial<T>)}
                />
              </td>
              <td className={styles.name}>{row.name}</td>
              {extra.map((c) => (
                <td key={c.key}>{c.render(row, i)}</td>
              ))}
            </tr>
          ))}
          {Array.from({ length: fillers }, (_, k) => (
            <tr key={`f${k}`} aria-hidden="true">
              <td />
              <td />
              <td />
              {extra.map((c) => (
                <td key={c.key} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {tools ? (
        <div className={styles.tools} role="toolbar" aria-label={`${title} row tools`}>
          <button
            type="button"
            aria-label="Insert row"
            disabled={!hasRow}
            onClick={() => onChange([...rows.slice(0, current), { ...blank }, ...rows.slice(current)])}
          >
            +
          </button>
          <button type="button" aria-label="Move row up" disabled={!hasRow || current === 0} onClick={() => move(current, current - 1)}>
            ↑
          </button>
          <button
            type="button"
            aria-label="Move row down"
            disabled={!hasRow || current >= rows.length - 1}
            onClick={() => move(current, current + 1)}
          >
            ↓
          </button>
          <button
            type="button"
            aria-label="Remove row"
            disabled={!hasRow}
            onClick={() => {
              onChange(rows.filter((_, k) => k !== current));
              setCurrent(Math.max(0, current - 1));
            }}
          >
            ×
          </button>
        </div>
      ) : null}
    </section>
  );
}
