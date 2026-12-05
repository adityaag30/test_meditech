"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import { dictionaryKeys, type EntryDetail, type HistoryRow, type Page } from "@/lib/dictionaries/api";
import { displayValue, fieldValue } from "@/lib/dictionaries/format";
import type { HistoryDef } from "@/lib/dictionaries/types";
import { fetcher } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/formatDate";
import { HistoryInstances, HistoryTransactions, toTransactions } from "./HistorySection";
import styles from "./History.module.css";

type View = "transaction" | "current";

/** Activity tab: Dictionary History — Transaction / Current, Record list, History grid. */
export function HistoryActivity({
  slug,
  entry,
  version,
  history,
}: {
  slug: string;
  entry: EntryDetail;
  version: string | null;
  history: HistoryDef;
}) {
  const [view, setView] = useState<View>("transaction");
  const [record, setRecord] = useState(history.records[0] ?? "Main");
  const [transaction, setTransaction] = useState<string | null>(null);
  const section = history.sections?.[record];
  const { data, size, setSize, isValidating } = useSWRInfinite<Page<HistoryRow> | undefined>((index, previous) => {
    if (view !== "transaction") return null;
    if (index > 0 && !previous?.next_cursor) return null;
    // Main lists every transaction on the entry (or only its own rows); a sub-record narrows to its own.
    const filter = record === history.records[0] && !history.mainRecordOnly ? null : record;
    return dictionaryKeys.history(
      slug,
      entry.mnemonic,
      version,
      filter,
      index === 0 ? null : (previous?.next_cursor ?? null),
    );
  }, fetcher);
  const rows = (data ?? []).flatMap((p) => p?.items ?? []);
  const more = Boolean(data?.[data.length - 1]?.next_cursor);
  const sentinel = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more) return;
    const observer = new IntersectionObserver((e) => {
      if (e[0]?.isIntersecting && !isValidating) void setSize(size + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [more, isValidating, setSize, size]);

  const columns = history.recordColumns?.[record] ?? history.columns;
  // Sections with instances list the entry's transactions (first page, newest first).
  const { data: allRows } = useSWR<Page<HistoryRow> | undefined>(
    view === "transaction" && section?.transactions
      ? dictionaryKeys.history(slug, entry.mnemonic, version, null, null)
      : null,
    fetcher,
  );
  const transactions = toTransactions(allRows?.items ?? []);
  const currentTransaction = transactions.find((t) => t.key === transaction)?.key ?? transactions[0]?.key ?? null;

  return (
    <section className={styles.activity} aria-labelledby="dictionary-history-heading">
      <h2 id="dictionary-history-heading" className={styles.heading}>
        Dictionary History
      </h2>
      <div className={styles.toggle} role="group" aria-label="History view">
        {(["transaction", "current"] as const).map((v) => (
          <button
            key={v}
            type="button"
            className={`${styles.toggleButton} ${view === v ? styles.toggleOn : ""}`}
            aria-pressed={view === v}
            onClick={() => setView(v)}
          >
            {v === "transaction" ? "Transaction" : "Current"}
          </button>
        ))}
      </div>

      {view === "transaction" && section?.transactions ? (
        <HistoryTransactions transactions={transactions} selected={currentTransaction} onSelect={setTransaction} />
      ) : null}

      <div className={styles.recordList}>
        <div className={styles.recordHeader} id="history-record-label">
          Record
        </div>
        <ul className={styles.recordRows} role="listbox" aria-labelledby="history-record-label">
          {history.records.map((r) => (
            <li key={r} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={record === r}
                className={`${styles.recordRow} ${record === r ? styles.recordSelected : ""}`}
                style={history.recordDepth?.[r] ? { paddingLeft: `${4 + 10 * history.recordDepth[r]}px` } : undefined}
                onClick={() => setRecord(r)}
              >
                {r}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {view === "transaction" && section ? (
        <HistoryInstances
          key={`${record}|${currentTransaction ?? ""}`}
          section={section}
          rows={rows}
          transaction={section.transactions ? currentTransaction : null}
        />
      ) : (
        renderGrid()
      )}
    </section>
  );

  function renderGrid() {
    return (
      <>
        <h2 className={styles.heading} id="history-grid-heading">
          History
        </h2>
        <div className={styles.gridScroll}>
          <table className={styles.grid} aria-labelledby="history-grid-heading">
            <thead>
              <tr>
                {["When", "Action", "User", "Client"].map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
                {columns.map((c) => (
                  <th key={c.key} scope="col" className={styles.fieldColumn}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {view === "current" ? (
                <tr>
                  <td>{formatDateTime(entry.last_edited_at)}</td>
                  <td />
                  <td />
                  <td />
                  {columns.map((c) => (
                    <td key={c.key}>{displayValue(fieldValue(entry, c.key), c.kind, true)}</td>
                  ))}
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{formatDateTime(row.occurred_at)}</td>
                    <td>{row.action}</td>
                    <td>{row.user_name}</td>
                    <td>{row.client}</td>
                    {columns.map((c) => (
                      <td key={c.key}>{displayValue(row.changed_fields[c.key], c.kind, true)}</td>
                    ))}
                  </tr>
                ))
              )}
              {view === "transaction" && more ? (
                <tr ref={sentinel} aria-hidden="true">
                  <td colSpan={4 + columns.length} className={styles.loading} />
                </tr>
              ) : null}
              {Array.from({ length: Math.max(0, 6 - (view === "current" ? 1 : rows.length)) }, (_, i) => (
                <tr key={`filler-${i}`} aria-hidden="true" className={styles.filler}>
                  <td colSpan={4 + columns.length} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }
}
