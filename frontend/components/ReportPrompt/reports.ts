import type { ReportPromptKey } from "./types";

/**
 * Screen definitions of the Medical Records Management report prompts (labels, field kinds, option
 * lists and layout). Values the user enters are posted to /api/report-prompts/{report}/runs.
 */

export type FieldKind = "date" | "time" | "text" | "choice" | "user" | "facility";

export interface FieldDef {
  id: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  options?: string[];
  maxLength?: number;
  /** Leaves the gap of a new group above the row. */
  gapBefore?: boolean;
}

export type LookupSource = "scan-station" | "user";

export type Block =
  | { type: "patient"; labelWidth: number; valueWidth: number }
  | { type: "group"; fields: FieldDef[]; labelWidth: number; valueWidth: number; alignEnd?: boolean }
  | {
      type: "list";
      id: string;
      label: string;
      width: number;
      /** Lookup the list rows come from for the current prompt values; null greys the list out. */
      source: (values: Record<string, string>) => LookupSource | null;
    }
  | { type: "row"; blocks: Block[] }
  | { type: "chart-grid" };

export interface ReportDef {
  key: ReportPromptKey;
  name: string;
  /** Title shows "Facility: <mnemonic>" after the environment. */
  facilityInTitle: boolean;
  blocks: Block[];
  /** OK stays greyed until a valid account is entered (account-based reports). */
  needsAccount?: boolean;
  /** Print Destination offers Schedule (Edit Report Schedule). */
  schedule?: boolean;
  /** OK stays greyed until every required field has a value. */
  okNeedsRequired?: boolean;
  /** Values the prompt opens with. */
  defaults?: Record<string, string>;
}

const DATE_RANGE: FieldDef[] = [
  { id: "from_date", label: "From Date", kind: "date", required: true },
  { id: "thru_date", label: "Thru Date", kind: "date", required: true },
];

const DATE_TIME_RANGE: FieldDef[] = [
  { id: "from_date", label: "From Date", kind: "date", required: true },
  { id: "from_time", label: "From Time", kind: "time", required: true },
  { id: "thru_date", label: "Thru Date", kind: "date", required: true },
  { id: "thru_time", label: "Thru Time", kind: "time", required: true },
];

export const SORT_BY_OPTIONS = [
  "FOLDER NUM",
  "PATIENT NAME",
  "MED REC NUM",
  "ACCOUNT NUM",
  "PATIENT TYPE",
  "DISCHARGE/SERVICE DATE",
  "COMMENT",
  "USER",
  "LAST ACTIVITY",
  "SCAN STATUS",
];

export const REPORTS: Record<ReportPromptKey, ReportDef> = {
  "activity-log": {
    key: "activity-log",
    name: "Activity Log",
    facilityInTitle: true,
    okNeedsRequired: true,
    blocks: [
      {
        type: "group",
        labelWidth: 112,
        valueWidth: 150,
        fields: [{ id: "activity_by", label: "Activity by", kind: "choice", options: ["SCAN STATUS", "SCANNER", "USER"] }],
      },
      { type: "group", labelWidth: 112, valueWidth: 150, fields: DATE_RANGE },
      {
        type: "list",
        id: "restrict_to",
        label: "Restrict to",
        width: 294,
        source: (v) => (v.activity_by === "USER" ? "user" : "scan-station"),
      },
    ],
  },
  "activity-by-acct": {
    key: "activity-by-acct",
    name: "Activity Log by Account",
    facilityInTitle: true,
    needsAccount: true,
    blocks: [{ type: "patient", labelWidth: 136, valueWidth: 352 }],
  },
  "folder-user": {
    key: "folder-user",
    name: "Folder/User Report",
    facilityInTitle: true,
    blocks: [
      {
        type: "group",
        labelWidth: 112,
        valueWidth: 706,
        fields: [{ id: "report_type", label: "Report Type", kind: "choice", options: ["FOLDER", "USER"] }],
      },
      {
        type: "row",
        blocks: [
          {
            type: "list",
            id: "restrict_to_user",
            label: "Restrict to User",
            width: 410,
            source: (v) => (v.report_type === "USER" ? "user" : null),
          },
          {
            type: "group",
            labelWidth: 290,
            valueWidth: 94,
            alignEnd: true,
            fields: [
              ...DATE_TIME_RANGE,
              { id: "include_trailer_summary", label: "Include Trailer Summary Report", kind: "choice", options: ["Y", "N"] },
            ],
          },
        ],
      },
    ],
  },
  "scan-status": {
    key: "scan-status",
    name: "Current Scan Status",
    facilityInTitle: true,
    defaults: { report_type: "SCAN FORMS", sort_by: "PATIENT NAME" },
    blocks: [
      {
        type: "row",
        blocks: [
          {
            type: "group",
            labelWidth: 122,
            valueWidth: 228,
            fields: [
              { id: "report_type", label: "Report Type", kind: "choice", required: true, options: ["SCAN FORMS", "ASSIGN FORM ID"] },
            ],
          },
          {
            type: "group",
            labelWidth: 84,
            valueWidth: 262,
            fields: [{ id: "sort_by", label: "Sort by", kind: "choice", required: true, options: SORT_BY_OPTIONS }],
          },
        ],
      },
    ],
  },
  "transfer-perm": {
    key: "transfer-perm",
    name: "Transfer to Permanent Storage Report",
    facilityInTitle: true,
    schedule: true,
    blocks: [{ type: "group", labelWidth: 100, valueWidth: 94, fields: DATE_TIME_RANGE }],
  },
  "forms-audit": {
    key: "forms-audit",
    name: "Edited and Removed Forms Audit Report",
    facilityInTitle: true,
    needsAccount: true,
    blocks: [
      { type: "patient", labelWidth: 122, valueWidth: 326 },
      {
        type: "group",
        labelWidth: 122,
        valueWidth: 326,
        fields: [
          ...DATE_RANGE,
          { id: "from_user", label: "From User", kind: "user", required: true, gapBefore: true },
          { id: "thru_user", label: "Thru User", kind: "user", required: true },
          { id: "from_form", label: "From Form", kind: "text", required: true, maxLength: 40, gapBefore: true },
          { id: "thru_form", label: "Thru Form", kind: "text", required: true, maxLength: 40 },
          { id: "activity_type", label: "Activity Type", kind: "text", maxLength: 20, gapBefore: true },
        ],
      },
    ],
  },
  "chart-doc-error": {
    key: "chart-doc-error",
    name: "Chart Document Error Report",
    facilityInTitle: true,
    blocks: [{ type: "chart-grid" }],
  },
  "mrm-parameters": {
    key: "mrm-parameters",
    name: "List Medical Records Management Parameters",
    facilityInTitle: false,
    blocks: [
      {
        type: "group",
        labelWidth: 104,
        valueWidth: 140,
        fields: [{ id: "facility", label: "For Facility", kind: "facility" }],
      },
    ],
  },
};

/** Every field of a report, in screen order. */
export function reportFields(blocks: Block[]): FieldDef[] {
  return blocks.flatMap((b) => (b.type === "group" ? b.fields : b.type === "row" ? reportFields(b.blocks) : []));
}
