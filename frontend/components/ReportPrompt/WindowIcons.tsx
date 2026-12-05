import styles from "./ReportPrompt.module.css";

/** The small glyph row at the foot of the window's green column (decorative). */
export function WindowIcons() {
  return (
    <div className={styles.icons} aria-hidden="true">
      <svg viewBox="0 0 16 16" width="14" height="14">
        <path d="M5 5.5a3 3 0 1 1 4.2 2.7c-.8.4-1.2.9-1.2 1.7v.6" stroke="currentColor" strokeWidth="1.6" fill="none" />
        <circle cx="8" cy="13.4" r="1" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 16 16" width="14" height="14">
        <path d="M6.5 9.5l3-3M5 7.5 3.4 9.1a2.4 2.4 0 0 0 3.5 3.5L8.5 11M11 8.5l1.6-1.6a2.4 2.4 0 0 0-3.5-3.5L7.5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
      <svg viewBox="0 0 16 16" width="14" height="14">
        <rect x="3" y="7" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
      <svg viewBox="0 0 16 16" width="14" height="14">
        <rect x="2" y="4" width="12" height="8.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M2 4.5 8 9l6-4.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
      <svg viewBox="0 0 16 16" width="14" height="14">
        <path d="M8 2 15 14H1z" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M8 6.5v3.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8" cy="12" r=".9" fill="currentColor" />
      </svg>
    </div>
  );
}
