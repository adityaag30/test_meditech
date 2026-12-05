"use client";

import styles from "./StatisticalDesktop.module.css";

export interface TabRowItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TabRowProps {
  label: string;
  /** One or more centred rows of bordered tabs. */
  rows: TabRowItem[][];
  selected: string;
  onSelect: (id: string) => void;
  className?: string;
}

/** Centred rows of bordered toggle tabs (status, group-by and drill-down choices). */
export function TabRow({ label, rows, selected, onSelect, className }: TabRowProps) {
  return (
    <div role="group" aria-label={label} className={[styles.tabRows, className].filter(Boolean).join(" ")}>
      {rows.map((row, i) => (
        <div key={i} className={styles.tabLine}>
          {row.map((t) => (
            <button
              key={t.id}
              type="button"
              className={[styles.tab, t.id === selected ? styles.tabSelected : ""].filter(Boolean).join(" ")}
              aria-pressed={t.id === selected}
              disabled={t.disabled}
              onClick={() => onSelect(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
