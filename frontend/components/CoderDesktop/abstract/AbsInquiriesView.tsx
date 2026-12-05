"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";
import useSWR from "swr";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { LookupField } from "@/components/common/LookupField";
import { Tabs, type TabItem } from "@/components/common/Tabs";
import type { AccountDetail } from "@/lib/coderDesktop";
import { fetcher } from "@/lib/fetcher";
import { formatDateOnly, formatDateTime, parseShortDate } from "@/lib/formatDate";
import { abstractKeys, type CodingTaskPage, type InquiryTransactionPage, type TxnType } from "./types";
import styles from "./Abstract.module.css";

const TABS: TabItem[] = [
  { id: "transactions", label: "Transactions" },
  { id: "checks", label: "Checks", disabled: true },
  { id: "code-edits", label: "Code Edits", disabled: true },
  { id: "file-checks", label: "File Checks", disabled: true },
  { id: "worklist-activity", label: "Coding Worklist Activity", disabled: true },
  { id: "tasks", label: "Task History" },
  { id: "pqf", label: "PQF History", disabled: true },
];
const TYPES: TxnType[] = ["Edit", "Late", "Ignored", "Status"];

interface Criteria {
  tab: string;
  from: string;
  thru: string;
  types: TxnType[];
}

interface InquiryState {
  tab: string;
  setTab: (tab: string) => void;
  from: string;
  setFrom: (iso: string) => void;
  thru: string;
  setThru: (iso: string) => void;
  types: TxnType[];
  setTypes: (change: (types: TxnType[]) => TxnType[]) => void;
  compiled: Criteria | null;
  compile: () => void;
}

const InquiryContext = createContext<InquiryState | null>(null);

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function DateField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (iso: string) => void }) {
  const [text, setText] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.formRow}>
      <label htmlFor={id}>
        <span aria-hidden="true">* </span>
        {label}
      </label>
      <LookupField
        id={id}
        lookupLabel={`Pick ${label}`}
        value={text ?? formatDateOnly(value)}
        maxLength={10}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const iso = text ? parseShortDate(text) : null;
          if (iso) onChange(iso);
          setText(null);
        }}
        onLookup={() => setOpen(true)}
      />
      <DateModal
        open={open}
        value={value}
        onClose={() => setOpen(false)}
        onConfirm={(iso) => {
          setOpen(false);
          onChange(iso);
        }}
      />
    </div>
  );
}

/** Criteria and compiled state of ABS Inquiries, shared by the screen and its Compile button. */
export function AbsInquiriesProvider({ account, children }: { account: AccountDetail; children: ReactNode }) {
  const [tab, setTabState] = useState("transactions");
  const [from, setFrom] = useState(account.admit_at.slice(0, 10));
  const [thru, setThru] = useState(today);
  const [types, setTypes] = useState<TxnType[]>(TYPES);
  const [compiled, setCompiled] = useState<Criteria | null>(null);
  const value: InquiryState = {
    tab,
    setTab: (t) => {
      setTabState(t);
      setCompiled(null);
    },
    from,
    setFrom,
    thru,
    setThru,
    types,
    setTypes,
    compiled,
    compile: () => setCompiled({ tab, from, thru, types }),
  };
  return <InquiryContext.Provider value={value}>{children}</InquiryContext.Provider>;
}

/** ABS Inquiries: the account's abstract transactions and coding tasks, compiled for a date range. */
export function AbsInquiriesView({ account }: { account: AccountDetail }) {
  const { tab, setTab, from, setFrom, thru, setThru, types, setTypes } = useInquiry();
  const ids = useId();
  return (
    <div className={styles.view}>
      <div className={styles.tabStrip}>
        <Tabs tabs={TABS} selected={tab} onSelect={setTab} label="ABS Inquiries">
          <div className={styles.inquiryTop}>
            <div className={styles.dateBox}>
              <DateField id={`${ids}-from`} label="From Date" value={from} onChange={setFrom} />
              <DateField id={`${ids}-thru`} label="Thru Date" value={thru} onChange={setThru} />
            </div>
            {tab === "transactions" ? (
              <fieldset className={styles.includeBox}>
                <legend>Include</legend>
                {TYPES.map((t) => (
                  <label key={t}>
                    <input
                      type="checkbox"
                      checked={types.includes(t)}
                      onChange={(e) => setTypes((x) => (e.target.checked ? [...x, t] : x.filter((y) => y !== t)))}
                    />
                    {t}
                  </label>
                ))}
              </fieldset>
            ) : null}
          </div>
          <AbsInquiriesResults account={account} />
        </Tabs>
      </div>
    </div>
  );
}

