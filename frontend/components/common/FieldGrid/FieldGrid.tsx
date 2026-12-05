import { forwardRef, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import styles from "./FieldGrid.module.css";

export interface FieldRow {
  id: string;
  label: string;
  value: ReactNode;
  /** Id of the control inside `value`, in edit mode; renders a <label htmlFor>. */
  htmlFor?: string;
  required?: boolean;
}

export interface FieldGridProps {
  rows: FieldRow[];
  /** `blue`: label cells on blue (dictionary records); `plain`: labels on the section background. */
  variant?: "blue" | "plain";
  /** `view` renders a description list; `edit` renders labelled controls. */
  mode?: "view" | "edit";
  /** Grid track of the label column at 1920 px, e.g. "266px" or "minmax(0, 1fr)". */
  labelWidth?: string;
  /** Grid track of the value column. */
  valueWidth?: string;
  className?: string;
}

/** Label / value rows used by every record and parameter screen. */
export function FieldGrid({
  rows,
  variant = "blue",
  mode = "view",
  labelWidth = "max-content",
  valueWidth = "minmax(0, 1fr)",
  className,
}: FieldGridProps) {
  const style = { "--field-cols": `${labelWidth} ${valueWidth}` } as CSSProperties;
  const cls = [styles.grid, styles[variant], className].filter(Boolean).join(" ");

  if (mode === "view") {
    return (
      <dl className={cls} style={style}>
        {rows.map((r) => (
          <div key={r.id} className={styles.row}>
            <dt className={styles.label}>
              {r.required ? <span aria-hidden="true">* </span> : null}
              {r.label}
            </dt>
            <dd className={styles.value}>{r.value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className={cls} style={style}>
      {rows.map((r) => (
        <div key={r.id} className={styles.row}>
          {r.htmlFor ? (
            <label htmlFor={r.htmlFor} className={styles.label}>
              {r.required ? <span aria-hidden="true">* </span> : null}
              {r.label}
            </label>
          ) : (
            <span className={styles.label}>
              {r.required ? <span aria-hidden="true">* </span> : null}
              {r.label}
            </span>
          )}
          <div className={styles.value}>{r.value}</div>
        </div>
      ))}
    </div>
  );
}

/** Read-only value cell content (greyed when `muted`). */
export function FieldText({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return <span className={[styles.text, muted ? styles.muted : ""].join(" ")}>{children}</span>;
}

/** Text input styled as a value cell; turns green while focused, as in the product. */
export const FieldInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function FieldInput({ className, ...rest }, ref) {
    return <input ref={ref} className={[styles.input, className].filter(Boolean).join(" ")} {...rest} />;
  },
);
