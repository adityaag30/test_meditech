"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import styles from "./KeypadModal.module.css";

export interface KeypadModalProps {
  open: boolean;
  /** Value the field holds when the keypad opens. */
  value: string;
  /** Accessible name of the value being entered (e.g. "Tuesday capacity"). */
  label: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
  /** Longest number accepted (digits). */
  maxLength?: number;
}

const KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0"];

/** "Keypad / Calculator" pop-up for entering a whole number with on-screen digit keys. */
export function KeypadModal({ open, value, label, onClose, onConfirm, maxLength = 4 }: KeypadModalProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    if (open) setText(value);
  }, [open, value]);

  const press = (digit: string) => {
    setText((t) => (t.length < maxLength ? t + digit : t));
    inputRef.current?.focus();
  };
  const confirm = () => {
    if (text) onConfirm(String(Number(text)));
  };

  return (
    <Modal
      open={open}
      title="Keypad / Calculator"
      onClose={onClose}
      width={484}
      initialFocusRef={inputRef}
      footerStart={
        <span className={styles.modes} role="group" aria-label="Entry mode">
          <Button aria-pressed="true" className={styles.modeSelected}>
            Keypad
          </Button>
          <Button disabled>Calculator</Button>
        </span>
      }
      footerEnd={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button disabled={!text} onClick={confirm}>
            OK
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <label htmlFor={inputId} className={styles.srOnly}>
          {label}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          className={styles.display}
          inputMode="numeric"
          autoComplete="off"
          value={text}
          maxLength={maxLength}
          onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, maxLength))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              confirm();
            }
          }}
        />
        <div className={styles.edit}>
          <Button className={styles.editKey} onClick={() => setText((t) => t.slice(0, -1))}>
            Backspace
          </Button>
          <Button className={styles.editKey} onClick={() => setText("")}>
            Clear
          </Button>
        </div>
        <div className={styles.pad} role="group" aria-label="Digits">
          {KEYS.map((k) => (
            <Button key={k} className={styles.key} onClick={() => press(k)}>
              {k}
            </Button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
