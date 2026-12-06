"use client";

import { useRef } from "react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import styles from "./ErrorDialog.module.css";

export interface ErrorDialogProps {
  open: boolean;
  onClose: () => void;
  /** First line, e.g. "2 fields need to be filled in."; further lines list the fields. */
  lines: string[];
  title?: string;
  /**
   * Turns the box into a "Confirmation" question with Yes / No (No and the close box call `onClose`);
   * every line reads as plain text.
   */
  onYes?: () => void;
  /** Icon beside the text; defaults to the red error mark (question mark with `onYes`). */
  icon?: "error" | "info" | "question" | "warning";
  /** Caption of the single button ("Close" on Message boxes); defaults to "OK". */
  buttonLabel?: string;
  /** Least dialog width at 1920 px; the box grows to keep each line on one line. */
  width?: number;
  /** With `onYes`: "No" is the default (green, focused) button instead of "Yes". */
  defaultNo?: boolean;
}

/** Small "Error" message box with a red icon and a single OK button, or a Yes / No confirmation. */
export function ErrorDialog({
  open,
  onClose,
  lines,
  title,
  onYes,
  icon,
  buttonLabel = "OK",
  width,
  defaultNo = false,
}: ErrorDialogProps) {
  const okRef = useRef<HTMLButtonElement>(null);
  const confirm = Boolean(onYes);
  const mark = icon ?? (confirm ? "question" : "error");
  return (
    <Modal
      open={open}
      title={title ?? (confirm ? "Confirmation" : "Error")}
      onClose={onClose}
      width={width ?? (confirm ? 256 : 260)}
      fitContent
      initialFocusRef={okRef}
      footerCenter={
        confirm ? (
          <>
            <Button ref={defaultNo ? undefined : okRef} className={defaultNo ? undefined : styles.ok} onClick={onYes}>
              Yes
            </Button>
            <Button ref={defaultNo ? okRef : undefined} className={defaultNo ? styles.ok : undefined} onClick={onClose}>
              No
            </Button>
          </>
        ) : (
          <Button ref={okRef} className={styles.ok} onClick={onClose}>
            {buttonLabel}
          </Button>
        )
      }
    >
      <div className={styles.body} role={confirm ? undefined : "alert"}>
        {mark === "info" ? (
          <svg className={styles.icon} viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <circle cx="12" cy="12" r="11" fill="#2f6db5" />
            <circle cx="12" cy="6.8" r="1.5" fill="#fff" />
            <path d="M12 10.5v7.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        ) : mark === "warning" ? (
          <svg className={styles.icon} viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path d="M12 1.8 23 21.5H1z" fill="#f2c230" stroke="#8a6a00" strokeWidth="1" />
            <path d="M12 8.5v6.5" stroke="#1d1d1d" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="12" cy="18.2" r="1.3" fill="#1d1d1d" />
          </svg>
        ) : mark === "question" ? (
          <svg className={styles.icon} viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <circle cx="12" cy="12" r="11" fill="#2f6db5" />
            <path
              d="M9.2 9.3a2.9 2.9 0 1 1 3.9 2.7c-.7.3-1.1.8-1.1 1.5v.8"
              stroke="#fff"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="12" cy="17.4" r="1.3" fill="#fff" />
          </svg>
        ) : (
          <svg className={styles.icon} viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <circle cx="12" cy="12" r="11" fill="#d8242c" />
            <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        )}
        <p className={styles.text}>
          {lines.map((line, i) => (
            // A red headline leads a list of fields ("2 fields need to be filled in."); a single
            // message reads as one dark line (abs-conversion-initialize "Can only run …").
            <span key={line} className={i === 0 && mark === "error" && lines.length > 1 ? styles.headline : styles.line}>
              {line}
            </span>
          ))}
        </p>
      </div>
    </Modal>
  );
}
