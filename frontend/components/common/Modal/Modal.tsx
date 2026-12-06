"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import styles from "./Modal.module.css";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Open dialogs, innermost last: only the top one answers Esc / Tab (a lookup over Print Destination). */
const openStack: symbol[] = [];

/**
 * Returns focus to the control that opened the dialog. A lookup arrow is only drawn while its field
 * has focus, so when it cannot take focus directly its field is focused first, which shows it again.
 */
function restoreFocus(el: HTMLElement | null) {
  if (!el || !el.isConnected) return;
  el.focus();
  if (document.activeElement === el) return;
  const field = el.parentElement?.querySelector<HTMLElement>("input:not([disabled]), select, textarea");
  field?.focus();
  el.focus();
  if (document.activeElement !== el) field?.focus();
}

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Right-hand green column (sort keys, Preview/Print/…). */
  panel?: ReactNode;
  /** Footer groups: start (Prior / Next), end (Cancel / OK). */
  footerStart?: ReactNode;
  footerCenter?: ReactNode;
  footerEnd?: ReactNode;
  /** Green strip under the title bar (lookup dialogs). */
  headerStrip?: boolean;
  /** Text centred in the green strip (Location Lookup "Types: Department, Inpatient, Outpatient"). */
  headerStripText?: ReactNode;
  /** Width at 1920 px; the dialog shrinks with the viewport. */
  width?: number;
  /** Height at 1920 px; omit to size to content. */
  height?: number;
  /** Element to focus first; defaults to the first focusable element in the body. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Grows past `width` to fit its content (message boxes whose text stays on one line). */
  fitContent?: boolean;
}

/** Dialog with the dark title bar and red close box; traps focus, Esc / backdrop close. */
export function Modal({
  open,
  title,
  onClose,
  children,
  panel,
  footerStart,
  footerCenter,
  footerEnd,
  headerStrip = false,
  headerStripText,
  width = 940,
  height,
  initialFocusRef,
  fitContent = false,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const token = Symbol("dialog");
    openStack.push(token);
    // Listening on the document keeps the dialog element itself free of handlers
    // while still trapping Tab and closing on Esc.
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || openStack[openStack.length - 1] !== token) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!nodes.length) {
        e.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const inside = dialog.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const at = openStack.indexOf(token);
      if (at >= 0) openStack.splice(at, 1);
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const target =
      initialFocusRef?.current ??
      bodyRef.current?.querySelector<HTMLElement>(FOCUSABLE) ??
      dialogRef.current;
    target?.focus();
    return () => restoreFocus(previouslyFocused);
  }, [open, mounted, initialFocusRef]);

  if (!open || !mounted) return null;

  const style = {
    "--modal-w": `${width}px`,
    ...(height ? { "--modal-h": `${height}px` } : {}),
  } as CSSProperties;
  const hasFooter = Boolean(footerStart || footerCenter || footerEnd);

  return createPortal(
    <div className={styles.layer}>
      <div className={styles.backdrop} aria-hidden="true" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={[styles.dialog, height ? styles.fixedHeight : "", fitContent ? styles.fitContent : ""]
          .filter(Boolean)
          .join(" ")}
        style={style}
      >
        <div className={styles.titleBar}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.close} aria-label={`Close ${title}`} onClick={onClose}>
            <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
        <div className={[styles.frame, panel ? styles.withPanel : ""].filter(Boolean).join(" ")}>
          <div className={styles.mainColumn}>
            {headerStrip ? (
              <div className={[styles.headerStrip, headerStripText ? styles.headerStripText : ""].filter(Boolean).join(" ")}>
                {headerStripText}
              </div>
            ) : null}
            <div ref={bodyRef} className={styles.body}>
              {children}
            </div>
            {hasFooter ? (
              <div className={styles.footer}>
                <div className={styles.footerGroup}>{footerStart}</div>
                <div className={styles.footerGroup}>{footerCenter}</div>
                <div className={`${styles.footerGroup} ${styles.footerEnd}`}>{footerEnd}</div>
              </div>
            ) : null}
          </div>
          {panel ? <div className={styles.panel}>{panel}</div> : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
