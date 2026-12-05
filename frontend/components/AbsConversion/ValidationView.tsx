"use client";

import { useId } from "react";
import { FieldInput } from "@/components/common/FieldGrid";
import { PickField, RadioBox } from "@/components/common/RoutineFields";
import { formatDateOnly } from "@/lib/formatDate";
import type { ConversionRunDetail } from "./types";
import styles from "./AbsConversion.module.css";

export type ValidationDate = "fromReg" | "thruReg" | "fromDischarge" | "thruDischarge";

export interface ValidationCriteria {
  volume: number | null;
  dates: Record<ValidationDate, string | null>;
  random: "yes" | "no" | null;
  numberOfAccounts: string;
}

export const EMPTY_VALIDATION: ValidationCriteria = {
  volume: null,
  dates: { fromReg: null, thruReg: null, fromDischarge: null, thruDischarge: null },
  random: null,
  numberOfAccounts: "",
};

const DATE_LABELS: Record<ValidationDate, string> = {
  fromReg: "From Reg Date",
  thruReg: "Thru Reg Date",
  fromDischarge: "From Discharge Date",
  thruDischarge: "Thru Discharge Date",
};

export interface ValidationViewProps {
  criteria: ValidationCriteria;
  onChange: (c: ValidationCriteria) => void;
  onPickVolume: () => void;
  onPickDate: (which: ValidationDate) => void;
  activeDate: ValidationDate | null;
  compiled: ConversionRunDetail | null;
}

/** Validation: select a volume's converted accounts by registration / discharge dates. */
export function ValidationView({ criteria, onChange, onPickVolume, onPickDate, activeDate, compiled }: ValidationViewProps) {
  const id = useId();
  if (compiled) {
    return (
      <section className={styles.listPanel} aria-label="Accounts">
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Volume</th>
              <th scope="col">Description</th>
              <th scope="col">Accounts Read</th>
              <th scope="col">ABS Objects</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={styles.num}>{compiled.volume}</td>
              <td>{compiled.description}</td>
              <td className={styles.num}>{compiled.accounts_read?.toLocaleString("en-US") ?? ""}</td>
              <td className={styles.num}>{compiled.abs_objects?.toLocaleString("en-US") ?? ""}</td>
            </tr>
          </tbody>
        </table>
      </section>
    );
  }
  const date = (which: ValidationDate) => (
    <PickField
      key={which}
      label={DATE_LABELS[which]}
      name={DATE_LABELS[which]}
      value={criteria.dates[which] ? formatDateOnly(criteria.dates[which] ?? "") : ""}
      active={activeDate === which}
      onFocus={() => undefined}
      onPick={() => onPickDate(which)}
    />
  );
  const listBox = (title: string) => (
    <section className={`${styles.panel} ${styles.listBox}`} aria-label={title}>
      <p className={styles.listTitle}>{title}</p>
      <ul className={styles.emptyList} aria-label={`${title} (none selected)`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <li key={i} />
        ))}
      </ul>
    </section>
  );
  return (
    <div className={styles.validation}>
      <RadioBox
        legend="Select From"
        name={`${id}-from`}
        value="accounts"
        onChange={() => undefined}
        options={[{ value: "accounts", label: "Accounts" }]}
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
      <div className={styles.validationGrid}>
        <div className={`${styles.panel} ${styles.dateFields}`}>{(["fromReg", "thruReg"] as const).map(date)}</div>
        <div className={`${styles.panel} ${styles.dateFields}`}>
          {(["fromDischarge", "thruDischarge"] as const).map(date)}
        </div>
        {listBox("Attending Provider")}
        {listBox("Patient Class")}
        {listBox("Registration Service")}
        <div className={`${styles.panel} ${styles.limit}`}>
          <span className={styles.formLabel}>Random Selection</span>
          <RadioBox
            ariaLabel="Random Selection"
            inline
            name={`${id}-random`}
            value={criteria.random}
            onChange={(v) => onChange({ ...criteria, random: v, numberOfAccounts: v === "yes" ? criteria.numberOfAccounts : "" })}
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
            className={styles.inlineRadios}
          />
          <label className={styles.formLabel} htmlFor={`${id}-count`}>
            Number of Accounts
          </label>
          <FieldInput
            id={`${id}-count`}
            inputMode="numeric"
            maxLength={6}
            readOnly={criteria.random !== "yes"}
            value={criteria.numberOfAccounts}
            onChange={(e) => onChange({ ...criteria, numberOfAccounts: e.target.value.replace(/\D/g, "") })}
          />
        </div>
      </div>
    </div>
  );
}
