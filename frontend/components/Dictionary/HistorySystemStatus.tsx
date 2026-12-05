"use client";

import useSWR from "swr";
import { dictionaryKeys, type SystemStatus } from "@/lib/dictionaries/api";
import { fetcher } from "@/lib/fetcher";
import styles from "./History.module.css";

const CONTROL_COLUMNS = ["Standard Update Setting", "Actual Update Setting", "Tier Lock Setting", "Tier Update Setting"];

function ControlGrid({ first, rows, indent = false }: { first: string; rows: string[][]; indent?: boolean }) {
  const padded = [...rows, ...Array.from({ length: Math.max(0, 4 - rows.length) }, () => [])];
  return (
    <div className={`${styles.gridScroll} ${styles.controlGrid} ${indent ? styles.indent : ""}`}>
      <table className={styles.grid}>
        <thead>
          <tr>
            <th scope="col" className={styles.controlName}>
              {first}
            </th>
            {CONTROL_COLUMNS.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {padded.map((row, i) => (
            <tr key={i} className={i === 0 && row.length ? styles.rowSelected : undefined} aria-hidden={row.length ? undefined : true}>
              {Array.from({ length: 5 }, (_, ci) => (
                <td key={ci}>{row[ci] ?? ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SettingTable({ caption, rows }: { caption: string; rows: Array<[string, string]> }) {
  return (
    <table className={styles.setting}>
      <caption>{caption}</caption>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** CMS System Status tab: queues, pending transactions, custom flags and edit controls. */
export function HistorySystemStatus({ slug, mnemonic, version }: { slug: string; mnemonic: string; version: string | null }) {
  const { data } = useSWR<SystemStatus | undefined>(dictionaryKeys.systemStatus(slug, mnemonic, version), fetcher);
  if (!data) return <p className={styles.heading} aria-busy="true" />;
  const controls = data.edit_controls;

  return (
    <section className={styles.status} aria-labelledby="cms-status-heading">
      <h2 id="cms-status-heading" className={styles.heading}>
        CMS System Status
      </h2>
      <div className={styles.queueRow}>
        <div className={`${styles.gridScroll} ${styles.queueGrid}`}>
          <table className={styles.grid}>
            <thead>
              <tr>
                <th scope="col">Queue</th>
                <th scope="col">Number Pending Transactions</th>
                <th scope="col">Last Processed Sequence</th>
                <th scope="col">Last Processed Dictionary</th>
                <th scope="col">Last Processed Mnemonic</th>
              </tr>
            </thead>
            <tbody>
              {data.queues.map((q, i) => (
                <tr key={q.queue} className={i === 0 ? styles.rowSelected : undefined}>
                  <td>{q.queue}</td>
                  <td>{q.pending_transactions}</td>
                  <td>{q.last_sequence}</td>
                  <td>{q.last_dictionary ?? ""}</td>
                  <td>{q.last_mnemonic ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={styles.pending}>
          <div className={styles.pendingHeader}>Pending Transactions</div>
          {data.pending_transactions.length ? (
            <ul className={styles.pendingList}>
              {data.pending_transactions.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.pendingEmpty}>No Pending Transactions For This Dictionary Entry.</p>
          )}
        </div>
      </div>
      <p className={styles.note}>
        {data.custom_flags.length ? `Custom Flags: ${data.custom_flags.join(", ")}` : "No Custom Flags Exist"}
      </p>
      <p className={styles.note}>
        {controls ? `Edit Controls From: ${controls.source}` : "Edit Controls Using Default Definition"}
      </p>
      {controls ? (
        <>
          <div className={styles.settings}>
            <SettingTable caption="Actual Update" rows={controls.actual_update} />
            <SettingTable caption="Permit Local Entry" rows={controls.permit_local_entry} />
          </div>
          <ControlGrid first="Record" rows={controls.records} />
          <ControlGrid first="Field" rows={controls.fields} indent />
        </>
      ) : null}
    </section>
  );
}
