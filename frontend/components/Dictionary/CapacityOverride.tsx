"use client";

import { useEffect, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { DateModal } from "@/components/common/DateModal";
import { KeypadModal } from "@/components/common/KeypadModal";
import { dictionaryKeys, type CapacityDayPage, type EntryDetail, type OverrideSave } from "@/lib/dictionaries/api";
import { fetcher, putFetcher } from "@/lib/fetcher";
import { formatDateOnly } from "@/lib/formatDate";
import styles from "./Capacity.module.css";

export interface CapacityOverrideProps {
  entry?: EntryDetail;
  editing: boolean;
  /** Registers the Save step of pending override changes (null when there are none). */
  registerSave: (save: (() => Promise<void>) | null) => void;
}

const VISIBLE_DAYS = 7;
/** Override Capacity holds up to nine digits, shown with thousands separators ("555,555,555"). */
const MAX_DIGITS = 9;
const formatCapacity = (n: number | null) => (n === null ? "" : n.toLocaleString("en-US"));

/** Override tab: a From / Thru Date range and its days' current and override capacities. */
export function CapacityOverride({ entry, editing, registerSave }: CapacityOverrideProps) {
  const { mutate } = useSWRConfig();
  const [fromDate, setFromDate] = useState<string | null>(null);
  const [thruDate, setThruDate] = useState<string | null>(null);
  const [picking, setPicking] = useState<"from" | "thru" | null>(null);
  const [active, setActive] = useState<"from" | "thru" | number>("from");
  const [keypadDay, setKeypadDay] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, number | null>>({});
  const canEdit = Boolean(entry && editing);

  const rangeKey =
    entry && fromDate && thruDate && fromDate <= thruDate
      ? dictionaryKeys.capacityDays(entry.mnemonic, fromDate, thruDate)
      : null;
  const { data } = useSWR<CapacityDayPage | undefined>(rangeKey, fetcher<CapacityDayPage>);
  const days = data?.items ?? [];

  useEffect(() => {
    const changed = Object.keys(edits);
    if (!entry || !fromDate || !thruDate || !changed.length) {
      registerSave(null);
      return;
    }
    const body: OverrideSave = {
      from_date: fromDate,
      thru_date: thruDate,
      days: changed.map((date) => ({ date, override_capacity: edits[date] })),
    };
    registerSave(async () => {
      await putFetcher<CapacityDayPage>(dictionaryKeys.capacityOverrides(entry.mnemonic), { arg: { ...body } });
      setEdits({});
      await mutate((key) => typeof key === "string" && key.startsWith(`/api/coder-capacity/coders/${encodeURIComponent(entry.mnemonic)}/`));
    });
  }, [edits, entry, fromDate, thruDate, registerSave, mutate]);
  useEffect(() => () => registerSave(null), [registerSave]);

  const pickDate = (iso: string) => {
    if (picking === "from") {
      setFromDate(iso);
      setActive("thru");
    } else {
      setThruDate(iso);
      setActive(0);
    }
    setPicking(null);
  };
  const overrideOf = (date: string, saved: number | null) => (date in edits ? edits[date] : saved);
  const keypadRow = days.find((d) => d.date === keypadDay);

  const dateCell = (which: "from" | "thru", value: string | null) => (
    <td className={active === which && entry ? styles.activeCell : undefined}>
      {entry ? (
        <button
          type="button"
          className={styles.cellButton}
          aria-label={`${which === "from" ? "From" : "Thru"} Date${value ? ` ${formatDateOnly(value)}` : ""}`}
          onClick={() => {
            setActive(which);
            setPicking(which);
          }}
        >
          <span>{value ? formatDateOnly(value) : ""}</span>
          {active === which ? <span className={styles.arrow} aria-hidden="true" /> : null}
        </button>
      ) : null}
    </td>
  );

  return (
    <div className={styles.overrideTab}>
      <section className={`${styles.frame} ${styles.rangeFrame}`} aria-label="Date range">
        <table className={`${styles.table} ${styles.rangeTable}`}>
          <thead>
            <tr>
              <th scope="col">
                <span aria-hidden="true">* </span>From Date
              </th>
              <th scope="col">
                <span aria-hidden="true">* </span>Thru Date
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              {dateCell("from", fromDate)}
              {dateCell("thru", thruDate)}
            </tr>
            {[1, 2].map((i) => (
              <tr key={i} aria-hidden="true">
                <td />
                <td />
              </tr>
            ))}
          </tbody>
        </table>
        {canEdit ? (
          <div className={styles.rowTools}>
            <button type="button" className={styles.rowTool} aria-label="Insert date range row" disabled>
              +
            </button>
            <button
              type="button"
              className={styles.rowTool}
              aria-label="Delete date range row"
              disabled={!fromDate && !thruDate}
              onClick={() => {
                setFromDate(null);
                setThruDate(null);
                setEdits({});
                setActive("from");
              }}
            >
              ×
            </button>
          </div>
        ) : null}
      </section>

      <section className={styles.capacityGrid} aria-labelledby="capacity-title">
        <p id="capacity-title" className={styles.gridTitle}>
          Capacity
        </p>
        <div className={styles.scroll} style={{ maxHeight: `${(VISIBLE_DAYS + 1) * 21}px` }}>
          <table className={`${styles.table} ${styles.daysTable}`}>
            <thead>
              <tr>
                <th scope="col">
                  <span className={styles.srOnly}>Date</span>
                </th>
                <th scope="col">
                  <span className={styles.srOnly}>Day</span>
                </th>
                <th scope="col">Current Capacity</th>
                <th scope="col">Override Capacity</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d, i) => {
                const value = overrideOf(d.date, d.override_capacity);
                const isActive = canEdit && active === i;
                return (
                  <tr key={d.date}>
                    <td className={styles.readonlyCell}>{formatDateOnly(d.date)}</td>
                    <td className={styles.readonlyCell}>{d.weekday}</td>
                    <td className={styles.readonlyCell}>{formatCapacity(d.current_capacity)}</td>
                    <td className={isActive ? styles.activeCell : undefined}>
                      {canEdit ? (
                        <button
                          type="button"
                          className={styles.cellButton}
                          aria-label={`Override Capacity ${formatDateOnly(d.date)}${value !== null ? ` ${formatCapacity(value)}` : ""}`}
                          onFocus={() => setActive(i)}
                          onClick={() => {
                            setActive(i);
                            setKeypadDay(d.date);
                          }}
                        >
                          <span>{formatCapacity(value)}</span>
                          {isActive ? <span className={styles.arrow} aria-hidden="true" /> : null}
                        </button>
                      ) : (
                        formatCapacity(value)
                      )}
                    </td>
                  </tr>
                );
              })}
              {Array.from({ length: Math.max(0, VISIBLE_DAYS - days.length) }, (_, i) => (
                <tr key={`empty-${i}`} aria-hidden="true">
                  <td />
                  <td className={styles.readonlyCell} />
                  <td className={styles.readonlyCell} />
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <DateModal
        open={picking !== null}
        value={picking === "from" ? fromDate : thruDate}
        onClose={() => setPicking(null)}
        onConfirm={pickDate}
      />
      <KeypadModal
        open={keypadDay !== null}
        label={`Override Capacity ${keypadDay ? formatDateOnly(keypadDay) : ""}`}
        maxLength={MAX_DIGITS}
        value={keypadRow ? String(overrideOf(keypadRow.date, keypadRow.override_capacity) ?? "") : ""}
        onClose={() => setKeypadDay(null)}
        onConfirm={(v) => {
          if (keypadDay) setEdits((e) => ({ ...e, [keypadDay]: Number(v) }));
          setKeypadDay(null);
          setActive((a) => (typeof a === "number" ? Math.min(a + 1, days.length - 1) : a));
        }}
      />
    </div>
  );
}
