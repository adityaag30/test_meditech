import { parseUtc } from "@/lib/formatDate";

/** Types mirroring backend/app/schemas/patient.py, and the SWR keys that read them. */

export type AccountLookupKey = "name" | "account_num" | "med_rec_num" | "emr_num" | "birthdate" | "accessed";

export interface AccountLookupRow {
  account_number: string;
  name: string;
  birthdate: string;
  reg_date: string;
  mrn: string;
  abs_status: string;
  reg_type: string;
  age: number;
  birth_sex: string;
  other_names: string;
  patient_class: string;
  financial_class: string;
  registered_date: string;
  discharge_disposition: string;
  length_of_stay: number | null;
  current_location: string;
  room_bed: string;
  initial_location: string;
  other_loc: string;
  client: string;
  total_amount: number | null;
}

export interface AccountDetail {
  account_number: string;
  facility: string;
  facility_name: string;
  reg_type: string;
  status: string;
  location: string;
  location_name: string;
  patient_class: string;
  patient_class_name: string;
  admit_at: string;
  discharge_at: string | null;
  length_of_stay: number | null;
  age_at_reg: number;
  abs_status: string;
  financial_class: string;
  primary_insurance: string;
  client: string;
  discharge_disposition: string;
  mrn: string;
  emr_num: string;
  last_name: string;
  first_name: string;
  middle_name: string;
  prefix: string;
  suffix: string;
  pronouns: string;
  birthdate: string;
  age: number;
  birth_sex: string;
  legal_sex: string;
  mothers_name: string;
  vip: string;
  vip_comment: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  county: string;
  country: string;
  email: string;
  phone: string;
  phone_type: string;
  last_accessed_at: string | null;
}

export interface AccountAccessed {
  account_number: string;
  last_accessed_at: string;
}

export interface WorklistOut {
  mnemonic: string;
  name: string;
}

export interface WorklistGroupOut {
  mnemonic: string;
  name: string;
  worklists: WorklistOut[];
}

export interface WorklistTree {
  groups: WorklistGroupOut[];
}

function query(params: Record<string, string | null | undefined>): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) q.set(k, v);
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const coderDesktopKeys = {
  worklistTree: () => "/api/coder-desktop/worklist-tree",
  accounts: (params: { search: string; key: AccountLookupKey; cursor: string | null }) =>
    `/api/accounts${query({ search: params.search, key: params.key, cursor: params.cursor })}`,
  account: (accountNumber: string) => `/api/accounts/${encodeURIComponent(accountNumber)}`,
  accessed: (accountNumber: string) => `/api/accounts/${encodeURIComponent(accountNumber)}/accessed`,
};

/** Birthdate (ISO date) as MM/DD/YYYY, without a timezone shift. */
export function formatBirthdate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${m}/${d}/${y}`;
}

/** UTC timestamp as local MM/DD/YY. */
export function formatShortDate(iso: string): string {
  return parseUtc(iso).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "2-digit" });
}
