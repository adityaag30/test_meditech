"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LookupField } from "@/components/common/LookupField";
import { CodeLookup } from "@/components/Parameters/CodeLookup";
import type { CodeName } from "@/components/Parameters/types";
import styles from "./RegistrationManagement.module.css";

/** Register: pick the registration type questionnaire first; the patient and account prompts follow. */
export function RegisterView() {
  const ids = { type: useId(), questionnaire: useId(), patient: useId(), account: useId() };
  const typeRef = useRef<HTMLInputElement>(null);
  const [typeText, setTypeText] = useState("");
  const [regType, setRegType] = useState<CodeName | null>(null);
  const [lookup, setLookup] = useState<{ search: string } | null>(null);
  const [patient, setPatient] = useState("");
  const [account, setAccount] = useState("");

  useEffect(() => {
    typeRef.current?.focus();
  }, []);

  return (
    <div className={styles.promptBox}>
      <div className={styles.promptGroup}>
        <div className={styles.promptRow}>
          <label htmlFor={ids.type} className={styles.promptLabel}>
            Registration Type
          </label>
          <LookupField
            ref={typeRef}
            id={ids.type}
            className={styles.promptField}
            lookupLabel="Look up registration type"
            value={regType ? regType.mnemonic : typeText}
            onChange={(e) => {
              setRegType(null);
              setTypeText(e.target.value);
            }}
            onLookup={() => setLookup({ search: "" })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                setLookup({ search: typeText.trim() });
              }
            }}
          />
        </div>
        <div className={styles.promptRow}>
          <label htmlFor={ids.questionnaire} className={styles.promptLabel}>
            Questionnaire
          </label>
          <input id={ids.questionnaire} className={styles.greyInput} value={regType?.name ?? ""} readOnly disabled />
        </div>
      </div>
      <div className={styles.promptGroup}>
        <div className={styles.promptRow}>
          <label htmlFor={ids.patient} className={styles.promptLabel}>
            Patient Identifier
          </label>
          <input
            id={ids.patient}
            className={styles.greyInput}
            value={patient}
            disabled={!regType}
            autoComplete="off"
            onChange={(e) => setPatient(e.target.value)}
          />
        </div>
        <div className={styles.promptRow}>
          <label htmlFor={ids.account} className={styles.promptLabel}>
            Account Identifier
          </label>
          <input
            id={ids.account}
            className={styles.greyInput}
            value={account}
            disabled={!regType}
            autoComplete="off"
            onChange={(e) => setAccount(e.target.value)}
          />
        </div>
      </div>
      <CodeLookup
        open={Boolean(lookup)}
        onClose={() => setLookup(null)}
        slug="registration-type"
        title="Registration Type Lookup"
        statusFilter
        initialSearch={lookup?.search}
        columns={[
          { key: "name", label: "Name", width: "minmax(0, 2fr)" },
          { key: "active", label: "Active", width: "70px" },
          { key: "mnemonic", label: "Mnemonic", width: "minmax(0, 1fr)" },
        ]}
        onConfirm={(rows) => {
          if (rows[0]) setRegType(rows[0]);
        }}
      />
    </div>
  );
}
