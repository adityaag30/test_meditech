"use client";

import type { UIEvent } from "react";
import useSWRInfinite from "swr/infinite";
import { fetcher } from "@/lib/fetcher";
import { conversionKeys, type ConversionRunPage } from "./types";
import { formatDateTime } from "@/lib/formatDate";
import styles from "./AbsConversion.module.css";

const MIN_ROWS = 20;

export const formatStamp = (iso: string | null) => (iso ? formatDateTime(iso) : "");

/** Home: every conversion volume, newest first; the next page loads when the grid scrolls to its end. */
export function useConversionRuns() {
  return useSWRInfinite<ConversionRunPage | undefined>(
    (index, previous: ConversionRunPage | undefined) =>
      index === 0 ? conversionKeys.runs(null) : previous?.next_cursor ? conversionKeys.runs(previous.next_cursor) : null,
    fetcher<ConversionRunPage>,
  );
}

export function HomeView({ selected, onSelect }: { selected: number | null; onSelect: (volume: number) => void }) {
  const { data, size, setSize, isValidating } = useConversionRuns();
  const runs = (data ?? []).flatMap((p) => p?.items ?? []);
  const last = data?.[data.length - 1];
  // The grid opens with its first row on the green band.
  const active = selected ?? runs[0]?.volume ?? null;

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (last?.next_cursor && !isValidating && el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
      void setSize(size + 1);
    }
  };

  return (
    <section className={styles.homeGrid} aria-label="Conversion volumes">
      <div className={styles.gridScroll} onScroll={onScroll}>
        <table className={styles.table}>
          <colgroup>
            <col className={styles.colDescription} />
            <col className={styles.colVolume} />
            <col className={styles.colTime} />
            <col className={styles.colTime} />
            <col className={styles.colCount} />
            <col className={styles.colCount} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Description</th>
              <th scope="col">Volume</th>
              <th scope="col">Start Time</th>
              <th scope="col">End Time</th>
              <th scope="col">Accounts Read</th>
              <th scope="col">Records Read</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((r) => (
              <tr key={r.volume} className={active === r.volume ? styles.rowActive : undefined}>
                <td>
                  <button
                    type="button"
                    className={styles.rowSelect}
                    aria-pressed={selected === r.volume}
                    onClick={() => onSelect(r.volume)}
                  >
                    {r.description}
                  </button>
                </td>
                <td className={styles.num}>{r.volume}</td>
                <td>{formatStamp(r.start_time)}</td>
                <td>{formatStamp(r.end_time)}</td>
                <td className={styles.num}>{r.accounts_read?.toLocaleString("en-US") ?? ""}</td>
                <td className={styles.num}>{r.records_read?.toLocaleString("en-US") ?? ""}</td>
              </tr>
            ))}
            {Array.from({ length: Math.max(0, MIN_ROWS - runs.length) }, (_, i) => (
              <tr key={`empty-${i}`} aria-hidden="true" className={i === 0 && !runs.length ? styles.rowActive : undefined}>
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
