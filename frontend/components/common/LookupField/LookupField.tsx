"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import styles from "./LookupField.module.css";

export interface LookupFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Accessible name of the arrow button, e.g. "Look up ICD Diagnosis". */
  lookupLabel: string;
  onLookup: () => void;
}

/** Value cell with a lookup arrow; turns green while focused, as product fields do. */
export const LookupField = forwardRef<HTMLInputElement, LookupFieldProps>(function LookupField(
  { lookupLabel, onLookup, className, disabled, readOnly, ...rest },
  ref,
) {
  return (
    <span className={[styles.field, className].filter(Boolean).join(" ")}>
      <input
        ref={ref}
        className={styles.input}
        disabled={disabled}
        readOnly={readOnly}
        autoComplete="off"
        {...rest}
        onKeyDown={(e) => {
          if (e.key === "F9" || (e.key === "ArrowDown" && e.altKey)) {
            e.preventDefault();
            onLookup();
          }
          rest.onKeyDown?.(e);
        }}
      />
      {disabled || readOnly ? null : (
        <button type="button" className={styles.arrow} aria-label={lookupLabel} onClick={onLookup}>
          <svg viewBox="0 0 10 6" width="9" height="6" aria-hidden="true">
            <path d="M0 0h10L5 6z" fill="currentColor" />
          </svg>
        </button>
      )}
    </span>
  );
});
