"use client";

import { useEffect, useId, useState } from "react";
import { DateModal } from "@/components/common/DateModal";
import { LookupField } from "@/components/common/LookupField";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import { DictionaryEntryLookup } from "./DictionaryEntryLookup";
import type { ChartDocumentRow } from "./types";
import styles from "./ReportPrompt.module.css";

export const CHART_GRID_ROWS = 5;

type Column = keyof ChartDocumentRow;

const COLUMNS: Array<{ key: Column; label: string; open: string }> = [
  { key: "database", label: "Database", open: "" },
  { key: "from_date", label: "From Date", open: "BEGINNING" },
  { key: "thru_date", label: "Thru Date", open: "END" },
];

function display(column: Column, value: string): string {
  return column !== "database" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDateOnly(value) : value;
}

export interface ChartDocumentGridProps {
  rows: ChartDocumentRow[];
  onChange: (rows: ChartDocumentRow[]) => void;
  onError: (message: string) => void;
}

/** Database / From Date / Thru Date grid of the Chart Document Error Report. */
export function ChartDocumentGrid({ rows, onChange, onError }: ChartDocumentGridProps) {
  const id = useId();
  const [lookup, setLookup] = useState<{ row: number; search: string } | null>(null);
  const [picking, setPicking] = useState<{ row: number; column: Column } | null>(null);
  // Only the column being edited carries the required "*" in its header.
  const [activeColumn, setActiveColumn] = useState<Column>("database");

  const set = (row: number, column: Column, value: string) =>
    onChange(rows.map((r, i) => (i === row ? { ...r, [column]: value } : r)));

  return (
    <div className={styles.gridGroup}>
      <div className={styles.grid} role="grid" aria-labelledby={`${id}-caption`}>
        <span id={`${id}-caption`} className={styles.srOnly}>
          Databases and date ranges
        </span>
        <div role="row" className={styles.gridRow}>
          {COLUMNS.map((c) => (
            <span key={c.key} role="columnheader" id={`${id}-${c.key}`} className={styles.gridHead}>
              <span className={styles.required} aria-hidden="true">
                {c.key === activeColumn ? "*" : ""}
              </span>
              {c.label}
            </span>
          ))}
          <span aria-hidden="true" />
        </div>
        {rows.map((r, i) => (
          <div key={i} role="row" className={styles.gridRow}>
            {COLUMNS.map((c) => (
              <span key={c.key} role="gridcell">
                <GridCell
                  label={`${c.label} row ${i + 1}`}
                  value={display(c.key, r[c.key])}
                  openValue={c.open}
                  date={c.key !== "database"}
                  onFocusCell={() => setActiveColumn(c.key)}
                  onCommit={(text) => {
                    const t = text.trim().toUpperCase();
                    if (c.key === "database" || !t || t === c.open) {
                      set(i, c.key, t);
                      return;
                    }
                    const parsed = parseShortDate(t);
                    if (parsed) set(i, c.key, parsed);
                    else onError("Invalid date");
                  }}
                  onLookup={() =>
                    c.key === "database"
                      ? setLookup({ row: i, search: r.database })
                      : setPicking({ row: i, column: c.key })
                  }
                />
              </span>
            ))}
            <span aria-hidden="true" className={styles.gridScroll}>
              {i === 0 ? "▲" : i === rows.length - 1 ? "▼" : ""}
            </span>
          </div>
        ))}
      </div>
      {lookup ? (
        <DictionaryEntryLookup
          slug="application-database"
          title="Application Database Lookup"
          initialSearch={lookup.search}
          onClose={() => setLookup(null)}
          onConfirm={(mnemonics) => {
            if (mnemonics[0]) set(lookup.row, "database", mnemonics[0]);
            setLookup(null);
          }}
        />
      ) : null}
      <DateModal
        variant="boxed"
        open={picking !== null}
        value={picking && /^\d{4}/.test(rows[picking.row][picking.column]) ? rows[picking.row][picking.column] : null}
        onClose={() => setPicking(null)}
        onConfirm={(v) => {
          if (picking) set(picking.row, picking.column, v);
          setPicking(null);
        }}
      />
    </div>
  );
}

function GridCell({
  label,
  value,
  openValue,
  date,
  onFocusCell,
  onCommit,
  onLookup,
}: {
  label: string;
  value: string;
  openValue: string;
  date: boolean;
  onFocusCell: () => void;
  onCommit: (text: string) => void;
  onLookup: () => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <LookupField
      aria-label={label}
      className={styles.field}
      value={text}
      maxLength={date ? 10 : 40}
      lookupLabel={`Look up ${label}`}
      onLookup={onLookup}
      onFocus={(e) => {
        onFocusCell();
        if (!text && openValue) {
          setText(openValue);
          const input = e.currentTarget;
          window.requestAnimationFrame(() => input.select());
        }
      }}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        if (text !== value) onCommit(text);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && text !== value) {
          e.preventDefault();
          onCommit(text);
        }
      }}
    />
  );
}
