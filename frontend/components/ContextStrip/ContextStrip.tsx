import type { ReactNode } from "react";
import styles from "./ContextStrip.module.css";

export interface ContextField {
  label?: string;
  value: ReactNode;
}

export interface ContextStripProps {
  /** Label/value pairs on one line ("HIM Dept: SEFHIM", "Job: PARA.IT3M"). */
  fields?: ContextField[];
  /** Free-form content instead of fields (patient banner, centred section heading). */
  children?: ReactNode;
  /** Right-hand content, bottom-aligned (session date/time). */
  aside?: ReactNode;
  /** Thin band (parameter screens: only the Last Edit stamp at the right). */
  compact?: boolean;
}

/** Green context band under the title bar; content is per screen. */
export function ContextStrip({ fields, children, aside, compact = false }: ContextStripProps) {
  return (
    <div className={compact ? `${styles.strip} ${styles.compact}` : styles.strip}>
      <div className={styles.content}>
        {fields ? (
          <dl className={styles.fields}>
            {fields.map((f, i) => (
              <div key={f.label ?? i} className={styles.field}>
                {f.label ? <dt className={styles.label}>{f.label}:</dt> : null}
                <dd className={styles.value}>{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children}
      </div>
      {aside ? <div className={styles.aside}>{aside}</div> : null}
    </div>
  );
}
