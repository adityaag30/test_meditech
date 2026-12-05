"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import useSWR from "swr";
import { ActionPanel, type ActionItem } from "@/components/ActionPanel";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { fetcher } from "@/lib/fetcher";
import { parseShortDate } from "@/lib/formatDate";
import { longDate, recordLocatorKeys, type PatientLookupMode, type PatientMatch, type PatientMatchPage } from "@/lib/recordLocator";
import styles from "./PatientLookup.module.css";

const MODES: Array<{ id: PatientLookupMode; label: string }> = [
  { id: "best_match", label: "Best Match" },
  { id: "med_rec_num", label: "Med Rec Num" },
  { id: "emr_num", label: "EMR Num" },
  { id: "account_num", label: "Account Num" },
];

interface Criteria {
  last: string;
  first: string;
  middle: string;
  birthdate: string;
  sex: string;
  email: string;
  phone: string;
}

const EMPTY: Criteria = { last: "", first: "", middle: "", birthdate: "", sex: "", email: "", phone: "" };

export interface PatientLookupProps {
  open: boolean;
  onClose: () => void;
  onSelect: (patient: PatientMatch) => void;
}

function rowIndex(target: EventTarget): number | null {
  const el = (target as HTMLElement).closest<HTMLElement>("[data-index]");
  return el ? Number(el.dataset.index) : null;
}

function Silhouette() {
  return (
    <svg viewBox="0 0 40 56" width="40" height="56" aria-hidden="true" className={styles.photo}>
      <rect width="40" height="56" fill="#8f949a" />
      <circle cx="20" cy="18" r="9" fill="#1f2226" />
      <path d="M4 56c0-13 7-21 16-21s16 8 16 21z" fill="#1f2226" />
    </svg>
  );
}

