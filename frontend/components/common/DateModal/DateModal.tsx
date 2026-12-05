"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import styles from "./DateModal.module.css";

export interface DateModalProps {
  open: boolean;
  /** Current value: an ISO date ("2026-08-19"), with `withTime` a local "2026-08-19T20:50"; or null. */
  value: string | null;
  onClose: () => void;
  /** The picked ISO date, or with `withTime` the local "YYYY-MM-DDTHH:MM" (an empty Time is 00:00). */
  onConfirm: (value: string) => void;
  /** "Date / Time" dialog: adds the Hour / Min lists, the Time field and Now. */
  withTime?: boolean;
  /** "Time" dialog: only the Hour / Min lists, the Time field and Now; `value` and the result are "HH:MM". */
  timeOnly?: boolean;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, m) => String(m * 5).padStart(2, "0"));

/** "20:50" / "2050" → "20:50"; null when not a valid 24-hour time. */
function parseTime(text: string): string | null {
  const m = /^(\d{1,2}):?(\d{2})$/.exec(text.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * "Date" dialog: month calendar with << < Today > >> and a required *Date field; `withTime` makes it
 * the "Date / Time" dialog with Hour / Min lists, a Time field and Now.
 */
export function DateModal({ open, value, onClose, onConfirm, withTime = false, timeOnly = false }: DateModalProps) {
  const inputId = useId();
  const timeId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const [month, setMonth] = useState(() => new Date());
  const [text, setText] = useState("");
  const [timeText, setTimeText] = useState("");

  useEffect(() => {
    if (!open) return;
    if (timeOnly) {
      setTimeText(value ?? "");
      return;
    }
    const [day, time] = (value ?? "").split("T");
    const start = day ? new Date(`${day}T00:00:00`) : new Date();
    setMonth(new Date(start.getFullYear(), start.getMonth(), 1));
    setText(day ? formatDateOnly(day) : "");
    setTimeText(time ? time.slice(0, 5) : "");
  }, [open, value, timeOnly]);

  const parsed = parseShortDate(text);
  const time = timeText.trim() ? parseTime(timeText) : "00:00";
  const complete = timeOnly ? Boolean(timeText.trim() && time) : Boolean(parsed && (!withTime || time));
  const confirm = (date: string | null = parsed) => {
    if (timeOnly) {
      if (complete && time) onConfirm(time);
      return;
    }
    if (!date) return;
    if (!withTime) onConfirm(date);
    else if (time) onConfirm(`${date}T${time}`);
  };
  const clock = (text: string): [string, string] | null => {
    const t = text.trim() ? parseTime(text) : null;
    return t ? [t.slice(0, 2), t.slice(3)] : null;
  };
  const [hour, minute] = clock(timeText) ?? [undefined, undefined];
  // Picking an hour keeps the minute (and vice versa); functional so two quick picks both land.
  const setClock = (part: "hour" | "minute", value: string) =>
    setTimeText((current) => {
      const [h, m] = clock(current) ?? ["00", "00"];
      return part === "hour" ? `${value}:${m}` : `${h}:${value}`;
    });
  const shift = (months: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + months, 1));
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: first.getDay() }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  const caption = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <Modal
      open={open}
      title={timeOnly ? "Time" : withTime ? "Date / Time" : "Date"}
      onClose={onClose}
      width={timeOnly ? 330 : withTime ? 645 : 608}
      initialFocusRef={timeOnly ? timeRef : inputRef}
      footerCenter={
        withTime || timeOnly ? (
          <Button
            onClick={() => {
              const now = new Date();
              setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
              setText(formatDateOnly(iso(now)));
              setTimeText(
                now.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hourCycle: "h23",
                }),
              );
            }}
          >
            Now
          </Button>
        ) : undefined
      }
      footerEnd={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button disabled={!complete} onClick={() => confirm()}>
            OK
          </Button>
        </>
      }
    >
      {timeOnly ? (
        <div className={styles.body}>
          <div className={styles.top}>
            <ClockList caption="Hour" values={HOURS} columns={2} selected={hour} onPick={(h) => setClock("hour", h)} />
            <ClockList
              caption="Min"
              values={MINUTES}
              columns={1}
              selected={minute}
              onPick={(m) => setClock("minute", m)}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor={timeId} className={styles.label}>
              Time
            </label>
            <input
              ref={timeRef}
              id={timeId}
              className={styles.input}
              value={timeText}
              maxLength={5}
              aria-invalid={timeText.trim() !== "" && !time}
              autoComplete="off"
              onChange={(e) => setTimeText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && complete) {
                  e.preventDefault();
                  confirm();
                }
              }}
            />
          </div>
        </div>
      ) : (
        <div className={styles.body}>
          <div className={withTime ? styles.top : styles.topDateOnly}>
            <table className={styles.calendar}>
              <caption className={styles.caption}>{caption}</caption>
              <thead>
                <tr>
                  {WEEKDAYS.map((d) => (
                    <th key={d} scope="col">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, w) => (
                  <tr key={w}>
                    {week.map((day, i) => {
                      if (day === null) return <td key={i} />;
                      const date = iso(new Date(month.getFullYear(), month.getMonth(), day));
                      return (
                        <td key={i}>
                          <button
                            type="button"
                            className={`${styles.day} ${parsed === date ? styles.dayOn : ""}`}
                            aria-pressed={parsed === date}
                            aria-label={new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { dateStyle: "long" })}
                            onClick={() => setText(formatDateOnly(date))}
                            onDoubleClick={() => confirm(date)}
                          >
                            {day}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>
                    <button type="button" className={styles.nav} aria-label="Previous year" onClick={() => shift(-12)}>
                      &lt;&lt;
                    </button>
                  </td>
                  <td>
                    <button type="button" className={styles.nav} aria-label="Previous month" onClick={() => shift(-1)}>
                      &lt;
                    </button>
                  </td>
                  <td colSpan={3}>
                    <button
                      type="button"
                      className={styles.nav}
                      onClick={() => {
                        const today = new Date();
                        setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                        setText(formatDateOnly(iso(today)));
                      }}
                    >
                      Today
                    </button>
                  </td>
                  <td>
                    <button type="button" className={styles.nav} aria-label="Next month" onClick={() => shift(1)}>
                      &gt;
                    </button>
                  </td>
                  <td>
                    <button type="button" className={styles.nav} aria-label="Next year" onClick={() => shift(12)}>
                      &gt;&gt;
                    </button>
                  </td>
                </tr>
              </tfoot>
            </table>
            {withTime ? (
              <>
                <ClockList
                  caption="Hour"
                  values={HOURS}
                  columns={2}
                  selected={hour}
                  onPick={(h) => setClock("hour", h)}
                />
                <ClockList
                  caption="Min"
                  values={MINUTES}
                  columns={1}
                  selected={minute}
                  onPick={(m) => setClock("minute", m)}
                />
              </>
            ) : null}
          </div>
          <div className={`${styles.field} ${withTime ? styles.fieldRows : ""}`}>
            <label htmlFor={inputId} className={styles.label}>
              <span aria-hidden="true">*</span>Date
            </label>
            <input
              ref={inputRef}
              id={inputId}
              className={styles.input}
              value={text}
              maxLength={10}
              required
              aria-invalid={text !== "" && !parsed}
              autoComplete="off"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && complete) {
                  e.preventDefault();
                  confirm();
                }
              }}
            />
            {withTime ? (
              <>
                <label htmlFor={timeId} className={styles.label}>
                  Time
                </label>
                <input
                  id={timeId}
                  className={styles.input}
                  value={timeText}
                  maxLength={5}
                  aria-invalid={timeText.trim() !== "" && !time}
                  autoComplete="off"
                  onChange={(e) => setTimeText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && complete) {
                      e.preventDefault();
                      confirm();
                    }
                  }}
                />
              </>
            ) : null}
          </div>
        </div>
      )}
    </Modal>
  );
}

/** Hour / Min pick list of the Date / Time dialog; the picked value turns green. */
function ClockList({
  caption,
  values,
  columns,
  selected,
  onPick,
}: {
  caption: string;
  values: string[];
  columns: number;
  selected: string | undefined;
  onPick: (value: string) => void;
}) {
  const perColumn = Math.ceil(values.length / columns);
  const rows = Array.from({ length: perColumn }, (_, r) =>
    Array.from({ length: columns }, (_, c) => values[c * perColumn + r]),
  );
  return (
    <table className={styles.clock}>
      <caption className={styles.caption}>{caption}</caption>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r}>
            {row.map((v, c) =>
              v === undefined ? (
                <td key={c} />
              ) : (
                <td key={c}>
                  <button
                    type="button"
                    className={`${styles.day} ${selected === v ? styles.dayOn : ""}`}
                    aria-pressed={selected === v}
                    aria-label={`${caption} ${v}`}
                    onClick={() => onPick(v)}
                  >
                    {v}
                  </button>
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
