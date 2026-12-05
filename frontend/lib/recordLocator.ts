/** Types (mirroring backend/app/schemas/record_locator.py), SWR keys and routes of the HIM Record Locator. */

export type PatientLookupMode = "best_match" | "med_rec_num" | "emr_num" | "account_num" | "accessed";
export type WorklistSource = "requests" | "signed_out";
export type SignedOutSort = "location_user" | "name" | "terminal_digit" | "emr_number";
export type RequestStatus = "Pending" | "Filled" | "Cancelled";
export type ReportDestination = "Preview" | "Print" | "Download" | "Mail" | "Archive";

export interface RecordLocatorContext {
  today: string;
  worklist_from_date: string;
  him_dept: string;
  site: string;
}

export interface PatientMatch {
  mrn: string;
  emr_num: string;
  soc_sec_num: string;
  name: string;
  birthdate: string;
  age: number;
  birth_sex: string;
  address: string;
  city_line: string;
  phone: string;
  other_names: string;
  primary_care_prov: string;
  weight: number;
}

export interface PatientMatchPage {
  items: PatientMatch[];
  next_cursor: string | null;
  total: number;
  best: number;
  probable: number;
  possible: number;
}

export interface PortionOut {
  id: number;
  label: string;
  portion_type: string;
  account_number: string;
  visit_date: string | null;
  signed_out: boolean;
}

export interface SignoutOut {
  id: number;
  portion_id: number;
  portion: string;
  signed_out_to: string;
  date_out: string;
  comment: string;
  returned_at: string | null;
}

export interface RequestOut {
  id: number;
  portion_id: number;
  portion: string;
  requester: string;
  location: string;
  reason: string;
  priority: number;
  date_needed: string;
  comment: string;
  status: RequestStatus;
}

export interface PermanentLocationOut {
  portion: string;
  from_date: string | null;
  thru_date: string | null;
  location: string;
  comment: string;
}

export interface RecordStatus {
  mrn: string;
  emr_num: string;
  name: string;
  age: number;
  birth_sex: string;
  birthdate: string;
  special_indicators: string;
  portion_count: number;
  signed_out: SignoutOut[];
  pending_requests: RequestOut[];
  permanent_locations: PermanentLocationOut[];
}

export interface SignOutResult {
  signed_out: number;
  transferred: number;
  requests_filled: number;
}

export interface WorklistRow {
  id: number;
  mrn: string;
  name: string;
  portion: string;
  who: string;
  reason: string;
  on_date: string;
  priority: number | null;
}

export interface WorklistPage {
  items: WorklistRow[];
  next_cursor: string | null;
}

export interface ReportRunOut {
  id: number;
  report: "signed-out" | "productivity";
  site: string;
  title: string;
  subtitle: string;
  run_at: string;
  run_by: string;
  page_break: boolean;
  columns: string[];
}

export interface ReportLine {
  group: string;
  cells: string[];
}

export interface ReportLinePage {
  items: ReportLine[];
  next_cursor: string | null;
}

const BASE = "/api/record-locator";

function query(params: Record<string, string | number | null | undefined>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const recordLocatorKeys = {
  context: `${BASE}/context`,
  patients: (params: Record<string, string | number | null | undefined>) => `${BASE}/patients${query(params)}`,
  status: (mrn: string) => `${BASE}/patients/${encodeURIComponent(mrn)}`,
  portions: (mrn: string, search: string, cursor: string | null) =>
    `${BASE}/patients/${encodeURIComponent(mrn)}/portions${query({ search, cursor })}`,
  signouts: `${BASE}/signouts`,
  returns: `${BASE}/returns`,
  requests: `${BASE}/requests`,
  cancelRequests: `${BASE}/requests/cancel`,
  worklist: (params: Record<string, string | number | null | undefined>) => `${BASE}/worklist${query(params)}`,
  signedOutReport: `${BASE}/reports/signed-out`,
  productivityReport: `${BASE}/reports/productivity`,
  run: (id: number) => `${BASE}/reports/runs/${id}`,
  lines: (id: number, cursor: string | null) => `${BASE}/reports/runs/${id}/lines${query({ cursor })}`,
};

/** Every SWR key that reads record status, worklists or report rows (revalidated after a write). */
export const isRecordLocatorReadKey = (key: unknown): boolean =>
  typeof key === "string" &&
  (key.startsWith(`${BASE}/patients/`) || key.startsWith(`${BASE}/worklist`) || key.startsWith(`${BASE}/reports/runs/`));

export const RECORD_LOCATOR_HOME = "/test/record-locator-desktop";

export type DesktopMode = "batch" | "single" | "worklist" | "reports";
export type SingleAction = "sign-out" | "return" | "request" | "cancel-req" | "inquiry";

export const recordLocatorRoutes = {
  desktop: (mode?: DesktopMode, extra?: Record<string, string | undefined>) =>
    `${RECORD_LOCATOR_HOME}${query({ mode, ...(extra ?? {}) })}`,
  signedOutReport: "/test/signed-out-records-report",
  signedOutPreview: (run: number) => `/test/signed-out-records-report/preview?run=${run}`,
  productivityReport: "/test/record-locator-productivity-report",
  productivityPreview: (run: number) => `/test/record-locator-productivity-report/preview?run=${run}`,
};

/** "2026-08-01" → "08/01/26". */
export function shortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return y && m && d ? `${m}/${d}/${y.slice(2)}` : iso;
}

/** "2000-07-08" → "07/08/2000". */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${m}/${d}/${y}` : iso;
}
