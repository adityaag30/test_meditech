"use client";

import { useState } from "react";
import type { HistoryRow } from "@/lib/dictionaries/api";
import { displayValue } from "@/lib/dictionaries/format";
import type { HistorySectionDef } from "@/lib/dictionaries/types";
import { formatDateTime } from "@/lib/formatDate";
import styles from "./History.module.css";

/** One save of the entry: every history row written at the same moment by the same user / device. */
export interface Transaction {
  key: string;
  occurred_at: string;
  user_name: string;
  client: string;
}

export function transactionKey(row: Pick<HistoryRow, "occurred_at" | "user_name" | "client">): string {
  return `${row.occurred_at}|${row.user_name}|${row.client}`;
}

/** Distinct transactions of history rows (already newest first). */
export function toTransactions(rows: HistoryRow[]): Transaction[] {
  const seen = new Map<string, Transaction>();
  rows.forEach((r) => {
    const key = transactionKey(r);
    if (!seen.has(key)) seen.set(key, { key, occurred_at: r.occurred_at, user_name: r.user_name, client: r.client });
  });
  return Array.from(seen.values());
}

const MIN_TRANSACTION_ROWS = 5;

/** Date/Time / User / Device grid of an entry's transactions (sections with instances). */
export function HistoryTransactions({
  transactions,
  selected,
  onSelect,
}: {
  transactions: Transaction[];
  selected: string | null;
  onSelect: (key: string) => void;
}) {
  return (
    <div className={`${styles.gridScroll} ${styles.transactions}`}>
      <table className={`${styles.grid} ${styles.wideGrid}`} aria-label="Transactions">
        <thead>
          <tr>
            <th scope="col">Date/Time</th>
            <th scope="col">User</th>
            <th scope="col">Device</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.key} className={selected === t.key ? styles.rowSelected : undefined}>
              <td>
                <button
                  type="button"
                  className={styles.cellButton}
                  aria-pressed={selected === t.key}
                  onClick={() => onSelect(t.key)}
                >
                  {formatDateTime(t.occurred_at)}
                </button>
              </td>
              <td>{t.user_name}</td>
              <td>{t.client}</td>
            </tr>
          ))}
          {Array.from({ length: Math.max(0, MIN_TRANSACTION_ROWS - transactions.length) }, (_, i) => (
            <tr key={`filler-${i}`} aria-hidden="true" className={styles.filler}>
              <td />
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function instanceOf(row: HistoryRow): string[] {
  const raw = row.changed_fields.instance;
  return Array.isArray(raw) ? raw.map((c) => (Array.isArray(c) ? c.join(" ") : String(c))) : [];
}

/** Instances of a record section and the History of the selected instance. */
export function HistoryInstances({
  section,
  rows,
  transaction,
  hideWho = false,
}: {
  section: HistorySectionDef;
  /** Current view: the selected version names the user / device, so the History drops User / Client. */
  hideWho?: boolean;
  /** The section's history rows, newest first. */
  rows: HistoryRow[];
  /** Selected transaction key, when the section lists transactions. */
  transaction: string | null;
}) {
  const scoped = (transaction ? rows.filter((r) => transactionKey(r) === transaction) : rows)
    .map((row, i) => ({ row, i }))
    // Rows of one transaction list in the order they were written.
    .sort((a, b) => (a.row.occurred_at === b.row.occurred_at ? a.row.id - b.row.id : a.i - b.i))
    .map(({ row }) => row);
  const instances: string[][] = [];
  scoped.forEach((r) => {
    const cells = instanceOf(r);
    if (!instances.some((x) => x.join("|") === cells.join("|"))) instances.push(cells);
  });
  const [picked, setPicked] = useState<string | null>(null);
  const current = instances.find((x) => x.join("|") === picked) ?? instances[0];
  const currentKey = current?.join("|") ?? null;
  const history = scoped.filter((r) => instanceOf(r).join("|") === currentKey);
  const who = section.who && !hideWho;
  const lead = who ? ["When", "Action", "User", "Client"] : ["When", "Action"];

  return (
    <>
      <h2 className={styles.heading} id="history-instances-heading">
        Instances
      </h2>
      <div className={styles.gridScroll}>
        <table className={styles.grid} aria-labelledby="history-instances-heading">
          <thead>
            <tr>
              {section.instanceColumns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {instances.map((cells) => {
              const key = cells.join("|");
              const on = key === currentKey;
              return (
                <tr key={key} className={on ? styles.rowSelected : undefined}>
                  {section.instanceColumns.map((c, j) => (
                    <td key={c}>
                      {j === 0 ? (
                        <button type="button" className={styles.cellButton} aria-pressed={on} onClick={() => setPicked(key)}>
                          {cells[j] ?? ""}
                        </button>
                      ) : (
                        (cells[j] ?? "")
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className={styles.heading} id="history-grid-heading">
        History
      </h2>
      <div className={styles.gridScroll}>
        <table className={styles.grid} aria-labelledby="history-grid-heading">
          <thead>
            <tr>
              {lead.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
              {section.columns.map((c) => (
                <th key={c.key} scope="col" className={styles.fieldColumn}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.map((row) => (
              <tr key={row.id}>
                <td>{formatDateTime(row.occurred_at)}</td>
                <td>{row.action}</td>
                {who ? (
                  <>
                    <td>{row.user_name}</td>
                    <td>{row.client}</td>
                  </>
                ) : null}
                {section.columns.map((c) => (
                  <td key={c.key} className={styles.fieldColumn}>
                    {displayValue(row.changed_fields[c.key], c.kind, true)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
