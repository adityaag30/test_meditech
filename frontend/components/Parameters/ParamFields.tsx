"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FieldGrid } from "@/components/common/FieldGrid";
import { LookupField } from "@/components/common/LookupField";
import { yesNo, type YesNo } from "./types";
import styles from "./Parameters.module.css";

/** Boxed section; `caption` draws the blue title bar ("Main Provider Options", "Newborn Data"). */
export function Panel({
  caption,
  width,
  plain = false,
  children,
}: {
  caption?: string;
  /** Width at 1920 px. */
  width?: number;
  plain?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const style = { width: width ? `min(100%, ${width}px)` : undefined } as CSSProperties;
  return (
    <section
      className={[styles.panel, plain ? styles.plain : ""].join(" ")}
      style={style}
      aria-labelledby={caption ? id : undefined}
    >
      {caption ? (
        <h3 id={id} className={styles.caption}>
          {caption}
        </h3>
      ) : null}
      <div className={styles.panelBody}>{children}</div>
    </section>
  );
}

/** One label / value row of `Fields`. */
export interface ParamField {
  id: string;
  label: string;
  required?: boolean;
  /** Read-only text (view mode). */
  text: string;
  /** Edit-mode control; its id must be `inputId`. Omitted = the value stays read-only. */
  control?: (inputId: string) => ReactNode;
}

/**
 * Label / value rows: blue label cells on grey values in View mode (FieldGrid "blue"), labels on
 * the section with input boxes in Edit mode.
 */
export function Fields({
  fields,
  editing,
  labelWidth = "max-content",
  valueWidth = "minmax(150px, 1fr)",
  width,
  leftLabels = false,
  boxed = false,
  helpLabels = false,
}: {
  fields: ParamField[];
  editing: boolean;
  labelWidth?: string;
  valueWidth?: string;
  width?: number;
  /** Edit mode: labels flush left (Main / Stat Reports) instead of right-aligned. */
  leftLabels?: boolean;
  /** Edit mode: rows sit in their own bordered box. */
  boxed?: boolean;
  /** Every label carries the (?) field-help marker. */
  helpLabels?: boolean;
}) {
  const baseId = useId();
  const style = { width: width ? `min(100%, ${width}px)` : undefined } as CSSProperties;
  const grid = (
    <div className={styles.fields} style={boxed && editing ? undefined : style}>
      <FieldGrid
        variant={editing ? "plain" : "blue"}
        mode={editing ? "edit" : "view"}
        className={[editing && leftLabels ? styles.leftLabels : "", helpLabels ? styles.helpLabels : ""].join(" ") || undefined}
        labelWidth={labelWidth}
        valueWidth={valueWidth}
        rows={fields.map((f) => {
          const inputId = `${baseId}-${f.id}`;
          const editable = editing && f.control;
          return {
            id: f.id,
            label: f.label,
            required: f.required,
            htmlFor: editing ? inputId : undefined,
            value: editable ? (
              f.control?.(inputId)
            ) : editing ? (
              <input id={inputId} className={styles.input} value={f.text} readOnly />
            ) : (
              <span className={styles.valueText}>{f.text}</span>
            ),
          };
        })}
      />
    </div>
  );
  return boxed && editing ? <Panel width={width}>{grid}</Panel> : grid;
}

export function TextInput({
  id,
  value,
  onChange,
  maxLength = 40,
  inputMode,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  inputMode?: "numeric" | "text";
}) {
  return (
    <input
      id={id}
      className={styles.input}
      value={value}
      maxLength={maxLength}
      inputMode={inputMode}
      autoComplete="off"
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** Option list field (green drop-down while focused). `options`: [value, caption]. */
export function OptionSelect<V extends string>({
  id,
  value,
  options,
  onChange,
  focusOnMount = false,
}: {
  id: string;
  value: V;
  options: Array<[V, string]>;
  onChange: (value: V) => void;
  /** Takes focus when the edit form opens (the screen's first field). */
  focusOnMount?: boolean;
}) {
  const ref = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (focusOnMount) ref.current?.focus();
  }, [focusOnMount]);
  return (
    <select ref={ref} id={id} className={styles.select} value={value} onChange={(e) => onChange(e.target.value as V)}>
      {options.map(([v, caption]) => (
        <option key={v} value={v}>
          {caption}
        </option>
      ))}
    </select>
  );
}

const YES_NO: Array<["" | "Y" | "N", string]> = [
  ["", ""],
  ["Y", "Yes"],
  ["N", "No"],
];

export function YesNoSelect({ id, value, onChange }: { id: string; value: YesNo; onChange: (value: YesNo) => void }) {
  const current = value === null ? "" : value ? "Y" : "N";
  return (
    <OptionSelect
      id={id}
      value={current}
      options={YES_NO}
      onChange={(v) => onChange(v === "" ? null : v === "Y")}
    />
  );
}

/** Yes/No row helper. */
export function yesNoField(
  id: string,
  label: string,
  value: YesNo,
  onChange: (value: YesNo) => void,
  required = false,
): ParamField {
  return {
    id,
    label,
    required,
    text: yesNo(value),
    control: (inputId) => <YesNoSelect id={inputId} value={value} onChange={onChange} />,
  };
}

/** Text row helper. */
export function textField(
  id: string,
  label: string,
  value: string,
  onChange?: (value: string) => void,
  maxLength = 40,
): ParamField {
  return {
    id,
    label,
    text: value,
    control: onChange ? (inputId) => <TextInput id={inputId} value={value} onChange={onChange} maxLength={maxLength} /> : undefined,
  };
}

/**
 * Value cell with a lookup arrow. Typed text is only a search: the stored value changes when an
 * entry is picked in the lookup, which opens with the typed text (arrow, F9 or Alt+Down).
 */
export function LookupInput({
  id,
  text,
  lookupLabel,
  onLookup,
}: {
  id: string;
  text: string;
  lookupLabel: string;
  onLookup: (search: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <LookupField
      id={id}
      value={draft ?? text}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={(e) => {
        // Keep the typed search when focus moves to the field's own lookup arrow.
        if (e.relatedTarget?.getAttribute("aria-label") !== lookupLabel) setDraft(null);
      }}
      lookupLabel={lookupLabel}
      onLookup={() => {
        onLookup(draft ?? "");
        setDraft(null);
      }}
    />
  );
}