/** Patient Lookup: weighted demographic search (Best Match) or a number / recently-accessed search. */
export function PatientLookup({ open, onClose, onSelect }: PatientLookupProps) {
  const id = useId();
  const lastRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<PatientLookupMode>("best_match");
  const [criteria, setCriteria] = useState<Criteria>(EMPTY);
  const [number, setNumber] = useState("");
  const [debounced, setDebounced] = useState<{ c: Criteria; n: string }>({ c: EMPTY, n: "" });
  const [cursors, setCursors] = useState<Array<string | null>>([null]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    setMode("best_match");
    setCriteria(EMPTY);
    setNumber("");
    setDebounced({ c: EMPTY, n: "" });
  }, [open]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced({ c: criteria, n: number }), 300);
    return () => window.clearTimeout(t);
  }, [criteria, number]);

  useEffect(() => {
    setCursors([null]);
    setActive(0);
  }, [debounced, mode]);

  const cursor = cursors[cursors.length - 1];
  const key = useMemo(() => {
    if (!open) return null;
    if (mode === "accessed") return recordLocatorKeys.patients({ mode });
    if (mode !== "best_match") {
      return debounced.n.trim() ? recordLocatorKeys.patients({ mode, search: debounced.n.trim(), cursor }) : null;
    }
    const c = debounced.c;
    const birthdate = parseShortDate(c.birthdate);
    if (!c.last.trim() && !birthdate) return null;
    return recordLocatorKeys.patients({
      mode,
      last_name: c.last.trim(),
      first_name: c.first.trim(),
      middle_name: c.middle.trim(),
      birthdate,
      birth_sex: c.sex.trim(),
      email: c.email.trim(),
      phone: c.phone.trim(),
      cursor,
    });
  }, [open, mode, debounced, cursor]);
  const { data } = useSWR<PatientMatchPage | undefined>(key, fetcher<PatientMatchPage>, { keepPreviousData: true });
  const rows = key ? (data?.items ?? []) : [];
  const page = key ? data : undefined;

  const set = (field: keyof Criteria) => (value: string) => setCriteria((c) => ({ ...c, [field]: value }));
  const choose = (row: PatientMatch | undefined) => {
    if (row) onSelect(row);
  };
  const onListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(rows.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(rows[active]);
    }
  };

  const panel: ActionItem[] = [
    ...MODES.map((m) => ({ id: m.id, label: m.label, selected: mode === m.id, onSelect: () => setMode(m.id) })),
    { id: "mpm", label: "MPM Enc Num", disabled: true },
    { id: "csid", label: "CSID", disabled: true },
    { id: "accessed", label: "Accessed", selected: mode === "accessed", onSelect: () => setMode("accessed") },
    { id: "patient", label: "Patient", selected: true, groupStart: true, onSelect: () => undefined },
    { id: "family", label: "Family Member", disabled: true },
  ];

  const field = (label: string, value: string, onChange: (v: string) => void, opts: { disabled?: boolean; ref?: typeof lastRef } = {}) => {
    const inputId = `${id}-${label.replace(/\W/g, "")}`;
    return (
      <div className={styles.fieldRow}>
        <label htmlFor={inputId} className={styles.fieldLabel}>
          {label}
        </label>
        <input
          ref={opts.ref}
          id={inputId}
          className={styles.input}
          value={value}
          disabled={opts.disabled}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  };

  const modeLabel = MODES.find((m) => m.id === mode)?.label ?? "";

  return (
    <Modal
      open={open}
      title="Patient Lookup"
      onClose={onClose}
      width={1240}
      height={860}
      initialFocusRef={lastRef}
      panel={<ActionPanel items={panel} label="Patient Lookup search modes" align="center" />}
      footerCenter={
        <>
          <Button
            onClick={() => {
              setCriteria(EMPTY);
              setNumber("");
            }}
          >
            Clear Search
          </Button>
          <Button disabled={cursors.length < 2} onClick={() => setCursors((c) => c.slice(0, -1))}>
            Prior
          </Button>
          <Button disabled={!page?.next_cursor} onClick={() => page?.next_cursor && setCursors((c) => [...c, page.next_cursor])}>
            Next
          </Button>
        </>
      }
      footerEnd={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button disabled={!rows[active]} onClick={() => choose(rows[active])}>
            OK
          </Button>
        </>
      }
    >
      {mode === "best_match" ? (
        <>
          <div className={styles.criteria}>
            <fieldset className={styles.group} aria-label="Name">
              {field("Last Name", criteria.last, set("last"), { ref: lastRef })}
              {field("First Name", criteria.first, set("first"))}
              {field("Middle Name", criteria.middle, set("middle"))}
            </fieldset>
            <fieldset className={styles.group} aria-label="Birth">
              {field("Birthdate", criteria.birthdate, set("birthdate"))}
              {field("Age", "", () => undefined, { disabled: true })}
              {field("Birth Sex", criteria.sex, set("sex"))}
            </fieldset>
            <fieldset className={styles.group} aria-label="Identifiers">
              {field("SSN", "", () => undefined, { disabled: true })}
              {field("Policy Num", "", () => undefined, { disabled: true })}
              {field("Email", criteria.email, set("email"))}
              {field("Phone Number", criteria.phone, set("phone"))}
            </fieldset>
          </div>
          <div className={styles.counts} aria-live="polite">
            <div className={styles.countBox}>
              <p className={styles.countTitle}>Best Match Records Found (Weight Range)</p>
              <p className={styles.countLine}>
                Best (25+) <span className={`${styles.chip} ${styles.best}`}>{page?.best ?? 0}</span>
                Probable (16-24) <span className={`${styles.chip} ${styles.probable}`}>{page?.probable ?? 0}</span>
                Possible (13-15) <span className={`${styles.chip} ${styles.possible}`}>{page?.possible ?? 0}</span>
              </p>
            </div>
            <div className={styles.countBox}>
              <p className={styles.countTitle}>Records Found</p>
              <p className={styles.countLine}>
                Total <span className={styles.total}>{page?.total ?? 0}</span>
              </p>
            </div>
          </div>
        </>
      ) : mode === "accessed" ? (
        <h3 className={styles.recent}>Recently Accessed</h3>
      ) : (
        <div className={styles.numberRow}>
          {field(modeLabel, number, setNumber, { ref: lastRef })}
        </div>
      )}

      <div className={styles.grid}>
        <div className={styles.head} aria-hidden="true">
          <span />
          <span />
          <span />
          <span>
            Med Rec Num
            <br />
            Soc Sec Num
          </span>
          <span>Name</span>
          <span>
            Birthdate
            <br />
            Age/Birth Sex
          </span>
          <span>
            Address
            <br />
            Primary Phone
          </span>
          <span>Other Names</span>
          <span>Primary Care Prov</span>
        </div>
        <div
          role="listbox"
          tabIndex={0}
          aria-label="Patient Lookup results"
          aria-activedescendant={rows[active] ? `${id}-row-${active}` : undefined}
          className={styles.rows}
          onKeyDown={onListKeyDown}
          onClick={(e) => {
            const i = rowIndex(e.target);
            if (i !== null) setActive(i);
          }}
          onDoubleClick={(e) => {
            const i = rowIndex(e.target);
            if (i !== null) choose(rows[i]);
          }}
        >
          {rows.map((r, i) => (
            <div
              key={`${r.mrn}-${i}`}
              id={`${id}-row-${i}`}
              role="option"
              aria-selected={i === active}
              data-index={i}
              className={`${styles.row} ${i === active ? styles.activeRow : ""}`}
            >
              <span className={styles.info} aria-hidden="true">
                i
              </span>
              <span className={styles.weight}>{mode === "best_match" ? r.weight : ""}</span>
              <Silhouette />
              <span>
                {r.mrn}
                <br />
                {r.soc_sec_num}
              </span>
              <span>{r.name}</span>
              <span>
                {longDate(r.birthdate)}
                <br />
                {r.age}/{r.birth_sex}
              </span>
              <span>
                {r.address}
                <br />
                {r.city_line}
                <br />
                {r.phone}
              </span>
              <span>{r.other_names}</span>
              <span>{r.primary_care_prov}</span>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
