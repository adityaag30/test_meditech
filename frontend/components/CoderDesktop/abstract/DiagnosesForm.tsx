"use client";

import { useId, useMemo, useState } from "react";
import { DateModal } from "@/components/common/DateModal";
import { LookupField } from "@/components/common/LookupField";
import { formatDateOnly } from "@/lib/formatDate";
import { AbstractLookup } from "./AbstractLookups";
import { CodeGrid, type CodeGridColumn } from "./CodeGrid";
import { resolveName } from "./resolve";
import { useAbstractSession, type DxRow, type RfvRow } from "./session";
import styles from "./Abstract.module.css";

type Lookup = { kind: "reason" } | { kind: "rfv"; row: number } | { kind: "dx"; row: number };

const blankRfv = (): RfvRow => ({ code: "", name: "", alt: false, admit: false, visit: true, add: false });

/** Body of Enter/Edit Diagnoses (and Edit Abstract → Diagnoses): Reason for Visit and the diagnosis lists. */
export function DiagnosesForm() {
  const { draft, edit, abstract, account } = useAbstractSession();
  const reasonId = useId();
  const [rfvRow, setRfvRow] = useState(0);
  const [dxRow, setDxRow] = useState(0);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [addingDate, setAddingDate] = useState(false);
  const [extraDates, setExtraDates] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const version = abstract?.drg_version ?? "";
  const admit = account.admit_at.slice(0, 10);

  const dates = useMemo(() => {
    const all = new Set([...(draft?.dx.map((d) => d.effective_date) ?? []), ...extraDates]);
    if (all.size === 0) all.add(admit);
    return [...all].sort();
  }, [draft, extraDates, admit]);
  const date = picked && dates.includes(picked) ? picked : dates[0];

  if (!draft) return null;
  const dxForDate = draft.dx.filter((d) => d.effective_date === date);
  const setDxForDate = (rows: DxRow[]) =>
    edit((d) => ({ ...d, dx: [...d.dx.filter((x) => x.effective_date !== date), ...rows] }));

  const rfvColumns: CodeGridColumn<RfvRow>[] = [
    {
      label: "Code", width: 165, kind: "lookup", get: (r) => r.code,
      set: (r, v) => ({ ...r, code: String(v), name: "" }),
      onLookup: (row) => setLookup({ kind: "rfv", row }),
      onCommit: (row, v) => {
        void resolveName("icd-diagnosis", v, version).then((name) =>
          edit((d) => ({ ...d, rfv: d.rfv.map((r, i) => (i === row ? { ...r, name } : r)) })),
        );
      },
    },
    { label: "Name", width: 640, kind: "readonly", required: true, get: (r) => r.name },
    { label: "Alt", width: 80, kind: "readonly", get: (r) => (r.code ? (r.alt ? "Yes" : "No") : "") },
    { label: "Source", width: 80, kind: "readonly", get: (r) => (r.code ? "ABS" : "") },
    { label: "Admit", width: 64, kind: "check", get: (r) => r.admit, set: (r, v) => ({ ...r, admit: Boolean(v) }) },
    { label: "Visit", width: 64, kind: "check", get: (r) => r.visit, set: (r, v) => ({ ...r, visit: Boolean(v) }) },
    { label: "Add", width: 64, kind: "check", get: (r) => r.add, set: (r, v) => ({ ...r, add: Boolean(v) }) },
  ];

  const dxColumns: CodeGridColumn<DxRow>[] = [
    {
      label: "Code", width: 165, kind: "lookup", required: true, get: (r) => r.code,
      set: (r, v) => ({ ...r, code: String(v), name: "" }),
      onLookup: (row) => setLookup({ kind: "dx", row }),
      onCommit: (row, v) => {
        void resolveName("icd-diagnosis", v, version).then((name) => {
          const target = dxForDate[row];
          if (target) edit((d) => ({ ...d, dx: d.dx.map((x) => (x === target ? { ...x, name } : x)) }));
        });
      },
    },
    { label: "Name", width: 945, kind: "readonly", required: true, get: (r) => r.name },
  ];

  const current = dxForDate[dxRow];

  return (
    <div className={styles.dxForm}>
      <div className={styles.versionRow}>
        <dl className={styles.labelBox}>
          <dt>DRG Version</dt>
          <dd>{abstract?.drg_version}</dd>
          <dt>Code Set</dt>
          <dd>{abstract?.code_set}</dd>
        </dl>
        <button type="button" className={styles.keyButton} aria-label="Change grouper version" disabled>
          <svg viewBox="0 0 24 12" width="22" height="11" aria-hidden="true">
            <circle cx="5" cy="6" r="4" fill="none" stroke="#6b5200" strokeWidth="2" />
            <path d="M9 6h13M18 6v4M21 6v3" stroke="#6b5200" strokeWidth="2" />
          </svg>
        </button>
      </div>

      <div className={styles.reasonBox}>
        <label htmlFor={reasonId}>Reason for Visit</label>
        <LookupField
          id={reasonId}
          className={styles.reasonField}
          lookupLabel="Look up Reason For Visit"
          value={draft.reason}
          maxLength={80}
          onChange={(e) => edit((d) => ({ ...d, reason: e.target.value.toUpperCase() }))}
          onLookup={() => setLookup({ kind: "reason" })}
        />
      </div>

      <CodeGrid
        label="Patient's Reason for Visit Diagnosis"
        title="Patient's Reason for Visit Diagnosis (1st Dx is Admit Dx if Admit checkbox selected)"
        columns={rfvColumns}
        rows={draft.rfv}
        onChange={(rows) => edit((d) => ({ ...d, rfv: rows }))}
        blank={blankRfv}
        visibleRows={3}
        current={rfvRow}
        onCurrent={setRfvRow}
        numbered
        tools="none"
        plainHeader
        className={styles.framed}
      />

      <section className={styles.dxData} aria-label="Diagnosis Data">
        <h3 className={styles.sectionBand}>Diagnosis Data</h3>
        <div className={styles.dxBody}>
          <div className={styles.effectiveDates}>
            <p className={styles.plainCaption} id={`${reasonId}-eff`}>Effective Date</p>
            <ul className={styles.dateList} aria-labelledby={`${reasonId}-eff`}>
              {dates.map((d) => (
                <li key={d}>
                  <button
                    type="button"
                    aria-current={d === date ? "true" : undefined}
                    className={d === date ? styles.dateSelected : styles.dateItem}
                    onClick={() => {
                      setPicked(d);
                      setDxRow(0);
                    }}
                  >
                    {formatDateOnly(d)}
                  </button>
                </li>
              ))}
            </ul>
            <div className={styles.rowTools}>
              <button type="button" className={styles.rowTool} aria-label="Add effective date" onClick={() => setAddingDate(true)}>
                +
              </button>
              <button
                type="button"
                className={styles.rowTool}
                aria-label="Delete effective date"
                disabled={dates.length < 2}
                onClick={() => {
                  setExtraDates((x) => x.filter((d) => d !== date));
                  edit((d) => ({ ...d, dx: d.dx.filter((x) => x.effective_date !== date) }));
                  setPicked(null);
                }}
              >
                ×
              </button>
            </div>
          </div>
          <CodeGrid
            label="Diagnosis Data"
            columns={dxColumns}
            rows={dxForDate}
            onChange={setDxForDate}
            blank={() => ({ code: "", name: "", effective_date: date, alt: false })}
            visibleRows={5}
            current={dxRow}
            onCurrent={setDxRow}
            numbered
            tools="full"
            plainHeader
            className={styles.dxGrid}
          />
          <dl className={styles.altBox}>
            <dt>Alt</dt>
            <dd>{current ? (current.alt ? "Yes" : "No") : ""}</dd>
          </dl>
        </div>
      </section>

      {lookup ? (
        <AbstractLookup
          kind={lookup.kind === "reason" ? "reason" : "icd"}
          version={version}
          initialSearch={lookup.kind === "reason" ? draft.reason : undefined}
          onClose={() => setLookup(null)}
          onConfirm={(rows) => {
            const pick = rows[0];
            setLookup(null);
            if (!pick) return;
            if (lookup.kind === "reason") edit((d) => ({ ...d, reason: pick.name }));
            else if (lookup.kind === "rfv") {
              edit((d) => {
                const rfv = [...d.rfv];
                const at = Math.min(lookup.row, rfv.length);
                rfv[at] = { ...(rfv[at] ?? blankRfv()), code: pick.mnemonic, name: pick.name };
                return { ...d, rfv };
              });
            } else {
              const rows2 = [...dxForDate];
              const at = Math.min(lookup.row, rows2.length);
              rows2[at] = { ...(rows2[at] ?? { effective_date: date, alt: false }), code: pick.mnemonic, name: pick.name };
              setDxForDate(rows2);
            }
          }}
        />
      ) : null}
      <DateModal
        open={addingDate}
        value={null}
        onClose={() => setAddingDate(false)}
        onConfirm={(iso) => {
          setAddingDate(false);
          setExtraDates((x) => (x.includes(iso) ? x : [...x, iso]));
          setPicked(iso);
          setDxRow(0);
        }}
      />
    </div>
  );
}
