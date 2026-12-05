"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, putFetcher } from "@/lib/fetcher";
import { formatDateOnly } from "@/lib/formatDate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { BarChart, LineChart } from "./Charts";
import { CriteriaDialog } from "./CriteriaDialog";
import { StatGridTable } from "./StatGridTable";
import { TabRow } from "./TabRow";
import {
  DIMENSION_TABS,
  STATUS_TABS,
  STATUS_WORD,
  statKeys,
  type StatBreakdown,
  type StatDimension,
  type StatGrid,
  type StatisticsCriteria,
  type StatPeriod,
  type StatSelection,
  type StatStatus,
} from "./types";
import styles from "./StatisticalDesktop.module.css";

const isDimension = (id: string): id is StatDimension => DIMENSION_TABS.some((t) => t.id === id && t.available);

/** Abstracting Statistical Desktop: account counts by ABS status, dimension and period, with drill-downs. */
export function StatisticalDesktop() {
  const user = useCurrentUser();
  const { mutate } = useSWRConfig();
  const [status, setStatus] = useState<StatStatus>("unfinalized");
  const [dimension, setDimension] = useState<StatDimension>("facility");
  const [by, setBy] = useState<StatDimension>("patient_class");
  const [selection, setSelection] = useState<StatSelection>({ row: null, bucket: null });
  const [criteriaOpen, setCriteriaOpen] = useState(false);
  const [errors, setErrors] = useState<string[] | null>(null);
  const { data: criteria } = useSWR<StatisticsCriteria | undefined>(statKeys.criteria(), fetcher<StatisticsCriteria>);
  const period: StatPeriod = criteria?.period ?? "Daily";
  const { data: grid } = useSWR<StatGrid | undefined>(criteria ? statKeys.grid(status, dimension, period) : null, fetcher<StatGrid>);
  const cellSelected = selection.bucket !== null;
  const drillBy = by === dimension ? DIMENSION_TABS.find((t) => isDimension(t.id) && t.id !== dimension)?.id : by;
  const { data: breakdown } = useSWR<StatBreakdown | undefined>(
    criteria && cellSelected && drillBy && isDimension(drillBy) ? statKeys.breakdown(status, dimension, period, selection, drillBy) : null,
    fetcher<StatBreakdown>,
  );

  const saveCriteria = async (body: { from_date: string; thru_date: string; period: StatPeriod }) => {
    try {
      const saved = await putFetcher<StatisticsCriteria>(statKeys.criteria(), { arg: { ...body } });
      await mutate(statKeys.criteria(), saved, { revalidate: false });
      await mutate((key) => typeof key === "string" && key.startsWith("/api/abstracting-statistics/"));
      setSelection({ row: null, bucket: null });
      return true;
    } catch (err) {
      setErrors(errorLines(err));
      return false;
    }
  };

  const setPeriod = (p: StatPeriod) => {
    if (criteria && p !== period) void saveCriteria({ from_date: criteria.from_date, thru_date: criteria.thru_date, period: p });
  };

  const banner = STATUS_TABS.find((t) => t.id === status)?.banner ?? "";
  const rangeText = criteria ? `${formatDateOnly(criteria.range_from)} - ${formatDateOnly(criteria.range_thru)}` : "";
  const heading = DIMENSION_TABS.find((t) => t.id === dimension)?.label ?? "";
  const selectedRow = grid && selection.row !== null ? grid.rows.find((r) => r.key === selection.row) : undefined;
  const lineValues = selection.row === null ? grid?.totals ?? [] : selectedRow?.counts ?? [];
  const lineTitle = `${selection.row === null ? "Total" : selectedRow?.label ?? ""} ${STATUS_WORD[status]} Count`;

  return (
    <AppScreen
      title={
        <>
          <b>Abstracting Statistical Desktop</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ closeHref: "/test", returnHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{
        children: (
          <p className={styles.banner}>
            <span>{banner}</span>
            <span>{rangeText}</span>
          </p>
        ),
      }}
      panelWidth={170}
      actionsLabel="Statistical desktop views"
      actions={[
        { id: "daily", label: "Daily", selected: period === "Daily", onSelect: () => setPeriod("Daily") },
        { id: "monthly", label: "Monthly", selected: period === "Monthly", onSelect: () => setPeriod("Monthly") },
        { id: "yearly", label: "Yearly", selected: period === "Yearly", onSelect: () => setPeriod("Yearly") },
        { id: "summary", label: "Summary", disabled: true, groupStart: true },
        { id: "detail", label: "Detail", selected: true, onSelect: () => undefined },
        { id: "coding", label: "Coding", selected: true, groupStart: true, onSelect: () => undefined },
        { id: "productivity", label: "Productivity", disabled: true },
        { id: "coder-capacity", label: "Coder Capacity", href: "/test/abs-coder-capacity", groupStart: true },
        { id: "recalculate-capacity", label: "Recalculate Capacity", href: "/test/recalculate-capacity" },
        { id: "preferences", label: "Preferences", disabled: true, groupStart: true },
      ]}
      footer={{
        center: (
          <>
            <Button onClick={() => setCriteriaOpen(true)}>Criteria</Button>
            <Button disabled>Print/Download</Button>
          </>
        ),
        end: (
          <>
            <Button disabled className={styles.twoLine}>
              Download
              <br />
              Details
            </Button>
            <Button disabled className={styles.twoLine}>
              Display
              <br />
              Details
            </Button>
          </>
        ),
      }}
    >
      <div className={styles.view}>
        <TabRow
          label="ABS status"
          rows={[STATUS_TABS.map((t) => ({ id: t.id, label: t.label }))]}
          selected={status}
          onSelect={(id) => {
            setStatus(id as StatStatus);
            setSelection({ row: null, bucket: null });
          }}
          className={styles.statusTabs}
        />
        <TabRow
          label="Group by"
          rows={[DIMENSION_TABS.slice(0, 6), DIMENSION_TABS.slice(6)].map((row) =>
            row.map((t) => ({ id: t.id, label: t.label, disabled: !t.available })),
          )}
          selected={dimension}
          onSelect={(id) => {
            if (!isDimension(id)) return;
            setDimension(id);
            setSelection({ row: null, bucket: null });
          }}
        />
        {grid ? <StatGridTable grid={grid} heading={heading} selection={selection} onSelect={setSelection} /> : null}
        {grid && grid.rows.length > 0 ? (
          cellSelected ? (
            <>
              <TabRow
                label="Drill down by"
                rows={(() => {
                  const rest = DIMENSION_TABS.filter((t) => t.id !== dimension);
                  return [rest.slice(0, 6), rest.slice(6)].map((row) => row.map((t) => ({ id: t.id, label: t.label, disabled: !t.available })));
                })()}
                selected={drillBy ?? ""}
                onSelect={(id) => isDimension(id) && setBy(id)}
              />
              {breakdown ? (
                <div className={styles.drill}>
                  <table className={styles.drillTable}>
                    <thead>
                      <tr>
                        <th scope="col">{DIMENSION_TABS.find((t) => t.id === drillBy)?.label}</th>
                        <th scope="col" title={breakdown.group_label}>
                          {breakdown.group_label}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {breakdown.rows.map((r) => (
                        <tr key={r.key}>
                          <th scope="row">{r.label}</th>
                          <td>{r.count.toLocaleString("en-US")}</td>
                        </tr>
                      ))}
                      <tr className={styles.totalRow}>
                        <th scope="row">Total</th>
                        <td>{breakdown.total.toLocaleString("en-US")}</td>
                      </tr>
                    </tbody>
                  </table>
                  <BarChart title={breakdown.title} rows={breakdown.rows} />
                </div>
              ) : null}
            </>
          ) : (
            <LineChart title={lineTitle} labels={grid.columns.map((c) => c.label)} values={lineValues} />
          )
        ) : null}
      </div>
      <CriteriaDialog
        open={criteriaOpen}
        criteria={criteria}
        onClose={() => setCriteriaOpen(false)}
        onSave={async (body) => {
          if (await saveCriteria(body)) setCriteriaOpen(false);
        }}
      />
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
    </AppScreen>
  );
}
