"use client";

import { useId } from "react";
import { RadioBox } from "@/components/common/RoutineFields";
import type { PickedItem, Selection } from "./types";
import styles from "./MassEdit.module.css";

const VISIBLE_ROWS = 5;

export interface SelectionPanelProps {
  /** "Patient Class" / "Facilities" wording of the radios and list title. */
  allLabel: string;
  selectLabel: string;
  excludeTitle: string;
  includeTitle: string;
  selection: Selection;
  onSelection: (s: Selection) => void;
  items: PickedItem[];
  onOpenLookup: () => void;
  onRemove: (id: string) => void;
  className?: string;
}

/** All / Select radios over the list of excluded (All) or included (Select) items, filled from a lookup. */
export function SelectionPanel({
  allLabel,
  selectLabel,
  excludeTitle,
  includeTitle,
  selection,
  onSelection,
  items,
  onOpenLookup,
  onRemove,
  className,
}: SelectionPanelProps) {
  const id = useId();
  const title = selection === "all" ? excludeTitle : includeTitle;
  const rows = Math.max(VISIBLE_ROWS, items.length + 1);
  return (
    <section className={[styles.panel, styles.selection, className].filter(Boolean).join(" ")} aria-labelledby={`${id}-title`}>
      <RadioBox
        ariaLabel={`${allLabel} or ${selectLabel}`}
        name={`${id}-mode`}
        value={selection}
        onChange={onSelection}
        options={[
          { value: "all", label: allLabel },
          { value: "select", label: selectLabel },
        ]}
        className={styles.modeRadios}
      />
      <p id={`${id}-title`} className={styles.listTitle}>
        {title}
      </p>
      <ul className={`${styles.pickList} scroll-rail`} style={{ maxHeight: `${VISIBLE_ROWS * 21}px` }}>
        {Array.from({ length: rows }, (_, i) => {
          const item = items[i];
          return (
            <li key={item?.id ?? `empty-${i}`} className={item ? styles.filled : undefined}>
              {item ? (
                <span className={styles.pickRow}>
                  <span className={styles.pickName}>{item.name}</span>
                  <button
                    type="button"
                    className={styles.rowTool}
                    aria-label={`Remove ${item.name}`}
                    onClick={() => onRemove(item.id)}
                  >
                    ×
                  </button>
                </span>
              ) : i === items.length ? (
                <button type="button" className={styles.addRow} aria-label={`Add to ${title}`} onClick={onOpenLookup} />
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
