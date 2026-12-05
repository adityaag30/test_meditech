"use client";

import { useId, useState, type CSSProperties } from "react";
import { LookupField } from "@/components/common/LookupField";
import { PersonLookup } from "@/components/common/PersonLookup";
import { DictionaryEntryLookup } from "./DictionaryEntryLookup";
import type { LookupSource } from "./reports";
import styles from "./ReportPrompt.module.css";

const MIN_ROWS = 4;

export interface RestrictListProps {
  label: string;
  width: number;
  /** Lookup of the rows; null greys the list out. */
  source: LookupSource | null;
  values: string[];
  onChange: (values: string[]) => void;
}

/** "Restrict to" box: a scrolling list of mnemonics, each row typed or picked from the lookup. */
export function RestrictList({ label, width, source, values, onChange }: RestrictListProps) {
  const id = useId();
  const [lookup, setLookup] = useState(false);
  const rows = [...values, ""].concat(Array.from({ length: Math.max(0, MIN_ROWS - values.length - 1) }, () => ""));
  const disabled = source === null;

  const setRow = (index: number, text: string) => {
    const next = [...values];
    const v = text.trim().toUpperCase();
    if (index < next.length) next[index] = v;
    else if (v) next.push(v);
    onChange(next.filter(Boolean).filter((m, i, all) => all.indexOf(m) === i));
  };

  return (
    <div
      className={`${styles.listGroup} ${disabled ? styles.listDisabled : ""}`}
      style={{ "--list-w": `${width}px` } as CSSProperties}
      role="group"
      aria-labelledby={`${id}-caption`}
    >
      <span id={`${id}-caption`} className={styles.listCaption}>
        {label}
      </span>
      <div className={styles.listBody}>
        <ul className={styles.listRows}>
          {rows.map((v, i) => (
            <li key={`${i}-${v}`}>
              <ListRow
                value={v}
                label={`${label} row ${i + 1}`}
                disabled={disabled}
                onCommit={(text) => setRow(i, text)}
                onLookup={() => setLookup(true)}
              />
            </li>
          ))}
        </ul>
        <span className={styles.scrollbar} aria-hidden="true">
          <span>▲</span>
          <span>▼</span>
        </span>
      </div>
      {lookup && source === "user" ? (
        <PersonLookup
          open
          multiple
          initialSelected={values.map((m) => ({ id: m, mnemonic: m, name: m, isProvider: false }))}
          onClose={() => setLookup(false)}
          onConfirm={() => setLookup(false)}
          onConfirmMany={(people) => {
            setLookup(false);
            onChange(people.map((p) => p.mnemonic));
          }}
        />
      ) : null}
      {lookup && source === "scan-station" ? (
        <DictionaryEntryLookup
          slug="scan-station"
          title="Scan Station Lookup"
          multiple
          initialSelected={values}
          onClose={() => setLookup(false)}
          onConfirm={(mnemonics) => {
            setLookup(false);
            onChange(mnemonics);
          }}
        />
      ) : null}
    </div>
  );
}

function ListRow({
  value,
  label,
  disabled,
  onCommit,
  onLookup,
}: {
  value: string;
  label: string;
  disabled: boolean;
  onCommit: (text: string) => void;
  onLookup: () => void;
}) {
  const [text, setText] = useState(value);
  return (
    <LookupField
      aria-label={label}
      className={styles.field}
      value={text}
      maxLength={20}
      disabled={disabled}
      lookupLabel={`Look up ${label}`}
      onLookup={onLookup}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        if (text.trim().toUpperCase() !== value) onCommit(text);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (text.trim().toUpperCase() !== value) onCommit(text);
        }
      }}
    />
  );
}
