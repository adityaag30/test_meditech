import { TitleBar } from "@/components/TitleBar";
import styles from "./MainMenu.module.css";

export type LaunchPhase = "dim" | "shell";

/**
 * While a routine opens: first the menu dims with the chosen row still highlighted, then the bare
 * shell ("MEDITECH Health Care Information System" over an empty workspace) until it renders.
 */
export function LaunchTransition({ phase, label }: { phase: LaunchPhase; label: string }) {
  if (phase === "dim") {
    return (
      <div className={styles.dim} role="status" aria-live="polite">
        <span className={styles.srOnly}>Opening {label}</span>
      </div>
    );
  }
  return (
    <div className={styles.shell} role="status" aria-live="polite" aria-busy="true">
      <TitleBar title="MEDITECH Health Care Information System" />
      <div className={styles.shellWorkspace}>
        <span className={styles.srOnly}>Opening {label}</span>
      </div>
    </div>
  );
}
