import type { ReactNode } from "react";
import styles from "./BottomBar.module.css";

export interface BottomBarProps {
  /** Left group ("Change Version"). */
  start?: ReactNode;
  /** Centred group ("History", "Subdivisions", "Echart EMR …"). */
  center?: ReactNode;
  /** Right group ("Cancel OK", "Cancel Save"). */
  end?: ReactNode;
  label?: string;
}

/** Green footer bar holding the screen's buttons in three groups. */
export function BottomBar({ start, center, end, label = "Screen actions" }: BottomBarProps) {
  return (
    <footer className={styles.bar} aria-label={label}>
      <div className={styles.start}>{start}</div>
      <div className={styles.center}>{center}</div>
      <div className={styles.end}>{end}</div>
    </footer>
  );
}
