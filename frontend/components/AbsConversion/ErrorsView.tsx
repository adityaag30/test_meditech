"use client";

import { useId } from "react";
import { FieldInput } from "@/components/common/FieldGrid";
import { PickField, RadioBox } from "@/components/common/RoutineFields";
import type { ConversionRunDetail } from "./types";
import styles from "./AbsConversion.module.css";

export interface ErrorsCriteria {
  selectFrom: "errors" | "discrepancies";
  volume: number | null;
  type: "all" | "critical" | "error" | "warning";
  record: string | null;
  limitErrors: "yes" | "no" | null;
  numErrors: string;
}

export const EMPTY_ERRORS: ErrorsCriteria = {
  selectFrom: "errors",
  volume: null,
  type: "all",
  record: null,
  limitErrors: null,
  numErrors: "",
};

const RECORDS = [
  "All", "Demographic", "Registration", "Provider", "Other Provider", "Service", "Special Care Unit",
  "Maternity/Newborn", "Stillborn", "Procedure", "HCPCS/CPT", "Reason For Visit Dx", "Diagnosis", "Status",
  "Charge", "Insurance", "Special Study", "Project", "CDS Query", "APC", "Insurance Query", "Claim APG/EAPG",
  "APG/EAPG", "RCR Visit", "Std Cost Total", "Std Cost Group", "Std Cost Period", "Std Cost Daily",
];

export interface ErrorsViewProps {
  criteria: ErrorsCriteria;
  onChange: (c: ErrorsCriteria) => void;
  onPickVolume: () => void;
  /** Compiled list (after Compile); null shows the criteria. */
  compiled: ConversionRunDetail | null;
}

/** Errors: search a volume's load errors or discrepancies by type and record. */
export function ErrorsView({ criteria, onChange, onPickVolume, compiled }: ErrorsViewProps) {
  const id = useId();
  if (compiled) {
    const errors = criteria.selectFrom === "errors";
    return (
      <section className={styles.listPanel} aria-label={errors ? "Errors" : "Discrepancies"}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Volume</th>
              <th scope="col">Description</th>
              <th scope="col">Type</th>
              <th scope="col">Record</th>
              <th scope="col">{errors ? "Errors" : "Discrepancies"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={styles.num}>{compiled.volume}</td>
              <td>{compiled.description}</td>
              <td>{criteria.type === "all" ? "All" : criteria.type[0].toUpperCase() + criteria.type.slice(1)}</td>
              <td>{criteria.record ?? ""}</td>
              <td className={styles.num}>
                {(errors ? compiled.error_count : compiled.discrepancy_count).toLocaleString("en-US")}
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    );
  }
  const set = (patch: Partial<ErrorsCriteria>) => onChange({ ...criteria, ...patch });
  return (
    <div className={styles.errors}>
      <RadioBox
        legend="Select From"
        name={`${id}-from`}
        value={criteria.selectFrom}
        onChange={(v) => set({ selectFrom: v })}
        options={[
          { value: "errors", label: "Errors" },
          { value: "discrepancies", label: "Discrepancies" },
        ]}
        className={styles.selectFrom}
      />
      <div className={`${styles.panel} ${styles.restrict}`}>
        <PickField
          label="Restrict To Volume"
          name="Restrict To Volume"
          required
          value={criteria.volume ? String(criteria.volume) : ""}
          active={false}
          onFocus={() => undefined}
          onPick={onPickVolume}
        />
      </div>
      <div className={styles.typeRecord}>
        <RadioBox
          legend="Type"
          required
          name={`${id}-type`}
          value={criteria.type}
          onChange={(v) => set({ type: v })}
          options={[
            { value: "all", label: "All" },
            { value: "critical", label: "Critical" },
            { value: "error", label: "Error" },
            { value: "warning", label: "Warning" },
          ]}
        />
        <RadioBox
          legend="Record"
          required
          name={`${id}-record`}
          value={criteria.record}
          onChange={(v) => set({ record: v })}
          rows={10}
          options={RECORDS.map((r) => ({ value: r, label: r }))}
        />
      </div>
      <div className={`${styles.panel} ${styles.limit}`}>
        <span className={styles.formLabel} id={`${id}-limit`}>
          Limit Errors
        </span>
        <RadioBox
          ariaLabel="Limit Errors"
          inline
          name={`${id}-limit-radio`}
          value={criteria.limitErrors}
          onChange={(v) => set({ limitErrors: v, numErrors: v === "yes" ? criteria.numErrors : "" })}
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
          className={styles.inlineRadios}
        />
        <label className={styles.formLabel} htmlFor={`${id}-num`}>
          Num Errors
        </label>
        <FieldInput
          id={`${id}-num`}
          inputMode="numeric"
          maxLength={6}
          readOnly={criteria.limitErrors !== "yes"}
          value={criteria.numErrors}
          onChange={(e) => set({ numErrors: e.target.value.replace(/\D/g, "") })}
        />
      </div>
    </div>
  );
}
