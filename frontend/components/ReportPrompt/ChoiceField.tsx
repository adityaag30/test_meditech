"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./ReportPrompt.module.css";

export interface ChoiceFieldProps {
  /** Id of the visible label element. */
  labelId: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  /** Shows the options as written ("Yes") instead of in capitals. */
  keepCase?: boolean;
}

/** Prompt field whose values come from a fixed list, opened below the field (Activity by, Sort by). */
export function ChoiceField({ labelId, value, options, onChange, keepCase = false }: ChoiceFieldProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (option: string) => {
    onChange(option);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "F9") {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(options[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={styles.choice}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        className={keepCase ? `${styles.choiceButton} ${styles.keepCase}` : styles.choiceButton}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
      >
        <span className={styles.choiceValue}>{value}</span>
        <span className={styles.choiceArrow} aria-hidden="true" />
      </button>
      {open ? (
        <ul id={listId} role="listbox" aria-labelledby={labelId} className={styles.options}>
          {options.map((o, i) => (
            <li
              key={o}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={styles.option}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                // Pick on press so the combobox keeps focus (keyboard picks go through the combobox).
                e.preventDefault();
                pick(o);
              }}
            >
              {o}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
