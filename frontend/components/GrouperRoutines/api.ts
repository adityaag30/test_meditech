/**
 * Types mirroring backend/app/schemas/{grouper_routines,system_status,test_patient,cc_exclusion,gems}.py
 * and the SWR keys of the grouper routine and inquiry screens.
 */
import type { PrintDestination } from "@/lib/dictionaries/api";

function query(params: Record<string, string | number | null | undefined>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

/* ---- Grouper updates ---- */

export interface WebVersion {
  mnemonic: string;
  code_set: string;
  effective_date: string;
}

export interface WebVersionList {
  items: WebVersion[];
}

export interface LoadInfo {
  from_universe: string;
  from_hcis_database: string;
  earliest_version: string | null;
  latest_version: string | null;
}

export interface LoadCreate {
  version: string;
  download_programs: boolean;
  load_programs: boolean;
  download_instructions: boolean;
  load_gems: boolean;
}

export interface LoadDictionary {
  dictionary_name: string;
  status: "Complete" | "Not Loaded" | "Not Available";
  last_code_loaded: string;
  codes_loaded: number;
  codes_in_file: number;
}

export interface GrouperLoad {
  id: number;
  version: string;
  started_at: string;
  ended_at: string | null;
  elapsed_time: string;
  user: string;
  status: "Complete" | "Downloaded";
  steps: string[];
  dictionaries: LoadDictionary[];
}

export interface GrouperLoadList {
  version: string;
  version_name: string;
  items: GrouperLoad[];
}

export interface ReportRun {
  id: number;
  report: "cc-exclusion" | "gems";
  criteria: Record<string, unknown>;
  destination: PrintDestination;
  copies: number;
  run_at: string;
}

/* ---- Abstracting System Status ---- */

export interface SystemJob {
  id: number;
  job_description: string;
  stats_date: string | null;
  fiscal_calendar: string;
  file_num: string;
  status: "Completed" | "Not Started" | "Running";
  started_at: string | null;
  ended_at: string | null;
  client: string;
  last_updated_at: string | null;
  schedule: string;
  file_type: string;
}

export interface StatusFacility {
  mnemonic: string;
  name: string;
}

export interface SystemJobGroup {
  job: SystemJob;
  children: SystemJob[];
}

export interface SystemStatusMain {
  facility: string;
  midnight_runs: SystemJobGroup[];
  daily_charges: SystemJob[];
  charges_posted_on: string | null;
  submissions: SystemJobGroup[];
}

export interface SystemStatusStatistics {
  facility: string;
  daily: SystemJobGroup[];
  daily_last_compiled: string | null;
  daily_last_purged: string | null;
  monthly: SystemJob[];
  last_compiled_calendar_month: string | null;
  last_compiled_fiscal_month: string | null;
  yearly: SystemJob[];
  last_compiled_calendar_year: string | null;
  last_compiled_fiscal_year: string | null;
  capacity: SystemJob[];
  capacity_last_compiled: string | null;
  capacity_last_purged: string | null;
}

/* ---- Test patients ---- */

export type RegType = "IN" | "NB";
export type BirthSex = "F" | "M" | "U";
export type Poa = "Y" | "N" | "U" | "W" | "1" | "";

export interface RegistrationType {
  code: RegType;
  name: string;
}

export interface TestPatientIn {
  facility: string;
  reg_type: RegType;
  financial_class: string;
  patient_class: string;
  admit_date: string;
  discharge_date: string;
  disch_disposition: string;
  override_version: string | null;
  birth_sex: BirthSex;
  age: number;
}

interface NamedRef {
  mnemonic: string;
  name: string;
}

export interface VersionRef {
  mnemonic: string;
  code_set: string;
}

export interface DiagnosisRow {
  seq: number;
  code: string;
  name: string;
  complic_comorb: "CC" | "MCC" | "";
  hac: "Yes" | "No" | "";
  poa: Poa;
}

export interface ProcedureRow {
  seq: number;
  code: string;
  name: string;
}

export interface DrgResult {
  seq: number;
  grouper_name: string;
  drg: string;
  cost_weight: number;
  est_reimb: number;
  mdc: string;
  source: string;
}

export interface DrgDetail {
  drg: string;
  drg_name: string;
  mdc_name: string;
  arithmetic_los: string;
  geometric_los: string;
  short_stay_outlier_threshold: string;
  ipps_comparable_threshold: string;
}

export interface TestPatient {
  id: number;
  facility: NamedRef;
  reg_type: RegistrationType;
  financial_class: NamedRef;
  patient_class: NamedRef;
  admit_date: string;
  discharge_date: string;
  disch_disposition: string;
  calculated_version: VersionRef | null;
  override_version: VersionRef | null;
  birth_sex: BirthSex;
  age: number;
  drg_version: string | null;
  diagnoses: DiagnosisRow[];
  procedures: ProcedureRow[];
  results: DrgResult[];
  drg_detail: DrgDetail | null;
  calculated_at: string | null;
  updated_at: string;
}

export interface CalculateIn {
  diagnoses: Array<{ code: string; poa: Poa }>;
  procedures: string[];
}

/* ---- CC exclusions ---- */

export interface CcCheck {
  version: string;
  prin_dx: string;
  prin_dx_name: string;
  prin_dx_exclusion_group: number | null;
  sec_dx: string | null;
  sec_dx_name: string | null;
  sec_dx_exclusion_index: string | null;
  complication_comorbidity: "Yes" | "No" | null;
}

/* ---- GEMs ---- */

export type GemFileType = "dx_9_10" | "dx_10_9" | "pcs_9_10" | "pcs_10_9";

export interface GemVersion {
  from_version: string;
  name: string;
  effective_date: string;
  code_set: string;
  to_version: string;
}

export interface GemCode {
  code: string;
  name: string;
}

export interface GemTarget {
  target_code: string;
  target_name: string;
  approximate: boolean;
  no_map: boolean;
  combination: boolean;
  scenario: number;
  choice_list: number;
  override: boolean;
}

export interface GemMapping {
  file_type: GemFileType;
  from_version: string;
  to_version: string;
  source_code: string;
  source_name: string;
  targets: GemTarget[];
}

export const grouperKeys = {
  loadInfo: () => "/api/grouper-updates/info",
  webVersions: () => "/api/grouper-updates/web-versions",
  loads: () => "/api/grouper-updates/loads",
  versionLoads: (version: string) => `/api/grouper-updates/versions/${encodeURIComponent(version)}/loads`,
  statusFacilities: () => "/api/abstracting-system-status/facilities",
  statusMain: (facility: string) => `/api/abstracting-system-status/${encodeURIComponent(facility)}/main`,
  statusStatistics: (facility: string) => `/api/abstracting-system-status/${encodeURIComponent(facility)}/statistics`,
  registrationTypes: () => "/api/test-patients/registration-types",
  currentTestPatient: () => "/api/test-patients/current",
  testPatients: () => "/api/test-patients",
  testPatient: (id: number) => `/api/test-patients/${id}`,
  calculate: (id: number) => `/api/test-patients/${id}/calculate`,
  ccCheck: (params: Record<string, string | null | undefined>) => `/api/cc-exclusions/check${query(params)}`,
  ccReports: () => "/api/cc-exclusions/reports",
  gemVersions: (fileType: GemFileType) => `/api/gems/versions${query({ file_type: fileType })}`,
  gemCodes: (params: Record<string, string | number | null | undefined>) => `/api/gems/codes${query(params)}`,
  gemMappings: (params: Record<string, string | null | undefined>) => `/api/gems/mappings${query(params)}`,
  gemReports: () => "/api/gems/reports",
};

/** Error text of a failed request: FastAPI's `detail` when present. */
export function errorText(err: unknown): string {
  if (err instanceof Error) {
    try {
      const body = JSON.parse(err.message) as { detail?: unknown };
      if (typeof body.detail === "string") return body.detail;
    } catch {
      return err.message;
    }
    return err.message;
  }
  return String(err);
}
