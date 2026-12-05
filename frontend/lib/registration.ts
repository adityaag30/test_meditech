/** Types mirroring backend/app/schemas/registration.py, and the SWR keys of Registration Management. */

export type RegistrationLookupKey =
  | "account_num"
  | "med_rec_num"
  | "emr_num"
  | "name"
  | "phone"
  | "policy_num"
  | "birthdate"
  | "email"
  | "accessed";

export interface RegistrationLookupRow {
  account_number: string;
  name: string;
  birthdate: string;
  reg_type: string;
  reg_date: string;
  location: string;
  mrn: string;
  other_names: string;
  reg_type_name: string;
  age: number;
  birth_sex: string;
  address: string;
  city_state_zip: string;
  phone: string;
  conf_comm_addr: string;
  restrictions: string;
  current_location: string;
  room_bed: string;
  initial_location: string;
  temp_loc: string;
  other_loc: string;
  vip: string;
  confidential: string;
  client: string;
  acct_status: string;
}

export interface GuarantorOut {
  number: string;
  name: string;
  address: string;
  city_state_zip: string;
  home_phone: string;
  email: string;
  relationship: string;
}

export interface InsuranceOut {
  seq: number;
  insurance: string;
  subscriber: string;
  policy_number: string;
}

export interface RegTypeHistoryOut {
  reg_type: string;
  reg_at: string;
  dis_at: string | null;
  location: string;
  attending_provider: string;
}

export interface RegistrationFpoc {
  accessibility_needs: string;
  accessibility_needs_detail: string;
  language_services: string;
  language_services_type: string;
  language_waiver_signed: string;
  other_aux_aids_detail: string;
  additional_language_detail: string;
  advance_directive: string;
  advance_directive_absent: string;
  research_study: string;
}

export interface RegistrationVisitOut {
  account_number: string;
  admit_provider: string;
  attending_provider: string;
  emergency_provider: string;
  service: string;
  admission_priority: string;
  admission_source: string;
  critical_access_account: string;
  reason_for_visit: string;
  visit_comment: string;
  special_indicators: string;
  guarantor: GuarantorOut;
  insurances: InsuranceOut[];
  reg_type_history: RegTypeHistoryOut[];
  fpoc: RegistrationFpoc;
}

function query(params: Record<string, string | null | undefined>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) q.set(k, v);
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const registrationKeys = {
  worklistTree: () => "/api/registration/worklist-tree",
  accounts: (params: { search: string; key: RegistrationLookupKey; cursor: string | null }) =>
    `/api/registration/accounts${query({ search: params.search, key: params.key, cursor: params.cursor })}`,
  visit: (accountNumber: string) => `/api/registration/accounts/${encodeURIComponent(accountNumber)}/visit`,
};
