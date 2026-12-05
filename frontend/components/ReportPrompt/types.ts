import type { PrintDestination } from "@/lib/dictionaries/api";

/** Mirrors backend/app/schemas/report_prompts.py. */
export type ReportPromptKey =
  | "activity-log"
  | "activity-by-acct"
  | "folder-user"
  | "scan-status"
  | "transfer-perm"
  | "forms-audit"
  | "chart-doc-error"
  | "mrm-parameters";

export interface ChartDocumentRow {
  database: string;
  from_date: string;
  thru_date: string;
}

export type ReportCriteria = Record<string, string | string[] | ChartDocumentRow[]>;

export interface ReportPromptRunCreate {
  criteria: ReportCriteria;
  destination: PrintDestination;
  copies: number;
}

export interface ReportPromptRunOut {
  id: number;
  report: ReportPromptKey;
  criteria: ReportCriteria;
  destination: PrintDestination;
  copies: number;
  run_by: string;
  run_at: string;
  records_found: number;
}

export interface ReportPromptRunPage {
  items: ReportPromptRunOut[];
  next_cursor: string | null;
}

export const reportPromptKeys = {
  runs: (report: ReportPromptKey) => `/api/report-prompts/${report}/runs`,
};
