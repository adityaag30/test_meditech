import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./TitleBar.module.css";

export interface TitleBarProps {
  /** Screen title, e.g. <b>ICD Diagnosis Dictionary</b> (EF2 TEST - TEST). */
  title: ReactNode;
  /** Where "Return To" goes (the Main Menu by default). */
  returnHref?: string;
  /** Where "Close" goes; omit to render Close as a disabled tile (Main Menu). */
  closeHref?: string;
  onClose?: () => void;
  /** Signed-in user's initials for the User tile. */
  userInitials?: string;
  /** Shown only below 1024 px: the action panel collapsed into a menu. */
  compactMenu?: ReactNode;
}

/** Dark title bar: E tile + "Return To", screen title, More / Help / User / Close tiles. */
export function TitleBar({
  title,
  returnHref = "/test",
  closeHref,
  onClose,
  userInitials,
  compactMenu,
}: TitleBarProps) {
  return (
    <header className={styles.bar}>
      <Link href={returnHref} className={styles.logo} aria-label="Return To">
        <span className={styles.logoTile} aria-hidden="true">
          E
        </span>
        <span className={styles.logoLabel}>Return To</span>
      </Link>
      <h1 className={styles.title}>{title}</h1>
      {compactMenu ? <div className={styles.compactMenu}>{compactMenu}</div> : null}
      <div className={styles.tiles}>
        <button type="button" className={`${styles.tile} ${styles.optional}`}>
          <MoreIcon />
          <span className={styles.tileLabel}>More</span>
        </button>
        <button type="button" className={`${styles.tile} ${styles.optional}`}>
          <HelpIcon />
          <span className={styles.tileLabel}>Help</span>
        </button>
        <button type="button" className={styles.tile} aria-label="User">
          <span className={styles.avatar} aria-hidden="true">
            {userInitials ?? <UserGlyph />}
          </span>
          <span className={styles.tileLabel}>User</span>
        </button>
        {closeHref ? (
          <Link href={closeHref} className={styles.tile}>
            <CloseIcon />
            <span className={styles.tileLabel}>Close</span>
          </Link>
        ) : (
          <button
            type="button"
            className={styles.tile}
            onClick={onClose}
            disabled={!onClose}
          >
            <CloseIcon />
            <span className={styles.tileLabel}>Close</span>
          </button>
        )}
      </div>
    </header>
  );
}

function MoreIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="4" cy="12" r="2.6" fill="currentColor" />
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      <circle cx="20" cy="12" r="2.6" fill="currentColor" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="currentColor" />
      <path
        d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1-1.5 2.1v.6"
        fill="none"
        stroke="var(--color-titlebar-bg)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.8" r="1.3" fill="var(--color-titlebar-bg)" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="currentColor" />
      <path
        d="M8 8l8 8M16 8l-8 8"
        stroke="var(--color-titlebar-bg)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UserGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <circle cx="12" cy="8" r="4.5" fill="currentColor" />
      <path d="M3 22c0-5 4-8 9-8s9 3 9 8z" fill="currentColor" />
    </svg>
  );
}
