"use client";

import { useState } from "react";
import { Tabs, type TabItem } from "@/components/common/Tabs";
import { DiagnosesForm } from "./DiagnosesForm";
import { HcpcsForm } from "./HcpcsForm";
import { ProviderForm } from "./ProviderForm";
import styles from "./Abstract.module.css";

/** Enter/Edit Diagnoses (Summary → Diagnosis Edit). */
export function EditDiagnosesView() {
  return (
    <div className={styles.view}>
      <h2 className={styles.screenTitle}>Enter/Edit Diagnoses</h2>
      <DiagnosesForm />
    </div>
  );
}

/** Enter/Edit HCPCS/CPTs (Summary → HCPCS/CPT Edit). */
export function EditHcpcsView() {
  return (
    <div className={styles.view}>
      <h2 className={styles.screenTitle}>Enter/Edit HCPCS/CPTs</h2>
      <HcpcsForm />
    </div>
  );
}

const TABS: TabItem[] = [
  { id: "diagnoses", label: "Diagnoses" },
  { id: "encoder", label: "Encoder", disabled: true },
  { id: "hcpcs", label: "HCPCS/CPT" },
  { id: "apc", label: "APC Group", disabled: true },
  { id: "visit", label: "Visit Data", disabled: true },
  { id: "provider", label: "Provider" },
  { id: "financial", label: "Financial", disabled: true },
  { id: "statuses", label: "Statuses", disabled: true },
  { id: "claim", label: "Claim Code", disabled: true },
];

/** Edit Abstract: the whole abstract by tab; Save writes every tab at once. */
export function EditAbstractView() {
  const [tab, setTab] = useState("diagnoses");
  return (
    <div className={styles.view}>
      <div className={styles.tabStrip}>
        <Tabs tabs={TABS} selected={tab} onSelect={setTab} label="Abstract" columns={6}>
          {tab === "diagnoses" ? <DiagnosesForm /> : null}
          {tab === "hcpcs" ? <HcpcsForm /> : null}
          {tab === "provider" ? <ProviderForm /> : null}
        </Tabs>
      </div>
    </div>
  );
}
