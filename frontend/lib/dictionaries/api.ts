/** Types mirroring backend/app/schemas/{dictionary,reference}.py, and the SWR keys that read them. */

export type YesNoAll = "yes" | "no" | "all";
export type IncludeMode = "all" | "selected" | "range";
export type ReportFormat = "Summary" | "Detail";
export type PrintDestination = "Preview" | "Print" | "Download" | "Mail" | "Archive";
export type AttributeValue = string | number | boolean | null | string[] | string[][];

export interface GrouperVersion {
  id: number;
  mnemonic: string;
  name: string;
  code_set: string;
  effective_date: string;
}

export interface Facility {
  id: number;
  mnemonic: string;
  name: string;
  him_dept: string;
  acct_prefix: string;
  active: boolean;
  is_hospital: boolean;
}

export interface StaffUser {
  id: number;
  mnemonic: string;
  name: string;
  initials: string;
  is_provider: boolean;
  default_device: string;
}

export interface DictionaryInfo {
  slug: string;
  title: string;
  key_label: string;
  lookup_title: string;
  versioned: boolean;
  editable: boolean;
  has_facilities: boolean;
  current_version: GrouperVersion | null;
  /** Dictionary whose entries are the versions (e.g. `hcpcs-cpt-version`); null = grouper versions. */
  version_dictionary: string | null;
  version_lookup_title: string | null;
}

export interface EntrySummary {
  id: number;
  mnemonic: string;
  name: string;
  active: boolean;
  /** Lookup partition (HCPCS level, code-edit code type); "" when none. */
  category: string;
  source: string;
  /** Attribute columns requested with `attrs`. */
  extra: Record<string, string | null>;
}

export interface EffectiveDate {
  effective_date: string;
}

export interface Page<T> {
  items: T[];
  next_cursor: string | null;
}

export interface FacilityRef {
  mnemonic: string;
  name: string;
}

export interface EntryDetail {
  id: number;
  dictionary: string;
  version: string | null;
  mnemonic: string;
  active: boolean;
  name: string;
  category: string;
  source: string;
  attributes: Record<string, AttributeValue>;
  facilities: FacilityRef[];
  last_edited_at: string;
}

export interface EntryUpdate {
  active?: boolean;
  name?: string;
  attributes?: Record<string, AttributeValue>;
}

export interface HistoryRow {
  id: number;
  occurred_at: string;
  action: "new" | "edit";
  record: string;
  user_name: string;
  client: string;
  changed_fields: Record<string, AttributeValue>;
}

export interface QueueStatus {
  queue: string;
  pending_transactions: number;
  last_sequence: number;
  last_dictionary: string | null;
  last_mnemonic: string | null;
}

/** Edit-control definition: label/value pairs and Record / Field grids (rows of 5 cells). */
export interface EditControls {
  source: string;
  actual_update: Array<[string, string]>;
  permit_local_entry: Array<[string, string]>;
  records: string[][];
  fields: string[][];
}

export interface SystemStatus {
  queues: QueueStatus[];
  pending_transactions: string[];
  custom_flags: string[];
  edit_controls: EditControls | null;
}

export interface ListFilter {
  include: IncludeMode;
  items: string[];
  from_mnemonic: string | null;
  thru_mnemonic: string | null;
}

export interface ReportCriteria {
  active: YesNoAll;
  include: IncludeMode;
  entries: string[];
  from_mnemonic: string | null;
  thru_mnemonic: string | null;
  facilities: string[];
  /** `yes` / `no` / `all`, or a value the attribute (or `category`) must equal. */
  attribute_filters: Record<string, string>;
  list_filters: Record<string, ListFilter>;
  effective_from: string | null;
  effective_thru: string | null;
  qualifier: string | null;
  /** Audit criteria (Submission Schedule Audit). */
  audit?: AuditCriteria | null;
}

export interface AuditCriteria {
  /** UTC ISO timestamps. */
  from_at: string;
  thru_at: string;
  actions: boolean;
  runs: boolean;
}

export interface ReportRunCreate {
  version: string | null;
  criteria: ReportCriteria;
  report_format: ReportFormat;
  destination: PrintDestination;
  copies: number;
}

export interface ReportRun {
  id: number;
  dictionary: string;
  title: string;
  site: string;
  version: string | null;
  report_format: ReportFormat;
  destination: PrintDestination;
  copies: number;
  criteria: ReportCriteria;
  run_at: string;
  run_by: string;
}

export interface ReportRow {
  mnemonic: string;
  name: string;
  active: boolean;
  source: string;
  attributes: Record<string, AttributeValue>;
  facilities: string[];
}

