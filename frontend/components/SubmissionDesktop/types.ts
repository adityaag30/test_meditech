/** Types mirroring backend/app/schemas/selection_file.py (Submission Management Desktop part). */

export type WorklistStatus = "Unassigned" | "Assigned" | "Hold" | "Complete" | "Deleted" | "Pending";
export type AbstractStatus = "None" | "In Process" | "Hold" | "Final";
export type RegistrationStatus = "ADM" | "DIS" | "DEP" | "PRE";
export type ListKey = "patient-list" | "recently-accessed" | "selection-file";

export interface PatientListCriteriaSave {
  facilities: string[];
  from_reg_date: string | null;
  thru_reg_date: string | null;
  from_discharge_date: string | null;
  thru_discharge_date: string | null;
  attending_providers: string[];
  patient_classes: string[];
  registration_types: string[];
  registration_statuses: RegistrationStatus[];
  registration_services: string[];
  abs_financial_classes: string[];
  abstract_statuses: AbstractStatus[];
  location_mode: "all" | "selected";
  locations: string[];
  from_total_charges: string | null;
  thru_total_charges: string | null;
  assigned_users: string[];
  worklist_statuses: WorklistStatus[];
}

export interface PatientListCriteria extends PatientListCriteriaSave {
  compiled_at: string | null;
  account_count: number | null;
}

export interface WorklistEntry {
  key: string;
  label: string;
  last_accessed_at: string | null;
  account_count: number | null;
}

export interface WorklistGroup {
  name: string;
  lists: WorklistEntry[];
}

export interface WorklistHome {
  groups: WorklistGroup[];
}

export interface ListAccount {
  account_number: string;
  name: string;
  reg_at: string;
  discharge_at: string | null;
  location: string;
  patient_class: string;
  abs_status: string;
}

export interface ListAccountPage {
  title: string;
  total: number;
  items: ListAccount[];
  next_cursor: string | null;
}

export type SubmissionView = "home" | "criteria" | "list" | "selection-file";

export const SUBMISSION_ROUTE = "/test/submission-management-desktop";

export const submissionKeys = {
  worklists: () => "/api/submission-desktop/worklists",
  criteria: () => "/api/submission-desktop/patient-list-criteria",
  compile: () => "/api/submission-desktop/patient-list-criteria/compile",
  accounts: (list: ListKey, fileNumber: number | null, cursor: string | null) => {
    const q = new URLSearchParams();
    if (fileNumber) q.set("file_number", String(fileNumber));
    if (cursor) q.set("cursor", cursor);
    const s = q.toString();
    return `/api/submission-desktop/lists/${list}/accounts${s ? `?${s}` : ""}`;
  },
};

export function viewHref(view: SubmissionView, params: Record<string, string | number | null> = {}): string {
  const q = new URLSearchParams();
  if (view !== "home") q.set("view", view);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== null && v !== "") q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `${SUBMISSION_ROUTE}?${s}` : SUBMISSION_ROUTE;
}

export const WORKLIST_STATUSES: WorklistStatus[] = ["Unassigned", "Assigned", "Hold", "Complete", "Deleted", "Pending"];
export const ABSTRACT_STATUSES: AbstractStatus[] = ["None", "In Process", "Hold", "Final"];
export const REGISTRATION_STATUSES: Array<{ value: RegistrationStatus; label: string }> = [
  { value: "ADM", label: "Admitted" },
  { value: "DIS", label: "Discharged" },
  { value: "DEP", label: "Departed" },
  { value: "PRE", label: "Preadmit" },
];
