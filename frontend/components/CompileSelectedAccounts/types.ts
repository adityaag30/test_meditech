/** Types mirroring backend/app/schemas/selection_file.py, and the API keys of selection files. */

export type CompileType = "Patient" | "Statistical";
export type CompileStatus = "New" | "Compiled";
export type LimitType = "" | "Sampling of Accounts";
export type LimitWithin = "" | "All";
export type Operator =
  | ""
  | "Equal To"
  | "Not Equal To"
  | "In Range"
  | "Exclude Range"
  | "Exists"
  | "Does Not Exist"
  | "Contains Any"
  | "Not Contains Any"
  | "Contains All"
  | "Not Contains All"
  | "In List"
  | "Not In List";
export type FieldKind = "text" | "date" | "number";

export const OPERATORS: Exclude<Operator, "">[] = [
  "Equal To",
  "Not Equal To",
  "In Range",
  "Exclude Range",
  "Exists",
  "Does Not Exist",
  "Contains Any",
  "Not Contains Any",
  "Contains All",
  "Not Contains All",
  "In List",
  "Not In List",
];
export const RANGE_OPERATORS: Operator[] = ["In Range", "Exclude Range"];
export const LIST_OPERATORS: Operator[] = [
  "Contains Any",
  "Not Contains Any",
  "Contains All",
  "Not Contains All",
  "In List",
  "Not In List",
];

export interface DataFieldDef {
  key: string;
  label: string;
  indexed: boolean;
  kind: FieldKind;
  lookup: string | null;
}

export interface CriteriaRow {
  field_key: string;
  operator: Operator;
  from_value: string;
  thru_value: string;
  thru_exact: boolean;
  values: string[];
}

export interface CriteriaRowOut extends CriteriaRow {
  label: string;
  indexed: boolean;
  type: string;
}

export interface FacilityCount {
  mnemonic: string;
  name: string;
  count: number | null;
}

export interface SelectionFileDetail {
  file_number: number;
  title: string;
  compile_type: CompileType;
  compile_status: CompileStatus;
  user: string | null;
  device: string;
  compile_started_at: string | null;
  compile_completed_at: string | null;
  total_count: number | null;
  accessible_count: number | null;
  limit_type: LimitType;
  limit_within: LimitWithin;
  limit_count: number | null;
  copy_from_file_number: number | null;
  facilities: FacilityCount[];
  sort_fields: CriteriaRowOut[];
  data_fields: CriteriaRowOut[];
}

export interface SelectionFileSave {
  file_number: number | null;
  title: string;
  facilities: string[];
  compile_type: CompileType;
  copy_from_file_number: number | null;
  limit_type: LimitType;
  limit_within: LimitWithin;
  limit_count: number | null;
  sort_fields: CriteriaRow[];
  data_fields: CriteriaRow[];
}

export interface SelectionFileRow {
  file_number: number;
  title: string;
  compile_status: CompileStatus;
  accessible_count: number | null;
  compile_completed_at: string | null;
}

/** A criteria row being edited: the saved fields plus the data field's name / index flag. */
export type EditRow = CriteriaRowOut;

export const selectionKeys = {
  base: "/api/selection-files",
  file: (n: number) => `/api/selection-files/${n}`,
  compile: () => "/api/selection-files/compile",
  files: (cursor: string | null) => `/api/selection-files${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`,
  dataFields: (search: string) => `/api/selection-files/data-fields${search ? `?search=${encodeURIComponent(search)}` : ""}`,
};

export const COMPILE_ROUTE = "/test/compile-selected-accounts";

/** Desktops the routine is opened from (`?from=`); Close returns there. */
export const COMPILE_ORIGINS = {
  "coder-desktop": "/test/abstracting-coder-desktop/reports",
  "submission-desktop": "/test/submission-management-desktop",
} as const;

export type CompileOrigin = keyof typeof COMPILE_ORIGINS;

export function compileOrigin(value: string | null): CompileOrigin {
  return value === "coder-desktop" ? "coder-desktop" : "submission-desktop";
}

/** The routine's URL with `query`, keeping the desktop it was opened from. */
export function compileHref(origin: CompileOrigin, query: Record<string, string | number> = {}): string {
  const params = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]));
  if (origin !== "submission-desktop") params.set("from", origin);
  const qs = params.toString();
  return qs ? `${COMPILE_ROUTE}?${qs}` : COMPILE_ROUTE;
}

export function emptyRow(f: DataFieldDef, section: "sort" | "data"): EditRow {
  return {
    field_key: f.key,
    label: f.label,
    indexed: f.indexed,
    type: section === "sort" ? "Account" : "",
    operator: "",
    from_value: "",
    thru_value: "",
    thru_exact: false,
    values: [],
  };
}

/** Text of a row's From Value cell (list operators show their values). */
export function fromText(row: CriteriaRow): string {
  return row.values.length ? row.values.join(", ") : row.from_value;
}
