"use client";

import type { ReactNode } from "react";
import type { StatusColumn } from "@/components/GrouperRoutines/StatusGrid";
import type { SystemJob, SystemJobGroup } from "@/components/GrouperRoutines/api";
import { formatDateOnly, formatDateTime } from "@/lib/formatDate";
import styles from "./SystemStatus.module.css";

/** A grid row: a run, or a step of an expanded run. */
export interface JobRow {
  job: SystemJob;
  step: boolean;
  group?: SystemJobGroup;
}

export const dateTime = (iso: string | null) => (iso ? formatDateTime(iso) : "");
export const dateOnly = (iso: string | null) => (iso ? formatDateOnly(iso) : "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-07-31" → "Jul 2026" (calendar) or "JUL 2026" (fiscal). */
export function monthYear(iso: string | null, upper = false): string {
  if (!iso) return "";
  const [y, m] = iso.split("-");
  const name = MONTHS[Number(m) - 1] ?? "";
  return `${upper ? name.toUpperCase() : name} ${y}`;
}

export function flatten(groups: SystemJobGroup[], expanded: Set<number>): JobRow[] {
  return groups.flatMap((g) => [
    { job: g.job, step: false, group: g },
    ...(expanded.has(g.job.id) ? g.children.map((c) => ({ job: c, step: true })) : []),
  ]);
}

/** Expanded run ids, toggled one at a time. */
export function toggled(set: Set<number>, id: number): Set<number> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function col(
  key: string,
  label: ReactNode,
  width: string,
  render: (r: JobRow) => ReactNode,
): StatusColumn<JobRow> {
  return { key, label, width, render };
}

export const COMMON = {
  status: col("status", "Status", "12%", (r) => r.job.status),
  start: col("start", "Start Date/Time", "15%", (r) => dateTime(r.job.started_at)),
  end: col("end", "End Date/Time", "15%", (r) => dateTime(r.job.ended_at)),
  client: col("client", "Client", "16%", (r) => r.job.client),
  updated: col("updated", "Last Upd Date/Time", "15%", (r) => dateTime(r.job.last_updated_at)),
  statsDate: col("stats", "Stats Date", "10%", (r) => (r.step ? "" : dateOnly(r.job.stats_date))),
};

/** Job Description cell: an expander button on runs that have steps, indented steps. */
export function descriptionCell(
  row: JobRow,
  expanded: Set<number>,
  toggle: (id: number) => void,
  expandable: boolean,
): ReactNode {
  if (row.step) return <span className={styles.stepText}>{row.job.job_description}</span>;
  if (!expandable || !row.group) return row.job.job_description;
  const open = expanded.has(row.job.id);
  return (
    <button
      type="button"
      className={styles.expander}
      aria-expanded={open}
      onClick={(e) => {
        e.stopPropagation();
        toggle(row.job.id);
      }}
    >
      <span aria-hidden="true">{open ? "−" : "+"}</span>
      {row.job.job_description}
    </button>
  );
}

/** Label / value summary box under a grid. */
export function Summary({ items }: { items: Array<[string, string]> }) {
  return (
    <dl className={styles.summary}>
      {items.map(([label, value]) => (
        <div key={label} className={styles.summaryRow}>
          <dt className={styles.summaryLabel}>{label}</dt>
          <dd className={styles.summaryValue}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
