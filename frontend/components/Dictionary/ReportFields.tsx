"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { LookupField } from "@/components/common/LookupField";
import type { RadioDef } from "@/lib/dictionaries/types";
import styles from "./Report.module.css";

/** A bordered radio group with its caption on top (vertical or horizontal options). */
export function RadioGroup({
  def,
  value,
  onChange,
}: {
  def: RadioDef;
  value: string;
  onChange: (value: string) => void;
}) {
  const name = useId();
  return (
    <fieldset className={`${styles.radioGroup} ${def.orientation === "horizontal" ? styles.horizontal : ""}`}>
      <legend className={styles.legend}>{def.label}</legend>
      <div className={styles.options}>
        {def.options.map((o) => (
          <label key={o.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const VISIBLE_ROWS = 5;

/** Default box width: 290 px, widened so a long header stays on one line (≈9.2 px a character at 16 px). */
const headerFit = (label: string) => Math.max(290, Math.ceil(label.length * 9.2) + 36);

export interface ListItem {
  key: string;
  label: string;
}

/** Scrolling list box with a header, an entry row (type + Enter, or lookup arrow) and + / × tools. */
export function EntryListBox({
  label,
  items,
  onAdd,
  onRemove,
  onLookup,
  rowTools,
  wide = false,
  width,
}: {
  label: string;
  /** Box width at 1920 (CSS px). */
  width?: number;
  items: ListItem[];
  onAdd: (mnemonic: string) => void;
  onRemove: (key: string) => void;
  onLookup: () => void;
  rowTools: boolean;
  wide?: boolean;
}) {
  const headerId = useId();
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const filler = Math.max(0, VISIBLE_ROWS - items.length - 1);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (text.trim()) onAdd(text.trim());
      setText("");
    }
  };

  return (
    <div
      className={`${styles.listBox} ${wide ? styles.listWide : ""}`}
      style={{ "--list-width": `${width ?? headerFit(label)}px` } as CSSProperties}
    >
      <div className={styles.listHeader} id={headerId}>
        {label}
      </div>
      <ul className={`${styles.listRows} scroll-rail`} aria-labelledby={headerId}>
        {items.map((item) => (
          <li key={item.key}>
            <button
              type="button"
              className={`${styles.listRow} ${selected === item.key ? styles.listRowSelected : ""}`}
              aria-pressed={selected === item.key}
              onClick={() => setSelected(selected === item.key ? null : item.key)}
            >
              {item.label}
            </button>
          </li>
        ))}
        <li>
          <LookupField
            ref={inputRef}
            className={styles.listInput}
            aria-label={`Add ${label}`}
            lookupLabel={`Look up ${label}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            onLookup={onLookup}
          />
        </li>
        {Array.from({ length: filler }, (_, i) => (
          <li key={`empty-${i}`} className={styles.listEmpty} aria-hidden="true" />
        ))}
      </ul>
      {rowTools ? (
        <div className={styles.rowTools}>
          <button type="button" className={styles.tool} aria-label={`Add a ${label} row`} onClick={() => inputRef.current?.focus()}>
            +
          </button>
          <button
            type="button"
            className={styles.tool}
            aria-label={`Remove the selected ${label} row`}
            disabled={!selected}
            onClick={() => {
              if (selected) onRemove(selected);
              setSelected(null);
            }}
          >
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** "From Mnemonic" / "Thru Mnemonic" pair; required (asterisk) when the include mode is Range. */
export function RangeFields({
  required,
  from,
  thru,
  onChange,
  onLookup,
  label,
  inputWidth,
}: {
  /** Input width at 1920 (CSS px). */
  inputWidth?: number;
  required: boolean;
  from: string;
  thru: string;
  onChange: (field: "from" | "thru", value: string) => void;
  onLookup: (field: "from" | "thru") => void;
  label: string;
}) {
  const fromId = useId();
  const thruId = useId();
  const rows: Array<["from" | "thru", string, string, string]> = [
    ["from", fromId, "From Mnemonic", from],
    ["thru", thruId, "Thru Mnemonic", thru],
  ];
  return (
    <div
      className={styles.range}
      style={inputWidth ? ({ "--range-input-width": `${inputWidth}px` } as CSSProperties) : undefined}
    >
      {rows.map(([field, id, text, value]) => (
        <div key={field} className={styles.rangeRow}>
          <label htmlFor={id} className={styles.rangeLabel}>
            {required ? <span aria-hidden="true">* </span> : null}
            {text}
          </label>
          <LookupField
            id={id}
            className={styles.rangeInput}
            required={required}
            aria-required={required}
            lookupLabel={`Look up ${text} (${label})`}
            value={value}
            onChange={(e) => onChange(field, e.target.value)}
            onLookup={() => onLookup(field)}
          />
        </div>
      ))}
    </div>
  );
}

/** A bordered column of checkboxes (Audit "Action" / "Run"). */
export function CheckGroup({
  boxes,
  values,
  onChange,
  label,
}: {
  boxes: Array<{ key: string; label: string }>;
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  label: string;
}) {
  return (
    <fieldset className={styles.checkGroup}>
      <legend className={styles.visuallyHidden}>{label}</legend>
      {boxes.map((b) => (
        <label key={b.key} className={styles.option}>
          <input
            type="checkbox"
            checked={values[b.key] === "yes"}
            onChange={(e) => onChange(b.key, e.target.checked ? "yes" : "no")}
          />
          {b.label}
        </label>
      ))}
    </fieldset>
  );
}
