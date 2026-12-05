"use client";

import { useEffect, useState } from "react";
import { DateModal } from "@/components/common/DateModal";
import { KeypadModal } from "@/components/common/KeypadModal";
import type { AttributeValue, EntryDetail } from "@/lib/dictionaries/api";
import { formatCompactDate } from "@/lib/formatDate";
import styles from "./Capacity.module.css";

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** `capacities` rows `[YYYYMMDD, Sunday … Saturday]` as stored on the coder's entry. */
export function capacityRows(value: AttributeValue | undefined): string[][] {
  if (!Array.isArray(value)) return [];
  return value.filter((r): r is string[] => Array.isArray(r)).map((r) => [...r, ...Array(8).fill("")].slice(0, 8));
}

export interface CapacityWeeklyProps {
  entry?: EntryDetail;
  editing: boolean;
  /** Draft rows in Edit mode (the save writes them back as `capacities`). */
  draft: AttributeValue | undefined;
  onChange: (rows: string[][]) => void;
}

/** Effective Date list and the Daily Coding Capacity grid of the selected effective date. */
export function CapacityWeekly({ entry, editing, draft, onChange }: CapacityWeeklyProps) {
  const canEdit = Boolean(entry && editing);
  const rows = capacityRows(canEdit ? draft : entry?.attributes.capacities)
    .slice()
    .sort((a, b) => b[0].localeCompare(a[0]));
  const [selected, setSelected] = useState<string | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [dateOpen, setDateOpen] = useState(false);
  const [keypadDay, setKeypadDay] = useState<number | null>(null);

  const current = rows.find((r) => r[0] === selected) ?? rows[0];
  useEffect(() => {
    if (!entry) setSelected(null);
  }, [entry]);

  const addDate = (iso: string) => {
    setDateOpen(false);
    const key = iso.replaceAll("-", "");
    if (!rows.some((r) => r[0] === key)) onChange([...rows, [key, "", "", "", "", "", "", ""]]);
    setSelected(key);
    setDay(0);
  };
  const removeDate = () => {
    if (!current) return;
    onChange(rows.filter((r) => r[0] !== current[0]));
    setSelected(null);
  };
  const setCapacity = (weekday: number, value: string) => {
    setKeypadDay(null);
    if (!current) return;
    onChange(rows.map((r) => (r[0] === current[0] ? r.map((c, i) => (i === weekday + 1 ? value : c)) : r)));
    setDay(Math.min(weekday + 1, 6));
  };

  const listRows = Math.max(3, rows.length + (canEdit ? 1 : 0));
  return (
    <>
      <section className={`${styles.frame} ${styles.dateFrame}`} aria-label="Effective Date">
        <div className={styles.list}>
          <p className={styles.listHeader}>Effective Date</p>
          <ul className={styles.listBody} style={{ maxHeight: `${3 * 20}px` }}>
            {Array.from({ length: listRows }, (_, i) => {
              const row = rows[i];
              const isCurrent = row ? row === current : canEdit && i === rows.length && rows.length === 0;
              return (
                <li key={row?.[0] ?? `empty-${i}`} className={isCurrent ? styles.current : undefined}>
                  {row ? (
                    <button
                      type="button"
                      className={styles.rowButton}
                      aria-pressed={row === current}
                      onClick={() => setSelected(row[0])}
                    >
                      {formatCompactDate(row[0])}
                    </button>
                  ) : canEdit && i === rows.length ? (
                    <button
                      type="button"
                      className={styles.rowButton}
                      aria-label="Add Effective Date"
                      onClick={() => setDateOpen(true)}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
        {canEdit ? (
          <div className={styles.rowTools}>
            <button type="button" className={styles.rowTool} aria-label="Insert Effective Date" onClick={() => setDateOpen(true)}>
              +
            </button>
            <button
              type="button"
              className={styles.rowTool}
              aria-label="Delete Effective Date"
              disabled={!current}
              onClick={removeDate}
            >
              ×
            </button>
          </div>
        ) : null}
      </section>

      <section className={styles.weekGrid} aria-labelledby="daily-coding-capacity">
        <p id="daily-coding-capacity" className={styles.gridTitle}>
          Daily Coding Capacity
        </p>
        <table className={styles.table}>
          <tbody>
            {WEEKDAYS.map((name, i) => {
              const value = current?.[i + 1] ?? "";
              const active = canEdit && Boolean(current) && day === i;
              return (
                <tr key={name}>
                  <th scope="row" className={styles.dayLabel}>
                    {name}
                  </th>
                  <td className={active ? styles.activeCell : undefined}>
                    {canEdit && current ? (
                      <button
                        type="button"
                        className={styles.cellButton}
                        aria-label={`${name} capacity${value ? ` ${value}` : ""}`}
                        onFocus={() => setDay(i)}
                        onClick={() => {
                          setDay(i);
                          setKeypadDay(i);
                        }}
                      >
                        <span>{value}</span>
                        {active ? <span className={styles.arrow} aria-hidden="true" /> : null}
                      </button>
                    ) : (
                      value
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <DateModal open={dateOpen} value={null} onClose={() => setDateOpen(false)} onConfirm={addDate} />
      <KeypadModal
        open={keypadDay !== null}
        label={`${WEEKDAYS[keypadDay ?? 0]} capacity`}
        value={keypadDay !== null ? (current?.[keypadDay + 1] ?? "") : ""}
        onClose={() => setKeypadDay(null)}
        onConfirm={(v) => keypadDay !== null && setCapacity(keypadDay, v)}
      />
    </>
  );
}
