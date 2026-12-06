"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LookupField } from "@/components/common/LookupField";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import styles from "./Report.module.css";

function Required() {
  return (
    <span className={styles.required} aria-hidden="true">
      *
    </span>
  );
}

/** One required lookup row of the report criteria ("* Version", "* Grouper Name"). */
export function KeyFieldRow({
  label,
  value,
  onSubmit,
  onLookup,
  autoFocusEmpty = false,
}: {
  label: string;
  /** Text shown (e.g. "Version 43.1"). */
  value: string;
  /** Take focus on arrival while empty (the product opens on the first empty field, green). */
  autoFocusEmpty?: boolean;
  /** Typed text confirmed with Enter. */
  onSubmit: (text: string) => void;
  onLookup: () => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (autoFocusEmpty && !value) inputRef.current?.focus();
  }, [autoFocusEmpty, value]);
  return (
    <div className={styles.versionRow}>
      <label htmlFor={id} className={styles.versionLabel}>
        <Required />
        {label}
      </label>
      <LookupField
        ref={inputRef}
        id={id}
        lookupLabel={`Look up ${label}`}
        value={text}
        required
        onChange={(e) => setText(e.target.value)}
        onLookup={onLookup}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit(text.trim());
          }
        }}
      />
    </div>
  );
}

function DateField({
  label,
  value,
  required,
  onChange,
  onLookup,
}: {
  label: string;
  value: string;
  required: boolean;
  onChange: (iso: string) => void;
  onLookup: () => void;
}) {
  const id = useId();
  const [text, setText] = useState(value ? formatDateOnly(value) : "");
  useEffect(() => setText(value ? formatDateOnly(value) : ""), [value]);
  const commit = () => {
    const parsed = parseShortDate(text);
    onChange(parsed ?? "");
    if (!parsed) setText("");
  };
  return (
    <>
      <label htmlFor={id} className={styles.versionLabel}>
        {required ? <Required /> : null}
        {label}
      </label>
      <LookupField
        id={id}
        lookupLabel={`Choose ${label}`}
        value={text}
        required={required}
        maxLength={10}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onLookup={onLookup}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
      />
    </>
  );
}

/** "* Effective Date From" / "* Effective Date Thru" box; the arrows open the Date dialog. */
export function DateRangeFields({
  from,
  thru,
  fromRequired = true,
  onChange,
  onLookup,
}: {
  from: string;
  thru: string;
  fromRequired?: boolean;
  onChange: (field: "from" | "thru", iso: string) => void;
  onLookup: (field: "from" | "thru") => void;
}) {
  return (
    <div className={`${styles.versionRow} ${styles.dateRows}`}>
      <DateField
        label="Effective Date From"
        value={from}
        required={fromRequired}
        onChange={(v) => onChange("from", v)}
        onLookup={() => onLookup("from")}
      />
      <DateField label="Effective Date Thru" value={thru} required onChange={(v) => onChange("thru", v)} onLookup={() => onLookup("thru")} />
    </div>
  );
}

/** "08/14/26 04:35" → local "2026-08-14T04:35"; null when not a valid date and 24-hour time. */
function parseShortDateTime(text: string): string | null {
  const m = /^(\S+)(?:\s+(\d{1,2}):?(\d{2}))?$/.exec(text.trim());
  const day = m ? parseShortDate(m[1]) : null;
  if (!m || !day) return null;
  const hour = Number(m[2] ?? 0);
  const minute = Number(m[3] ?? 0);
  if (hour > 23 || minute > 59) return null;
  return `${day}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function formatShortDateTime(local: string): string {
  const [day, time] = local.split("T");
  return day ? `${formatDateOnly(day)} ${time ?? "00:00"}` : "";
}

function DateTimeField({
  label,
  value,
  onChange,
  onLookup,
}: {
  label: string;
  value: string;
  onChange: (local: string) => void;
  onLookup: () => void;
}) {
  const id = useId();
  const [text, setText] = useState(value ? formatShortDateTime(value) : "");
  useEffect(() => setText(value ? formatShortDateTime(value) : ""), [value]);
  const commit = () => {
    const parsed = parseShortDateTime(text);
    onChange(parsed ?? "");
    if (!parsed) setText("");
  };
  return (
    <>
      <label htmlFor={id} className={styles.versionLabel}>
        <Required />
        {label}
      </label>
      <LookupField
        id={id}
        lookupLabel={`Choose ${label}`}
        value={text}
        required
        maxLength={16}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onLookup={onLookup}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
      />
    </>
  );
}

/** "* From Date/Time" / "* Thru Date/Time" (Audit); the arrows open the Date / Time dialog. */
export function DateTimeRangeFields({
  from,
  thru,
  onChange,
  onLookup,
}: {
  from: string;
  thru: string;
  onChange: (field: "from" | "thru", local: string) => void;
  onLookup: (field: "from" | "thru") => void;
}) {
  return (
    <div className={`${styles.versionRow} ${styles.dateRows} ${styles.dateTimeRows}`}>
      <DateTimeField label="From Date/Time" value={from} onChange={(v) => onChange("from", v)} onLookup={() => onLookup("from")} />
      <DateTimeField label="Thru Date/Time" value={thru} onChange={(v) => onChange("thru", v)} onLookup={() => onLookup("thru")} />
    </div>
  );
}
