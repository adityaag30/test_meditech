import Link from "next/link";
import { useId } from "react";
import styles from "./ReportsMenu.module.css";

export interface ReportsMenuItem {
  label: string;
  /** Route of the report screen; items without one are offered greyed. */
  href?: string;
}

export interface ReportsMenuProps {
  /** Heading of the menu box, e.g. "Abstracting Reports". */
  title: string;
  items: ReportsMenuItem[];
  /** "top" (default): a fixed distance below the strip; "center": centred in the workspace. */
  placement?: "top" | "center";
}

/** A desktop's Reports mode: a centred titled list of the report screens it can open. */
export function ReportsMenu({ title, items, placement = "top" }: ReportsMenuProps) {
  const titleId = useId();
  return (
    <div className={placement === "center" ? `${styles.wrap} ${styles.centered}` : styles.wrap}>
      <nav className={styles.menu} aria-labelledby={titleId}>
        <h3 id={titleId} className={styles.title}>
          {title}
        </h3>
        <ul className={styles.list}>
          {items.map((r) => (
            <li key={r.label}>
              {r.href ? (
                <Link className={styles.item} href={r.href}>
                  {r.label}
                </Link>
              ) : (
                <span className={`${styles.item} ${styles.disabled}`} aria-disabled="true">
                  {r.label}
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