export type Weekday = "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";

/** One day of the ABS Coder Capacity Override tab's Capacity grid. */
export interface CapacityDay {
  date: string;
  weekday: Weekday;
  current_capacity: number | null;
  override_capacity: number | null;
}

export interface CapacityDayPage {
  coder: string;
  from_date: string;
  thru_date: string;
  items: CapacityDay[];
}

export interface OverrideSave {
  from_date: string;
  thru_date: string;
  days: Array<{ date: string; override_capacity: number | null }>;
}

/** 422 body of a report run whose required criteria are empty. */
export interface CriteriaError {
  message: string;
  fields: string[];
}

const BASE = "/api/dictionaries";

function query(params: Record<string, string | number | null | undefined>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const dictionaryKeys = {
  info: (slug: string) => `${BASE}/${slug}`,
  /** Version lookup rows of a versioned dictionary (grouper versions or its version dictionary). */
  versions: (slug: string, params: Record<string, string | null | undefined> = {}) =>
    `${BASE}/${slug}/versions${query(params)}`,
  /** Grouper Version Lookup rows (the Grouper Version Dictionary's versions). */
  grouperVersions: (params: Record<string, string | null | undefined> = {}) =>
    `${BASE}/grouper-versions${query(params)}`,
  entryBase: (slug: string) => `${BASE}/${slug}/entries`,
  entries: (slug: string, params: Record<string, string | number | null | undefined>) =>
    `${BASE}/${slug}/entries${query(params)}`,
  entry: (slug: string, mnemonic: string, version: string | null) =>
    `${BASE}/${slug}/entries/${encodeURIComponent(mnemonic)}${query({ version })}`,
  history: (slug: string, mnemonic: string, version: string | null, record: string | null, cursor: string | null) =>
    `${BASE}/${slug}/entries/${encodeURIComponent(mnemonic)}/history${query({ version, record, cursor })}`,
  effectiveDates: (slug: string, mnemonic: string, version: string | null, qualifier: string | null) =>
    `${BASE}/${slug}/entries/${encodeURIComponent(mnemonic)}/effective-dates${query({ version, qualifier })}`,
  systemStatus: (slug: string, mnemonic: string, version: string | null) =>
    `${BASE}/${slug}/entries/${encodeURIComponent(mnemonic)}/system-status${query({ version })}`,
  reports: (slug: string) => `${BASE}/${slug}/reports`,
  report: (slug: string, id: number) => `${BASE}/${slug}/reports/${id}`,
  reportRows: (slug: string, id: number, cursor: string | null) =>
    `${BASE}/${slug}/reports/${id}/rows${query({ cursor, limit: 50 })}`,
  facilities: (params: Record<string, string | null | undefined>) => `/api/facilities${query(params)}`,
  me: () => "/api/users/me",
  /** Person Lookup rows (staff members). */
  staff: (params: Record<string, string | null | undefined>) => `/api/staff${query(params)}`,
  newCoder: () => "/api/coder-capacity/coders",
  capacityDays: (coder: string, fromDate: string, thruDate: string) =>
    `/api/coder-capacity/coders/${encodeURIComponent(coder)}/days${query({ from_date: fromDate, thru_date: thruDate })}`,
  capacityOverrides: (coder: string) => `/api/coder-capacity/coders/${encodeURIComponent(coder)}/overrides`,
};

/** App routes of the dictionary screens. */
export const dictionaryRoutes = {
  screen: (slug: string, opts: { version?: string | null; mode?: "edit" } = {}) =>
    `/test/dictionaries/${slug}${query({ version: opts.version, mode: opts.mode })}`,
  /** `q`: the qualifier (e.g. ABS financial class) the record is shown for. */
  entry: (slug: string, mnemonic: string, opts: { version?: string | null; mode?: "edit"; q?: string | null } = {}) =>
    `/test/dictionaries/${slug}/${encodeURIComponent(mnemonic)}${query({ version: opts.version, q: opts.q, mode: opts.mode })}`,
  history: (slug: string, mnemonic: string, opts: { version?: string | null; mode?: "edit" } = {}) =>
    `/test/dictionaries/${slug}/${encodeURIComponent(mnemonic)}/history${query({ version: opts.version, mode: opts.mode })}`,
  report: (slug: string, version?: string | null) => `/test/dictionaries/${slug}/report${query({ version })}`,
  audit: (slug: string, version?: string | null) => `/test/dictionaries/${slug}/audit${query({ version })}`,
  preview: (slug: string, run: number) => `/test/dictionaries/${slug}/report/preview${query({ run })}`,
};
