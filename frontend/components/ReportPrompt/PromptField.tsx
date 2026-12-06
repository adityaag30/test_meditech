"use client";

import { useEffect, useId, useState } from "react";
import { DateModal } from "@/components/common/DateModal";
import { FacilityLookup } from "@/components/common/FacilityLookup";
import { LookupField } from "@/components/common/LookupField";
import { PersonLookup } from "@/components/common/PersonLookup";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import { ChoiceField } from "./ChoiceField";
import type { FieldDef } from "./reports";
import styles from "./ReportPrompt.module.css";

const FIELD_SELECTOR = 'input:not([disabled]):not([readonly]):not([tabindex="-1"]), [role="combobox"]';

/** First editable prompt field inside `root` (the field that has focus when a prompt opens). */
export function firstField(root: ParentNode | null): HTMLElement | null {
  return root?.querySelector<HTMLElement>(FIELD_SELECTOR) ?? null;
}

/** Moves focus to the prompt field after `from` in its form, as Enter does on these screens. */
export function focusNextField(from: HTMLElement) {
  const form = from.closest("form");
  if (!form) return;
  const fields = Array.from(form.querySelectorAll<HTMLElement>(FIELD_SELECTOR));
  fields[fields.indexOf(from) + 1]?.focus();
}

/** "0700" / "07:00" → "07:00"; null when not a 24-hour time. */
export function parseTime(text: string): string | null {
  const m = /^(\d{1,2}):?(\d{2})$/.exec(text.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

/** Stored value → field text: dates MM/DD/YY, times HHMM. */
export function displayValue(kind: FieldDef["kind"], value: string): string {
  if (!value) return "";
  if (kind === "date") return /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDateOnly(value) : value;
  if (kind === "time") return value.replace(":", "");
  return value;
}

/** Field text → stored value; null when the text is not valid for the kind. */
function parseValue(kind: FieldDef["kind"], text: string): string | null {
  const t = text.trim();
  if (!t) return "";
  if (kind === "date") return parseShortDate(t);
  if (kind === "time") return parseTime(t);
  return kind === "user" || kind === "facility" ? t.toUpperCase() : t;
}

export interface PromptFieldProps {
  field: FieldDef;
  value: string;
  onChange: (value: string) => void;
  /** Invalid entry message ("Invalid date"). */
  onError: (message: string) => void;
  alignEnd?: boolean;
  /** Extra class on the label and value cells (group gap). */
  rowClassName?: string;
}

/** One label / value row of a prompt group: text, date, time, choice, user or facility. */
export function PromptField({ field, value, onChange, onError, alignEnd, rowClassName }: PromptFieldProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const [text, setText] = useState(() => displayValue(field.kind, value));
  const [picking, setPicking] = useState(false);

  useEffect(() => setText(displayValue(field.kind, value)), [field.kind, value]);

  /** Stores the typed text; false when it is not valid for the field. */
  const commit = (): boolean => {
    const parsed = parseValue(field.kind, text);
    if (parsed === null) {
      onError(field.kind === "time" ? "Invalid time" : "Invalid date");
      setText(displayValue(field.kind, value));
      return false;
    }
    if (parsed !== value) onChange(parsed);
    else setText(displayValue(field.kind, value));
    return true;
  };

  const label = (
    <span id={labelId} className={[styles.label, rowClassName].filter(Boolean).join(" ")}>
      {field.required ? (
        <span className={styles.required} aria-hidden="true">
          *
        </span>
      ) : null}
      {field.label}
    </span>
  );

  let control;
  if (field.kind === "choice") {
    control = <ChoiceField labelId={labelId} value={value} options={field.options ?? []} onChange={onChange} />;
  } else if (field.kind === "text") {
    control = (
      <input
        id={id}
        aria-labelledby={labelId}
        aria-required={field.required || undefined}
        className={styles.text}
        value={text}
        maxLength={field.maxLength}
        autoComplete="off"
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (commit()) focusNextField(e.currentTarget);
          }
        }}
      />
    );
  } else {
    control = (
      <LookupField
        id={id}
        aria-labelledby={labelId}
        aria-required={field.required || undefined}
        className={styles.field}
        value={text}
        maxLength={field.kind === "date" ? 10 : field.kind === "time" ? 5 : 20}
        lookupLabel={`Look up ${field.label}`}
        onLookup={() => setPicking(true)}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (commit()) focusNextField(e.currentTarget);
          }
        }}
      />
    );
  }

  return (
    <>
      {label}
      <div className={[styles.value, alignEnd ? styles.valueEnd : "", rowClassName].filter(Boolean).join(" ")}>
        {control}
      </div>
      {field.kind === "date" || field.kind === "time" ? (
        <DateModal
          variant="boxed"
          open={picking}
          timeOnly={field.kind === "time"}
          value={value || null}
          onClose={() => setPicking(false)}
          onConfirm={(v) => {
            setPicking(false);
            onChange(v);
          }}
        />
      ) : null}
      {field.kind === "user" && picking ? (
        <PersonLookup
          open
          initialSearch={text}
          onClose={() => setPicking(false)}
          onConfirm={(person) => {
            setPicking(false);
            onChange(person.mnemonic);
          }}
        />
      ) : null}
      {field.kind === "facility" && picking ? (
        <FacilityLookup
          open
          single
          onClose={() => setPicking(false)}
          onConfirm={(rows) => {
            setPicking(false);
            if (rows[0]) onChange(rows[0].mnemonic);
          }}
        />
      ) : null}
    </>
  );
}
