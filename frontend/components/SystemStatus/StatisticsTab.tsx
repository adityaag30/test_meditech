"use client";

import { useState } from "react";
import { StatusGrid } from "@/components/GrouperRoutines/StatusGrid";
import type { SystemStatusStatistics } from "@/components/GrouperRoutines/api";
import { COMMON, Summary, col, dateOnly, descriptionCell, flatten, monthYear, toggled, type JobRow } from "./jobs";
import styles from "./SystemStatus.module.css";

export interface StatisticsTabProps {
  data: SystemStatusStatistics | undefined;
}

/** Statistics tab: Daily, Monthly, Yearly and Daily Capacity statistics jobs. */
export function StatisticsTab({ data }: StatisticsTabProps) {
  const firstDaily = data?.daily[0]?.job.id;
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const [opened, setOpened] = useState<Set<number>>(new Set());
  // The newest Daily Statistics run opens expanded; the others start collapsed.
  const expanded = new Set<number>(
    [...opened, ...(firstDaily !== undefined && !collapsed.has(firstDaily) ? [firstDaily] : [])],
  );
  const toggle = (id: number) => {
    if (id === firstDaily) setCollapsed((s) => toggled(s, id));
    else setOpened((s) => toggled(s, id));
  };
  const daily = flatten(data?.daily ?? [], expanded);
  const single = (jobs: SystemStatusStatistics["monthly"] | undefined): JobRow[] =>
    (jobs ?? []).map((j) => ({ job: j, step: false }));
  const monthly = single(data?.monthly);
  const yearly = single(data?.yearly);
  const capacity = single(data?.capacity);
  const desc = col("desc", "Job Description", "24%", (r) => descriptionCell(r, expanded, toggle, true));
  // Monthly / Yearly grids carry no Job Description column; their columns share the width evenly.
  const fiscal = col("fiscal", "Fiscal Calendar", "13%", (r) => r.job.fiscal_calendar);
  const periodColumns = [
    { ...COMMON.statsDate, width: "13.5%" },
    fiscal,
    { ...COMMON.status, width: "19%" },
    { ...COMMON.start, width: "18.5%" },
    { ...COMMON.end, width: "18%" },
    COMMON.client,
  ];
  const keyOf = (r: JobRow) => String(r.job.id);

  return (
    <div className={`${styles.panels} ${styles.statGap}`}>
      <section className={`${styles.section} ${styles.statPanel}`} aria-label="Daily Statistics">
        <StatusGrid
          label="Daily Statistics"
          title="Daily Statistics"
          columns={[COMMON.statsDate, desc, COMMON.status, COMMON.start, COMMON.end, COMMON.client]}
          rows={daily}
          getKey={keyOf}
          minRows={5}
          maxRows={5}
          selected={daily.length ? 0 : null}
          rowClassName={(r) => (r.step ? styles.stepRow : undefined)}
        />
        <Summary
          items={[
            ["Last Compiled Date", dateOnly(data?.daily_last_compiled ?? null)],
            ["Last Purged Date", dateOnly(data?.daily_last_purged ?? null)],
          ]}
        />
      </section>
      <section className={`${styles.section} ${styles.statPanel} ${styles.statNarrow}`} aria-label="Monthly Statistics">
        <StatusGrid
          label="Monthly Statistics"
          title="Monthly Statistics"
          columns={periodColumns}
          rows={monthly}
          getKey={keyOf}
          minRows={5}
          maxRows={5}
          selected={monthly.length ? 0 : null}
        />
        <Summary
          items={[
            ["Last Compiled Calendar Month", monthYear(data?.last_compiled_calendar_month ?? null)],
            ["Last Compiled Fiscal Month", monthYear(data?.last_compiled_fiscal_month ?? null, true)],
          ]}
        />
      </section>
      <section className={`${styles.section} ${styles.statPanel} ${styles.statNarrow}`} aria-label="Yearly Statistics">
        <StatusGrid
          label="Yearly Statistics"
          title="Yearly Statistics"
          columns={periodColumns}
          rows={yearly}
          getKey={keyOf}
          minRows={1}
          maxRows={1}
          selected={yearly.length ? 0 : null}
        />
        <Summary
          items={[
            ["Last Compiled Calendar Year", data?.last_compiled_calendar_year ?? ""],
            ["Last Compiled Fiscal Year", data?.last_compiled_fiscal_year ?? ""],
          ]}
        />
      </section>
      <section className={`${styles.section} ${styles.statPanel} ${styles.statNarrow}`} aria-label="Daily Capacity Statistics (All Facilities)">
        <StatusGrid
          label="Daily Capacity Statistics (All Facilities)"
          title="Daily Capacity Statistics (All Facilities)"
          columns={[COMMON.statsDate, COMMON.status, COMMON.start, COMMON.end, COMMON.client]}
          rows={capacity}
          getKey={keyOf}
          minRows={5}
          maxRows={5}
          selected={capacity.length ? 0 : null}
        />
        <Summary
          items={[
            ["Last Compiled Date", dateOnly(data?.capacity_last_compiled ?? null)],
            ["Last Purged Date", dateOnly(data?.capacity_last_purged ?? null)],
          ]}
        />
      </section>
    </div>
  );
}
