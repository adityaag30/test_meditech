import type { BirthSex, RegType, TestPatient, TestPatientIn } from "@/components/GrouperRoutines/api";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";

interface Ref {
  mnemonic: string;
  name: string;
}

/** Patient tab values while they are edited (dates as typed, "MM/DD/YY"). */
export interface PatientForm {
  facility: Ref | null;
  regType: { code: RegType; name: string } | null;
  financialClass: Ref | null;
  patientClass: Ref | null;
  admitDate: string;
  dischargeDate: string;
  dischDisposition: string;
  overrideVersion: { mnemonic: string; code_set: string } | null;
  birthSex: BirthSex | "";
  age: string;
}

export const BLANK_FORM: PatientForm = {
  facility: null,
  regType: null,
  financialClass: null,
  patientClass: null,
  admitDate: "",
  dischargeDate: "",
  dischDisposition: "",
  overrideVersion: null,
  birthSex: "",
  age: "",
};

export function formFrom(p: TestPatient): PatientForm {
  return {
    facility: p.facility,
    regType: p.reg_type,
    financialClass: p.financial_class,
    patientClass: p.patient_class,
    admitDate: formatDateOnly(p.admit_date),
    dischargeDate: formatDateOnly(p.discharge_date),
    dischDisposition: p.disch_disposition,
    overrideVersion: p.override_version,
    birthSex: p.birth_sex,
    age: String(p.age),
  };
}

/** Required fields left empty, as the "fields need to be filled in" error lists them. */
export function missingFields(f: PatientForm): string[] {
  const missing: string[] = [];
  if (!f.facility) missing.push("Facility");
  if (!f.regType) missing.push("Registration Type");
  if (!f.financialClass) missing.push("ABS Financial Class");
  if (!f.patientClass) missing.push("Patient Class");
  if (!f.admitDate.trim()) missing.push("Admit Date");
  if (!f.dischargeDate.trim()) missing.push("Discharge Date");
  if (!f.dischDisposition.trim()) missing.push("Disch Disposition");
  if (!f.birthSex) missing.push("Birth Sex");
  if (!f.age.trim()) missing.push("Age");
  return missing;
}

/** Request body, or the error lines that stop the save. */
export function toBody(f: PatientForm): { body: TestPatientIn } | { errors: string[] } {
  const missing = missingFields(f);
  if (missing.length) {
    return {
      errors: [`${missing.length} field${missing.length === 1 ? " needs" : "s need"} to be filled in.`, ...missing],
    };
  }
  const admit = parseShortDate(f.admitDate);
  const discharge = parseShortDate(f.dischargeDate);
  if (!admit) return { errors: ["Admit Date is not a valid date."] };
  if (!discharge) return { errors: ["Discharge Date is not a valid date."] };
  if (discharge < admit) return { errors: ["Cannot be less than Admit Date."] };
  const age = Number(f.age);
  if (!Number.isInteger(age) || age < 0 || age > 124) return { errors: ["Age must be a number from 0 to 124."] };
  return {
    body: {
      facility: f.facility?.mnemonic ?? "",
      reg_type: f.regType?.code ?? "IN",
      financial_class: f.financialClass?.mnemonic ?? "",
      patient_class: f.patientClass?.mnemonic ?? "",
      admit_date: admit,
      discharge_date: discharge,
      disch_disposition: f.dischDisposition.trim().toUpperCase(),
      override_version: f.overrideVersion?.mnemonic ?? null,
      birth_sex: f.birthSex || "U",
      age,
    },
  };
}
