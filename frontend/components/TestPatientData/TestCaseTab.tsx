"use client";

import { useState } from "react";
import { EntryLookup } from "@/components/Dictionary/EntryLookup";
import { StatusGrid } from "@/components/GrouperRoutines/StatusGrid";
import routine from "@/components/GrouperRoutines/Routine.module.css";
import type { DiagnosisRow, DrgResult, Poa, ProcedureRow, TestPatient } from "@/components/GrouperRoutines/api";
import { CodeRows } from "./CodeRows";
import styles from "./TestPatient.module.css";

export type DiagnosisDraft = Pick<DiagnosisRow, "code" | "name" | "complic_comorb" | "hac" | "poa">;
export type ProcedureDraft = Pick<ProcedureRow, "code" | "name">;

const BLANK_DX: DiagnosisDraft = { code: "", name: "", complic_comorb: "", hac: "", poa: "" };
const BLANK_PX: ProcedureDraft = { code: "", name: "" };
const POA: Array<{ value: Poa; label: string }> = [
  { value: "", label: "" },
  { value: "Y", label: "Y" },
  { value: "N", label: "N" },
  { value: "U", label: "U" },
  { value: "W", label: "W" },
  { value: "1", label: "1" },
];

export interface TestCaseTabProps {
  patient: TestPatient;
  diagnoses: DiagnosisDraft[];
  procedures: ProcedureDraft[];
  onDiagnoses: (rows: DiagnosisDraft[]) => void;
  onProcedures: (rows: ProcedureDraft[]) => void;
}

/** LOS as the product prints it: no trailing ".0" ("2", "2.7"). */
function losText(value: string | undefined): string {
  if (!value) return "";
  const n = Number(value);
  return Number.isFinite(n) ? String(n) : value;
}

/** Test Case tab: DRG Version, diagnosis and procedure codes, and the DRG of each grouper after Calculate DRG. */
export function TestCaseTab({ patient, diagnoses, procedures, onDiagnoses, onProcedures }: TestCaseTabProps) {
  const [lookup, setLookup] = useState<{ kind: "dx" | "px"; index: number } | null>(null);
  const version = patient.drg_version;
  const detail = patient.drg_detail;
  const close = () => setLookup(null);

  return (
    <div className={styles.testCase}>
      <div className={styles.drgVersion}>
        <span className={routine.blueLabel}>DRG Version</span>
        <span className={`${routine.text} ${styles.version}`}>{version ?? ""}</span>
      </div>
      <CodeRows<DiagnosisDraft>
        title="Diagnosis Data"
        codeLabel="Code"
        rows={diagnoses}
        blank={BLANK_DX}
        onChange={onDiagnoses}
        lookupLabel={`ICD Diagnosis Lookup - ${version ?? ""}`}
        onLookup={(index) => setLookup({ kind: "dx", index })}
        extra={[
          {
            key: "cc",
            label: (
              <>
                Complic/
                <br />
                Comorb
              </>
            ),
            width: "80px",
            render: (r) => r.complic_comorb,
          },
          { key: "hac", label: "HAC", width: "56px", render: (r) => r.hac },
          {
            key: "poa",
            label: "POA",
            width: "64px",
            render: (r, i) => (
              <select
                className={styles.poa}
                aria-label={`POA ${i + 1}`}
                value={r.poa}
                onChange={(e) => {
                  const next = [...diagnoses];
                  if (i < next.length) next[i] = { ...next[i], poa: e.target.value as Poa };
                  onDiagnoses(next);
                }}
                disabled={i >= diagnoses.length}
              >
                {POA.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            ),
          },
        ]}
      />
      <CodeRows<ProcedureDraft>
        title="Procedure Data"
        codeLabel="Procedure"
        rows={procedures}
        blank={BLANK_PX}
        onChange={onProcedures}
        lookupLabel={`ICD Procedure Lookup - ${version ?? ""}`}
        onLookup={(index) => setLookup({ kind: "px", index })}
        tools
      />
      <StatusGrid<DrgResult>
        label="DRG by grouper"
        className={styles.results}
        columns={[
          { key: "seq", label: "Num", width: "48px", align: "center", render: (r) => r.seq },
          { key: "name", label: "Grouper Name", width: "34%", render: (r) => r.grouper_name },
          { key: "drg", label: "Code", width: "10%", render: (r) => r.drg },
          { key: "wt", label: "Cost Wt", width: "12%", align: "end", render: (r) => r.cost_weight.toFixed(4) },
          { key: "reimb", label: "Est Reimb", width: "14%", align: "end", render: (r) => r.est_reimb.toFixed(2) },
          { key: "mdc", label: "MDC", width: "8%", render: (r) => r.mdc },
          { key: "source", label: "Source", width: "14%", render: (r) => r.source },
        ]}
        rows={patient.results}
        getKey={(r) => String(r.seq)}
        minRows={3}
        maxRows={3}
      />
      <section className={styles.detailBox} aria-labelledby="tp-drg-caption">
        <p id="tp-drg-caption" className={styles.gridTitle}>
          DRG
        </p>
        <dl className={styles.detail}>
          {(
            [
              ["DRG Name", detail?.drg_name],
              ["MDC Name", detail?.mdc_name],
              ["Arithmetic LOS", losText(detail?.arithmetic_los)],
              ["Geometric LOS", losText(detail?.geometric_los)],
              ["Short Stay Outlier Threshold", detail?.short_stay_outlier_threshold],
              ["IPPS Comparable Threshold", detail?.ipps_comparable_threshold],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className={styles.detailRow}>
              <dt>{label}</dt>
              <dd>{value ?? ""}</dd>
            </div>
          ))}
        </dl>
      </section>

      <EntryLookup
        open={lookup?.kind === "dx"}
        slug="icd-diagnosis"
        title={`ICD Diagnosis Lookup - ${version ?? ""}`}
        version={version}
        onClose={close}
        onConfirm={(rows) => {
          const row = rows[0];
          if (row && lookup) {
            const next = [...diagnoses];
            const entry = { ...BLANK_DX, ...next[lookup.index], code: row.mnemonic, name: row.name };
            if (lookup.index < next.length) next[lookup.index] = entry;
            else next.push(entry);
            onDiagnoses(next);
          }
          close();
        }}
      />
      <EntryLookup
        open={lookup?.kind === "px"}
        slug="icd-procedure"
        title={`ICD Procedure Lookup - ${version ?? ""}`}
        version={version}
        onClose={close}
        onConfirm={(rows) => {
          const row = rows[0];
          if (row && lookup) {
            const next = [...procedures];
            const entry = { code: row.mnemonic, name: row.name };
            if (lookup.index < next.length) next[lookup.index] = entry;
            else next.push(entry);
            onProcedures(next);
          }
          close();
        }}
      />
    </div>
  );
}
