import { useId, type ReactNode } from "react";
import styles from "./RecordLocator.module.css";

export interface StatusColumn {
  label: string;
  width: string;
}

/** Small captioned grid of the single-mode record (Currently Signed Out, Pending Requests). */
export function StatusGrid({
  title,
  columns,
  rows,
  minRows = 1,
}: {
  title: string;
  columns: StatusColumn[];
  rows: ReactNode[][];
  minRows?: number;
}) {
  const id = useId();
  const template = columns.map((c) => c.width).join(" ");
  const filler = Math.max(0, minRows - rows.length);
  return (
    <section className={styles.statusGrid} aria-labelledby={id}>
      <h3 id={id} className={styles.statusCaption}>
        {title}
      </h3>
      <div role="table" aria-labelledby={id}>
        <div role="row" className={styles.statusHead} style={{ gridTemplateColumns: template }}>
          {columns.map((c) => (
            <span key={c.label} role="columnheader">
              {c.label}
            </span>
          ))}
        </div>
        {rows.map((cells, i) => (
          <div key={i} role="row" className={styles.statusRow} style={{ gridTemplateColumns: template }}>
            {cells.map((cell, j) => (
              <span key={j} role="cell">
                {cell}
              </span>
            ))}
          </div>
        ))}
        {Array.from({ length: filler }, (_, i) => (
          <div key={`f${i}`} className={styles.statusRow} style={{ gridTemplateColumns: template }} aria-hidden="true">
            {columns.map((c) => (
              <span key={c.label} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
