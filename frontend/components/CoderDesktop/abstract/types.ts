/** Types mirroring backend/app/schemas/abstract.py, and the SWR keys that read them. */

export type TxnType = "Edit" | "Late" | "Ignored" | "Status";

export interface ReasonForVisitDxIn {
  code: string;
  alt: boolean;
  admit: boolean;
  visit: boolean;
  add: boolean;
}

export interface ReasonForVisitDxOut extends ReasonForVisitDxIn {
  num: number;
  name: string;
  effective_date: string | null;
  source: string;
}

export interface DiagnosisIn {
  code: string;
  effective_date: string;
  alt: boolean;
}

export interface DiagnosisOut extends DiagnosisIn {
  num: number;
  name: string;
}

export interface CodedName {
  mnemonic: string;
  name: string;
}

export interface HcpcsIn {
  service_date: string;
  code: string;
  quantity: number;
  subcategory: string;
  asa_code: string;
  modifiers: string[];
  surgeons: string[];
  anesthesia: string[];
  anesthetists: string[];
}

export interface HcpcsOut {
  num: number;
  service_date: string;
  code: string;
  name: string;
  level: string;
  quantity: number;
  subcategory: CodedName | null;
  asa_code: string;
  asc_group: string;
  modifiers: CodedName[];
  surgeons: CodedName[];
  anesthesia: CodedName[];
  anesthetists: CodedName[];
  source: string;
}

export interface ProviderRef {
  mnemonic: string;
  name: string;
  specialty: string;
  provider_type: string;
}

export interface ProvidersIn {
  primary_care: string;
  attending: string;
  family: string;
  referring: string;
  other: string[];
}

export interface ProvidersOut {
  primary_care: ProviderRef | null;
  attending: ProviderRef | null;
  family: ProviderRef | null;
  referring: ProviderRef | null;
  other: ProviderRef[];
}

export interface ProjectIn {
  mnemonic: string;
  comments: string[];
}

export interface ProjectOut {
  mnemonic: string;
  name: string;
  assigned_by: string;
  last_edited_by: string;
  last_edit_at: string | null;
  comments: string[];
}

export interface AbstractOut {
  account_number: string;
  reason_for_visit: string;
  drg_version: string;
  code_set: string;
  hcpcs_version: string;
  reason_for_visit_dx: ReasonForVisitDxOut[];
  diagnoses: DiagnosisOut[];
  hcpcs: HcpcsOut[];
  providers: ProvidersOut;
  projects: ProjectOut[];
  special_studies: CodedName[];
  studies_edited_at: string | null;
  studies_edited_by: string;
  last_edit_at: string | null;
  last_user: string;
}

export interface AbstractUpdate {
  reason_for_visit?: string;
  reason_for_visit_dx?: ReasonForVisitDxIn[];
  diagnoses?: DiagnosisIn[];
  hcpcs?: HcpcsIn[];
  providers?: ProvidersIn;
  projects?: ProjectIn[];
  special_studies?: string[];
}

export interface CheckRow {
  screen: string;
  check_type: string;
  action: "Reject" | "Warning";
  level: "Field" | "Final";
  description: string;
}

export interface CheckList {
  items: CheckRow[];
}

export interface InquiryTransaction {
  id: number;
  txn_at: string;
  txn_type: TxnType;
  field: string;
  from_value: string;
  to_value: string;
  user: string;
  source: string;
  procedure: string;
}

export interface InquiryTransactionPage {
  items: InquiryTransaction[];
  next_cursor: string | null;
}

export interface CodingTaskRow {
  id: number;
  task_at: string;
  task_type: string;
  to: string;
  assigned: string;
  subject: string;
  status: string;
}

export interface CodingTaskPage {
  items: CodingTaskRow[];
  next_cursor: string | null;
}

const base = (n: string) => `/api/coder-desktop/accounts/${encodeURIComponent(n)}`;

export const abstractKeys = {
  abstract: (accountNumber: string) => `${base(accountNumber)}/abstract`,
  checks: (accountNumber: string) => `${base(accountNumber)}/abstract/checks`,
  transactions: (accountNumber: string, from: string, thru: string, types: TxnType[], cursor: string | null) => {
    const q = new URLSearchParams({ from_date: from, thru_date: thru, limit: "200" });
    types.forEach((t) => q.append("types", t));
    if (cursor) q.set("cursor", cursor);
    return `${base(accountNumber)}/inquiry-transactions?${q.toString()}`;
  },
  codingTasks: (accountNumber: string, from: string, thru: string, cursor: string | null) => {
    const q = new URLSearchParams({ from_date: from, thru_date: thru, limit: "200" });
    if (cursor) q.set("cursor", cursor);
    return `${base(accountNumber)}/coding-tasks?${q.toString()}`;
  },
};

/** Every key that shows the abstract (revalidated after a save). */
export const isAbstractKey = (accountNumber: string) => (key: unknown) =>
  typeof key === "string" && key.startsWith(base(accountNumber));

