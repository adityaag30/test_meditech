"use client";

import { useEffect, useId, useState } from "react";
import { RecordGrid } from "@/components/Dictionary/RecordGrid";
import { FieldGrid, FieldInput } from "@/components/common/FieldGrid";
import { PersonLookup, type PersonRow } from "@/components/common/PersonLookup";
import type { AccountDetail } from "@/lib/coderDesktop";
import { formatDateTime } from "@/lib/formatDate";
import styles from "./CoderDesktop.module.css";

const DATA_FIELD_SETS = ["Abstracting", "Registration", "Patient", "Insurances", "Claim Codes"];

function nowStamp(): string {
  return formatDateTime(new Date().toISOString());
}

/** History: activity on the account's data fields, filtered by date range, field set and user. */
export function HistoryView({ account }: { account: AccountDetail }) {
  const fromId = useId();
  const thruId = useId();
  const [from, setFrom] = useState(formatDateTime(account.discharge_at ?? account.admit_at));
  const [thru, setThru] = useState("");
  const [sets, setSets] = useState<Set<string>>(new Set(["Abstracting"]));
  const [users, setUsers] = useState<PersonRow[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);

  useEffect(() => setThru(nowStamp()), []);

  const toggleSet = (name: string) =>
    setSets((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  return (
    <div className={`${styles.view} ${styles.stack}`}>
      <div className={styles.historyTop}>
        <FieldGrid
          variant="plain"
          mode="edit"
          labelWidth="max-content"
          rows={[
            {
              id: "from",
              label: "From Activity Date/Time",
              required: true,
              htmlFor: fromId,
              value: <FieldInput id={fromId} value={from} onChange={(e) => setFrom(e.target.value)} />,
            },
            {
              id: "thru",
              label: "Thru Activity Date/Time",
              required: true,
              htmlFor: thruId,
              value: <FieldInput id={thruId} value={thru} onChange={(e) => setThru(e.target.value)} />,
            },
          ]}
        />
        <fieldset className={styles.checks}>
          <legend>Include Data Fields For</legend>
          {DATA_FIELD_SETS.map((name) => (
            <label key={name}>
              <input type="checkbox" checked={sets.has(name)} onChange={() => toggleSet(name)} />
              {name}
            </label>
          ))}
        </fieldset>
      </div>

      <div className={styles.historyFilters}>
        <section className={styles.section} aria-label="User">
          <div className={styles.userHeader}>
            <span>User</span>
            <button
              type="button"
              className={styles.toolButton}
              aria-label="Look up users"
              onClick={() => setLookupOpen(true)}
            >
              ▾
            </button>
          </div>
          <ul className={styles.userList} aria-label="Selected users">
            {users.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  className={styles.userButton}
                  aria-pressed={picked === u.id}
                  onClick={() => setPicked(u.id)}
                >
                  {u.name}
                </button>
              </li>
            ))}
          </ul>
          <div className={styles.rowTools}>
            <button type="button" className={styles.toolButton} aria-label="Add users" onClick={() => setLookupOpen(true)}>
              +
            </button>
            <button
              type="button"
              className={styles.toolButton}
              aria-label="Remove selected user"
              disabled={!picked}
              onClick={() => {
                setUsers((list) => list.filter((u) => u.id !== picked));
                setPicked(null);
              }}
            >
              ×
            </button>
          </div>
        </section>
        <section className={styles.section} aria-label="Data Field">
          <p className={styles.includeRow}>
            Include <span className={styles.includeValue}>All</span>
          </p>
          <RecordGrid grid={{ attribute: "data-field", columns: [{ label: "Data Field", width: 1 }], rows: 3, gap: 4 }} value={[]} />
        </section>
        <section className={styles.section} aria-label="Queries">
          <p className={styles.includeRow}>
            Include <span className={styles.includeValue}>All</span>
          </p>
          <RecordGrid grid={{ attribute: "queries", columns: [{ label: "Queries", width: 1 }], rows: 3, gap: 4 }} value={[]} />
        </section>
      </div>

      <RecordGrid
        grid={{
          attribute: "activity",
          columns: [
            { label: "Date/Time", width: 135 },
            { label: "Key", width: 38 },
            { label: "Data Field", width: 330 },
            { label: "Action", width: 160 },
            { label: "User", width: 320 },
          ],
          rows: 14,
          maxWidth: 1080,
          gap: 0,
        }}
        value={[]}
      />

      <div className={styles.historyBottom}>
        <RecordGrid
          grid={{
            attribute: "record-key",
            columns: [
              { label: "Record Key Name", width: 1 },
              { label: "Record Key Value", width: 1 },
            ],
            rows: 3,
            gap: 0,
          }}
          value={[]}
        />
        <div className={styles.stack}>
          <RecordGrid grid={{ attribute: "new-value", columns: [{ label: "New Value", width: 1 }], rows: 1, gap: 0 }} value={[]} />
          <RecordGrid grid={{ attribute: "old-value", columns: [{ label: "Old Value", width: 1 }], rows: 1, gap: 0 }} value={[]} />
        </div>
      </div>

      <PersonLookup
        open={lookupOpen}
        multiple
        detailed
        initialSelected={users}
        onClose={() => setLookupOpen(false)}
        onConfirm={() => undefined}
        onConfirmMany={(people) => {
          setUsers(people);
          setLookupOpen(false);
        }}
      />
    </div>
  );
}
