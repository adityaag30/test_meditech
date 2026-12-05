/** Types mirroring backend/app/schemas/statistics.py, the API keys, and the tab definitions. */

export type StatStatus = "unfinalized" | "finalized" | "other";
export type StatDimension = "facility" | "patient_class" | "financial_class" | "reg_type" | "location" | "abs_status";
export type StatPeriod = "Daily" | "Monthly" | "Yearly";

export interface StatisticsCriteria {
  from_date: string;
  thru_date: string;
  period: StatPeriod;
  range_from: string;
  range_thru: string;
}

export interface StatColumn {
  key: string;
  label: string;
}

export interface StatRow {
  key: string;
  label: string;
  counts: number[];
  total: number;
}

export interface StatGrid {
  status: StatStatus;
  dimension: StatDimension;
  period: StatPeriod;
  range_from: string;
  range_thru: string;
  columns: StatColumn[];
  rows: StatRow[];
  totals: number[];
  grand_total: number;
}

export interface StatBreakdownRow {
  key: string;
  label: string;
  count: number;
}

export interface StatBreakdown {
  title: string;
  group_label: string;
  rows: StatBreakdownRow[];
  total: number;
}

/** The grid selection: one cell, a whole row (or the Total row when `row` is null). */
export interface StatSelection {
  row: string | null;
  bucket: string | null;
}

const qs = (params: Record<string, string | null | undefined>) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) q.set(k, v);
  });
  return q.toString();
};

export const statKeys = {
  criteria: () => "/api/abstracting-statistics/criteria",
  grid: (status: StatStatus, dimension: StatDimension, period: StatPeriod) =>
    `/api/abstracting-statistics/grid?${qs({ status, dimension, period })}`,
  breakdown: (status: StatStatus, dimension: StatDimension, period: StatPeriod, sel: StatSelection, by: StatDimension) =>
    `/api/abstracting-statistics/breakdown?${qs({ status, dimension, period, group_key: sel.row, bucket: sel.bucket, by })}`,
};

export const STATUS_TABS: Array<{ id: StatStatus; label: string; banner: string }> = [
  { id: "unfinalized", label: "Unfinalized", banner: "Unfinalized Accounts" },
  { id: "finalized", label: "Finalized", banner: "Finalized Accounts" },
  { id: "other", label: "Other ABS Statuses", banner: "Other ABS Status Accounts" },
];

/** Group-by tabs in product order; the ones without a data source are offered greyed. */
export const DIMENSION_TABS: Array<{ id: StatDimension | string; label: string; available: boolean }> = [
  { id: "facility", label: "Facility", available: true },
  { id: "patient_class", label: "Patient Class", available: true },
  { id: "financial_class", label: "ABS Fin Class", available: true },
  { id: "reg_type", label: "Reg Type", available: true },
  { id: "specialty", label: "Specialty", available: false },
  { id: "location", label: "Primary Location", available: true },
  { id: "abs_status", label: "ABS Status", available: true },
  { id: "coder", label: "Coder", available: false },
  { id: "worklist_user", label: "Worklist User", available: false },
  { id: "worklist_status", label: "Worklist Status", available: false },
  { id: "provider", label: "Provider", available: false },
];

export const STATUS_WORD: Record<StatStatus, string> = {
  unfinalized: "Unfinalized",
  finalized: "Finalized",
  other: "Other ABS Status",
};
