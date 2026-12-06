"use client";

import { useState, type ReactNode } from "react";
import { DateModal } from "@/components/common/DateModal";
import { FacilityLookup } from "@/components/common/FacilityLookup";
import { LookupField } from "@/components/common/LookupField";
import { LookupModal } from "@/components/common/LookupModal";
import { EntryLookup } from "@/components/Dictionary/EntryLookup";
import { VersionLookup } from "@/components/Dictionary/VersionLookup";
import routine from "@/components/GrouperRoutines/Routine.module.css";
import { grouperKeys, type RegistrationType, type VersionRef } from "@/components/GrouperRoutines/api";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import type { PatientForm } from "./form";
import styles from "./TestPatient.module.css";

type Picker = "facility" | "regType" | "financial" | "patientClass" | "admit" | "discharge" | "override" | null;

export interface PatientTabProps {
  form: PatientForm;
  onChange: (patch: Partial<PatientForm>) => void;
  calculatedVersion: VersionRef | null;
}

function Row({ id, label, required, children }: { id: string; label: string; required?: boolean; children: ReactNode }) {
  return (
    <>
      <label htmlFor={id} className={[routine.label, required ? routine.required : ""].join(" ")}>
        {label}
      </label>
      <div className={routine.value}>{children}</div>
    </>
  );
}

