"use client";

import { useId, type ReactNode } from "react";
import { FieldInput } from "@/components/common/FieldGrid";
import type { ConversionRunCreate, ErrorLogging } from "./types";
import styles from "./AbsConversion.module.css";

/** Load File form values as typed (selects hold "", "Yes" or "No"). */
export interface LoadFileForm {
  active: string;
  description: string;
  file_path: string;
  file_name: string;
  file_header: string;
  file_creation_date: string;
  accounts_in_file: string;
  save_as_external_file: string;
  comment: string;
  pre_load_errors_only: string;
  disable_mutexes: string;
  process_errors_as_warnings: string;
  error_logging: string;
  suppress_error_logging: string;
  load_client: string;
  allow_multi_processing: string;
  multi_process_max_jobs: string;
  multi_process_group: string;
}

export const EMPTY_LOAD_FILE: LoadFileForm = {
  active: "Yes",
  description: "",
  file_path: "",
  file_name: "",
  file_header: "",
  file_creation_date: "",
  accounts_in_file: "",
  save_as_external_file: "",
  comment: "",
  pre_load_errors_only: "",
  disable_mutexes: "No",
  process_errors_as_warnings: "",
  error_logging: "Standard",
  suppress_error_logging: "No",
  load_client: "",
  allow_multi_processing: "",
  multi_process_max_jobs: "",
  multi_process_group: "",
};

type Key = keyof LoadFileForm;
interface FieldDef {
  key: Key;
  label: string;
  kind: "text" | "yesno" | "number" | "logging";
  required?: boolean;
  max?: number;
}

const MAIN: FieldDef[] = [
  { key: "active", label: "Active", kind: "yesno", required: true },
  { key: "description", label: "Description", kind: "text", required: true, max: 80 },
  { key: "file_path", label: "File Path", kind: "text", required: true, max: 160 },
  { key: "file_name", label: "File Name", kind: "text", required: true, max: 80 },
  { key: "file_header", label: "File Header", kind: "text", max: 80 },
  { key: "file_creation_date", label: "File Creation Date", kind: "text", max: 10 },
  { key: "accounts_in_file", label: "Accounts In File", kind: "number", max: 8 },
  { key: "save_as_external_file", label: "Save as External File", kind: "yesno" },
  { key: "comment", label: "Comment", kind: "text", max: 200 },
];
const LOAD: FieldDef[] = [
  { key: "pre_load_errors_only", label: "Pre-Load (Errors Only)", kind: "yesno" },
  { key: "disable_mutexes", label: "Disable Mutexes", kind: "yesno" },
  { key: "process_errors_as_warnings", label: "Process Errors As Warnings", kind: "yesno" },
  { key: "error_logging", label: "Error Logging", kind: "logging", required: true },
  { key: "suppress_error_logging", label: "Suppress Error Logging", kind: "yesno", required: true },
  { key: "load_client", label: "Load Client", kind: "text", max: 40 },
];
const MULTI: FieldDef[] = [
  { key: "allow_multi_processing", label: "Allow Multi Processing", kind: "yesno" },
  { key: "multi_process_max_jobs", label: "Multi Process Max Jobs", kind: "number", max: 2 },
  { key: "multi_process_group", label: "Multi Process Group", kind: "text", max: 40 },
];

export const REQUIRED_FIELDS = [...MAIN, ...LOAD].filter((f) => f.required);

const yn = (v: string) => (v === "Yes" ? true : v === "No" ? false : null);
const num = (v: string) => (v.trim() ? Number(v) : null);
/** "07/10/26" → "2026-07-10" (null when blank or not a date). */
function isoDate(text: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2})$/.exec(text.trim());
  return m ? `20${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : null;
}

export function toCreate(form: LoadFileForm, volume: number | null): ConversionRunCreate {
  return {
    volume,
    active: yn(form.active) ?? true,
    description: form.description.trim(),
    file_path: form.file_path.trim(),
    file_name: form.file_name.trim(),
    file_header: form.file_header.trim(),
    file_creation_date: isoDate(form.file_creation_date),
    accounts_in_file: num(form.accounts_in_file),
    save_as_external_file: yn(form.save_as_external_file),
    comment: form.comment.trim(),
    pre_load_errors_only: yn(form.pre_load_errors_only),
    disable_mutexes: yn(form.disable_mutexes) ?? false,
    process_errors_as_warnings: yn(form.process_errors_as_warnings),
    error_logging: (form.error_logging || "Standard") as ErrorLogging,
    suppress_error_logging: yn(form.suppress_error_logging) ?? false,
    load_client: form.load_client.trim(),
    allow_multi_processing: yn(form.allow_multi_processing),
    multi_process_max_jobs: num(form.multi_process_max_jobs),
    multi_process_group: form.multi_process_group.trim(),
  };
}

export interface LoadFileViewProps {
  volume: number | null;
  form: LoadFileForm;
  onChange: (form: LoadFileForm) => void;
}

/** Load File: a new volume's file and load options (three panels). */
export function LoadFileView({ volume, form, onChange }: LoadFileViewProps) {
  const id = useId();
  const control = (f: FieldDef) => {
    const cid = `${id}-${f.key}`;
    const set = (value: string) => onChange({ ...form, [f.key]: value });
    if (f.kind === "yesno" || f.kind === "logging") {
      const options = f.kind === "yesno" ? ["", "Yes", "No"] : ["Standard", "Detailed", "None"];
      return (
        <select id={cid} className={styles.select} value={form[f.key]} onChange={(e) => set(e.target.value)}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }
    return (
      <FieldInput
        id={cid}
        value={form[f.key]}
        maxLength={f.max}
        inputMode={f.kind === "number" ? "numeric" : undefined}
        placeholder={f.key === "file_creation_date" ? "MM/DD/YY" : undefined}
        onChange={(e) => set(f.kind === "number" ? e.target.value.replace(/\D/g, "") : e.target.value)}
      />
    );
  };
  const panel = (fields: FieldDef[], className: string, lead?: ReactNode) => (
    <div className={`${styles.panel} ${styles.formPanel} ${className}`}>
      {lead}
      {fields.map((f) => (
        <div key={f.key} className={styles.formRow}>
          <label htmlFor={`${id}-${f.key}`} className={styles.formLabel}>
            <span aria-hidden="true">{f.required ? "* " : ""}</span>
            {f.label}
          </label>
          <div className={styles.formValue}>{control(f)}</div>
        </div>
      ))}
    </div>
  );
  return (
    <div className={styles.loadFile}>
      {panel(
        MAIN,
        styles.loadMain,
        <div className={styles.formRow}>
          <span className={styles.formLabel}>
            <span aria-hidden="true">* </span>Volume
          </span>
          <div className={styles.formValue}>
            <span className={styles.readonlyValue}>
              {volume ?? ""}
            </span>
          </div>
        </div>,
      )}
      {panel(LOAD, styles.loadOptions)}
      {panel(MULTI, styles.loadOptions)}
    </div>
  );
}
