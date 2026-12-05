"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import styles from "./RoutineFields.module.css";

export interface PickFieldProps {
  label: ReactNode;
  /** Accessible name when `label` holds markup (required "*"). */
  name: string;
  value: string;
  active: boolean;
  onFocus: () => void;
  onPick: () => void;
  required?: boolean;
  className?: string;
}

/** Label + value cell that opens a lookup or date picker; green with the field arrow while active. */
export function PickField({ label, name, value, active, onFocus, onPick, required, className }: PickFieldProps) {
  const id = useId();
  return (
    <div className={[styles.pickRow, className].filter(Boolean).join(" ")}>
      <span className={styles.fieldLabel} id={`${id}-label`}>
        {required ? <span aria-hidden="true">* </span> : null}
        {label}
      </span>
      <button
        type="button"
        className={`${styles.pickButton} ${active ? styles.active : ""}`}
        aria-label={value ? `${name} ${value}` : name}
        onFocus={onFocus}
        onClick={() => {
          onFocus();
          onPick();
        }}
      >
        <span>{value}</span>
        {active ? <span className={styles.arrow} aria-hidden="true" /> : null}
      </button>
    </div>
  );
}

export interface RadioBoxProps<T extends string> {
  legend?: ReactNode;
  name: string;
  options: Array<{ value: T; label: string }>;
  value: T | null;
  onChange: (value: T) => void;
  required?: boolean;
  /** Lay options out in a row instead of a column. */
  inline?: boolean;
  /** Options per column of a column-major radio grid (the Errors "Record" box). */
  rows?: number;
  className?: string;
  /** Accessible name when the box has no visible legend. */
  ariaLabel?: string;
}

/** Titled box of radio buttons (Select From, Type, Record, Initialize Mode). */
export function RadioBox<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  required,
  inline,
  rows,
  className,
  ariaLabel,
}: RadioBoxProps<T>) {
  const style = rows ? ({ "--radio-rows": rows } as CSSProperties) : undefined;
  return (
    <fieldset className={[styles.radioBox, className].filter(Boolean).join(" ")} aria-label={legend ? undefined : ariaLabel}>
      {legend ? (
        <legend className={styles.radioLegend}>
          {required ? <span aria-hidden="true">* </span> : null}
          {legend}
        </legend>
      ) : null}
      <div className={inline ? styles.radioRow : rows ? styles.radioGrid : styles.radioColumn} style={style}>
        {options.map((o) => (
          <label key={o.value} className={styles.radio}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