/** Patient tab: the test patient's registration, dates, grouper version and demographics. */
export function PatientTab({ form, onChange, calculatedVersion }: PatientTabProps) {
  const [picker, setPicker] = useState<Picker>(null);
  const close = () => setPicker(null);
  const lookup = (id: string, label: string, value: string, open: Picker, title: string) => (
    <LookupField
      id={id}
      className={styles.wide}
      value={value}
      readOnly
      lookupLabel={title}
      onLookup={() => setPicker(open)}
      onClick={() => setPicker(open)}
      aria-label={label}
    />
  );
  const dateField = (id: string, key: "admitDate" | "dischargeDate", open: Picker) => (
    <LookupField
      id={id}
      className={styles.wide}
      value={form[key]}
      maxLength={10}
      placeholder="MM/DD/YY"
      lookupLabel="Date"
      onLookup={() => setPicker(open)}
      onChange={(e) => onChange({ [key]: e.target.value })}
    />
  );

  return (
    <div className={styles.patientForm}>
      <div className={`${routine.frame} ${routine.rows} ${styles.group}`}>
        <Row id="tp-facility" label="Facility" required>
          {lookup("tp-facility", "Facility", form.facility?.name ?? "", "facility", "MIS Facility Lookup")}
        </Row>
        <Row id="tp-reg-type" label="Registration Type" required>
          {lookup("tp-reg-type", "Registration Type", form.regType?.name ?? "", "regType", "Registration Type Lookup")}
        </Row>
        <Row id="tp-financial" label="ABS Financial Class" required>
          {lookup("tp-financial", "ABS Financial Class", form.financialClass?.name ?? "", "financial", "ABS Financial Class Lookup")}
        </Row>
        <Row id="tp-patient-class" label="Patient Class" required>
          {lookup("tp-patient-class", "Patient Class", form.patientClass?.name ?? "", "patientClass", "Patient Class Lookup")}
        </Row>
      </div>
      <div className={`${routine.frame} ${routine.rows} ${styles.group}`}>
        <Row id="tp-admit" label="Admit Date" required>
          {dateField("tp-admit", "admitDate", "admit")}
        </Row>
        <Row id="tp-discharge" label="Discharge Date" required>
          {dateField("tp-discharge", "dischargeDate", "discharge")}
        </Row>
        <Row id="tp-disposition" label="Disch Disposition" required>
          <input
            id="tp-disposition"
            className={`${routine.input} ${styles.wide}`}
            value={form.dischDisposition}
            maxLength={2}
            onChange={(e) => onChange({ dischDisposition: e.target.value })}
          />
        </Row>
      </div>
      <div className={`${routine.frame} ${routine.rows} ${styles.group}`}>
        <span className={routine.label}>Calculated Grouper Version</span>
        <span className={`${routine.text} ${routine.readonly}`}>{calculatedVersion?.mnemonic ?? ""}</span>
        <span className={routine.label}>Code Set</span>
        <span className={`${routine.text} ${routine.readonly}`}>{calculatedVersion?.code_set ?? ""}</span>
        <span className={styles.gap} aria-hidden="true" />
        <label htmlFor="tp-override" className={routine.label}>
          Override Grouper Version
        </label>
        <LookupField
          id="tp-override"
          className={styles.version}
          value={form.overrideVersion?.mnemonic ?? ""}
          readOnly
          lookupLabel="Grouper Version Lookup"
          onLookup={() => setPicker("override")}
          onClick={() => setPicker("override")}
          onKeyUp={(e) => {
            if (e.key === "Delete" || e.key === "Backspace") onChange({ overrideVersion: null });
          }}
        />
        <span className={routine.label}>Code Set</span>
        <span className={`${routine.text} ${routine.readonly}`}>{form.overrideVersion?.code_set ?? ""}</span>
      </div>
      <div className={`${routine.frame} ${routine.rows} ${styles.group}`}>
        <Row id="tp-sex" label="Birth Sex" required>
          <select
            id="tp-sex"
            className={`${routine.input} ${styles.wide} ${styles.plainSelect}`}
            value={form.birthSex}
            onChange={(e) => onChange({ birthSex: e.target.value as PatientForm["birthSex"] })}
          >
            <option value="" />
            <option value="F">F - Female</option>
            <option value="M">M - Male</option>
            <option value="U">U - Unknown</option>
          </select>
        </Row>
        <Row id="tp-age" label="Age" required>
          <input
            id="tp-age"
            className={`${routine.input} ${styles.wide}`}
            inputMode="numeric"
            value={form.age}
            maxLength={3}
            onChange={(e) => onChange({ age: e.target.value.replace(/\D/g, "") })}
          />
        </Row>
      </div>

      <FacilityLookup
        selectOne
        open={picker === "facility"}
        onClose={close}
        onConfirm={(rows) => {
          if (rows[0]) onChange({ facility: { mnemonic: rows[0].mnemonic, name: rows[0].name } });
          close();
        }}
      />
      <LookupModal<RegistrationType & { id: string }, RegistrationType>
        open={picker === "regType"}
        title="Registration Type Lookup"
        onClose={close}
        hidePanel
        buildKey={() => grouperKeys.registrationTypes()}
        transform={(r) => ({ ...r, id: r.code })}
        columns={[
          { key: "code", label: "Code", width: "80px" },
          { key: "name", label: "Name", width: "minmax(0, 1fr)" },
        ]}
        getId={(r) => r.id}
        onConfirm={(rows) => {
          if (rows[0]) onChange({ regType: { code: rows[0].code, name: rows[0].name } });
          close();
        }}
      />
      <EntryLookup
        open={picker === "financial"}
        slug="abs-financial-class"
        title="ABS Financial Class Lookup"
        version={null}
        onClose={close}
        onConfirm={(rows) => {
          if (rows[0]) onChange({ financialClass: { mnemonic: rows[0].mnemonic, name: rows[0].name } });
          close();
        }}
      />
      <EntryLookup
        open={picker === "patientClass"}
        slug="patient-class"
        title="Patient Class Lookup"
        version={null}
        onClose={close}
        onConfirm={(rows) => {
          if (rows[0]) onChange({ patientClass: { mnemonic: rows[0].mnemonic, name: rows[0].name } });
          close();
        }}
      />
      <DateModal
        open={picker === "admit" || picker === "discharge"}
        value={parseShortDate(picker === "discharge" ? form.dischargeDate : form.admitDate)}
        onClose={close}
        onConfirm={(iso) => {
          onChange(picker === "discharge" ? { dischargeDate: formatDateOnly(iso) } : { admitDate: formatDateOnly(iso) });
          close();
        }}
      />
      <VersionLookup
        open={picker === "override"}
        onClose={close}
        onConfirm={(_mnemonic, v) => {
          onChange({ overrideVersion: { mnemonic: v.mnemonic, code_set: v.code_set } });
          close();
        }}
      />
    </div>
  );
}
