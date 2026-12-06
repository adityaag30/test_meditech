"use client";

import { useId, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Tabs.module.css";

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  selected: string;
  onSelect: (id: string) => void;
  label: string;
  /** Content of the selected tab. */
  children?: ReactNode;
  /** Wraps tabs onto rows (e.g. coder desktop's two-row tab set). */
  wrap?: boolean;
  /** Lays the tabs out as a grid of this many equal columns (Patient Class: two rows of four). */
  columns?: number;
  /** Least width of each boxed tab at 1920 px; longer captions widen their tab. Defaults to 104. */
  tabWidth?: number;
}

/** Bordered tab buttons above a screen's content ("Main | Code Edits | View PCS PDPM"). */
export function Tabs({ tabs, selected, onSelect, label, children, wrap = false, columns, tabWidth }: TabsProps) {
  const baseId = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusAt = (from: number, step: number) => {
    const n = tabs.length;
    for (let k = 1; k <= n; k += 1) {
      const idx = (((from + step * k) % n) + n) % n;
      if (!tabs[idx].disabled) {
        refs.current[idx]?.focus();
        onSelect(tabs[idx].id);
        return;
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(index, 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(index, -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusAt(-1, 1);
    } else if (e.key === "End") {
      e.preventDefault();
      focusAt(tabs.length, -1);
    }
  };

  return (
    <div className={styles.root}>
      <div
        role="tablist"
        aria-label={label}
        className={[styles.list, wrap ? styles.wrap : "", columns ? styles.grid : ""].join(" ")}
        style={
          {
            ...(columns ? { "--tab-columns-wide": columns } : {}),
            ...(tabWidth ? { "--tab-min-w": `${tabWidth}px` } : {}),
          } as CSSProperties
        }
      >
        {tabs.map((t, i) => {
          const isSelected = t.id === selected;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${baseId}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel`}
              tabIndex={isSelected ? 0 : -1}
              disabled={t.disabled}
              className={[styles.tab, isSelected ? styles.selected : ""].join(" ")}
              onClick={() => onSelect(t.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      {children !== undefined ? (
        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${selected}`}
          className={styles.panel}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