function useInquiry(): InquiryState {
  const v = useContext(InquiryContext);
  if (!v) throw new Error("useInquiry must be used inside AbsInquiriesProvider");
  return v;
}

/** The compiled results of the selected tab. */
function AbsInquiriesResults({ account }: { account: AccountDetail }) {
  const { tab, compiled } = useInquiry();
  const n = account.account_number;
  const txKey =
    compiled && compiled.tab === "transactions" && compiled.types.length
      ? abstractKeys.transactions(n, compiled.from, compiled.thru, compiled.types, null)
      : null;
  const taskKey = compiled && compiled.tab === "tasks" ? abstractKeys.codingTasks(n, compiled.from, compiled.thru, null) : null;
  const { data: txns } = useSWR<InquiryTransactionPage | undefined>(txKey, fetcher<InquiryTransactionPage>);
  const { data: tasks } = useSWR<CodingTaskPage | undefined>(taskKey, fetcher<CodingTaskPage>);
  const [picked, setPicked] = useState(0);
  const filler = (count: number, cols: number) =>
    Array.from({ length: Math.max(0, count) }, (_, i) => (
      <tr key={`f${i}`} aria-hidden="true">
        {Array.from({ length: cols }, (_, j) => (
          <td key={j} />
        ))}
      </tr>
    ));

  if (tab === "tasks") {
    const rows = tasks?.items ?? [];
    return (
      <div className={`${styles.resultGrid} ${styles.tasksGrid}`}>
        <p className={styles.gridCaption} id="coding-tasks-title">
          Coding Tasks
        </p>
        <div className={styles.gridScroll}>
          <table aria-labelledby="coding-tasks-title">
            <thead>
              <tr>
                {["Date", "Type", "To", "Assigned", "Subject", "Status"].map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td>{formatDateTime(t.task_at).slice(0, 8)}</td>
                  <td>{t.task_type}</td>
                  <td>{t.to}</td>
                  <td>{t.assigned}</td>
                  <td>{t.subject}</td>
                  <td>{t.status}</td>
                </tr>
              ))}
              {filler(10 - rows.length, 6)}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const rows = txns?.items ?? [];
  const current = rows[picked];
  return (
    <>
      <dl className={`${styles.labelBox} ${styles.productLine}`}>
        <dt>Product Line</dt>
        <dd />
      </dl>
      <div className={styles.resultGrid}>
        <div className={styles.gridScroll}>
          <table aria-label="Transactions">
            <colgroup>
              <col style={{ width: "8%" }} />
              <col style={{ width: "5%" }} />
              <col style={{ width: "23%" }} />
              <col style={{ width: "24%" }} />
              <col style={{ width: "24%" }} />
              <col style={{ width: "16%" }} />
            </colgroup>
            <thead>
              <tr>
                {["Txn Date", "Type", "Field", "From", "To", "User"].map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((t, i) => (
                <tr
                  key={t.id}
                  className={i === picked ? styles.currentRow : undefined}
                  aria-selected={i === picked}
                  onClick={() => setPicked(i)}
                >
                  <td>
                    <button type="button" className={styles.rowButton} onClick={() => setPicked(i)}>
                      {formatDateTime(t.txn_at).slice(0, 8)}
                    </button>
                  </td>
                  <td>{t.txn_type}</td>
                  <td>{t.field}</td>
                  <td>{t.from_value}</td>
                  <td>{t.to_value}</td>
                  <td>{t.user}</td>
                </tr>
              ))}
              {filler(16 - rows.length, 6)}
            </tbody>
          </table>
        </div>
      </div>
      <dl className={`${styles.labelBox} ${styles.sourceBox}`}>
        <dt>Source</dt>
        <dd>{current?.source ?? ""}</dd>
        <dt>Procedure</dt>
        <dd>{current?.procedure ?? ""}</dd>
      </dl>
    </>
  );
}

/** Compile / Print (Transactions) or Compile / View History (Task History). */
export function AbsInquiriesButtons() {
  const { tab, compile } = useInquiry();
  return (
    <>
      <Button onClick={compile}>Compile</Button>
      <Button disabled>{tab === "tasks" ? "View History" : "Print"}</Button>
    </>
  );
}
