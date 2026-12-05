"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import useSWRInfinite from "swr/infinite";
import { fetcher } from "@/lib/fetcher";
import { recordLocatorKeys, shortDate, type WorklistPage, type WorklistRow } from "@/lib/recordLocator";
import type { CompiledWorklist } from "./WorklistView";
import styles from "./RecordLocator.module.css";

const COLUMNS: Record<CompiledWorklist["source"], Array<{ label: string; cell: (r: WorklistRow) => string; width: string }>> = {
  requests: [
    { label: "Med Rec Num", cell: (r) => r.mrn, width: "116px" },
    { label: "Portion", cell: (r) => r.portion, width: "minmax(0, 1fr)" },
    { label: "Requester", cell: (r) => r.who, width: "minmax(0, 1fr)" },
    { label: "Reason", cell: (r) => r.reason, width: "minmax(0, 0.8fr)" },
    { label: "Needed", cell: (r) => shortDate(r.on_date), width: "76px" },
    { label: "Priority", cell: (r) => String(r.priority ?? ""), width: "64px" },
  ],
  signed_out: [
    { label: "Med Rec Num", cell: (r) => r.mrn, width: "116px" },
    { label: "Portion", cell: (r) => r.portion, width: "minmax(0, 1fr)" },
    { label: "Signed Out To", cell: (r) => r.who, width: "minmax(0, 1fr)" },
    { label: "Date Out", cell: (r) => shortDate(r.on_date), width: "80px" },
    { label: "Comment", cell: (r) => r.reason, width: "minmax(0, 0.9fr)" },
  ],
};

/** The compiled worklist: "Requests" / "Signed Out Records", "N of M Selected", check-box rows. */
export function WorklistList({ worklist }: { worklist: CompiledWorklist }) {
  const { data, size, setSize, isValidating } = useSWRInfinite<WorklistPage | undefined>(
    (index, previous: WorklistPage | undefined) => {
      if (index > 0 && !previous?.next_cursor) return null;
      return recordLocatorKeys.worklist({
        source: worklist.source,
        ...worklist.params,
        cursor: index === 0 ? null : (previous?.next_cursor ?? null),
      });
    },
    fetcher,
  );
  const rows = useMemo(() => (data ?? []).flatMap((p) => p?.items ?? []), [data]);
  const complete = Boolean(data?.length && !data[data.length - 1]?.next_cursor);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const sentinel = useRef<HTMLDivElement>(null);
  const columns = COLUMNS[worklist.source];
  const template = `24px ${columns.map((c) => c.width).join(" ")}`;
  const title = worklist.source === "requests" ? "Requests" : "Signed Out Records";

  useEffect(() => {
    const el = sentinel.current;
    if (!el || complete) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !isValidating) void setSize(size + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [complete, isValidating, setSize, size]);

  const toggle = (id: number) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const allChecked = rows.length > 0 && rows.every((r) => checked.has(r.id));

  return (
    <section className={styles.compiled} aria-labelledby="rl-worklist-title">
      <h3 id="rl-worklist-title" className={styles.compiledTitle}>
        {title}
      </h3>
      <p className={styles.compiledCount} aria-live="polite">
        {checked.size} of {complete ? rows.length : `${rows.length}+`} Selected
      </p>
      <div className={styles.compiledGrid} role="table" aria-label={title}>
        <div className={styles.compiledHead} role="row" style={{ gridTemplateColumns: template }}>
          <span role="columnheader">
            <input
              type="checkbox"
              aria-label="Select every row"
              checked={allChecked}
              onChange={() => setChecked(allChecked ? new Set() : new Set(rows.map((r) => r.id)))}
            />
          </span>
          {columns.map((c) => (
            <span key={c.label} role="columnheader">
              {c.label}
            </span>
          ))}
        </div>
        <div className={styles.compiledBody}>
          {rows.map((r, i) => (
            <div
              key={r.id}
              role="row"
              className={`${styles.compiledRow} ${i === 0 ? styles.compiledFirst : ""}`}
              style={{ gridTemplateColumns: template }}
            >
              <span role="cell">
                <input type="checkbox" aria-label={`Select ${r.mrn} ${r.portion}`} checked={checked.has(r.id)} onChange={() => toggle(r.id)} />
              </span>
              {columns.map((c) => (
                <span key={c.label} role="cell">
                  {c.cell(r)}
                </span>
              ))}
            </div>
          ))}
          {Array.from({ length: Math.max(0, 22 - rows.length) }, (_, i) => (
            <div key={`filler-${i}`} className={`${styles.compiledRow} ${rows.length === 0 && i === 0 ? styles.compiledFirst : ""}`} style={{ gridTemplateColumns: template }} aria-hidden="true">
              <span />
              {columns.map((c) => (
                <span key={c.label} />
              ))}
            </div>
          ))}
          <div ref={sentinel} className={styles.sentinel} />
        </div>
      </div>
    </section>
  );
}
