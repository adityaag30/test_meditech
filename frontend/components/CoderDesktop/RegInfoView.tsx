"use client";

import { useState, type ReactNode } from "react";
import { RecordGrid } from "@/components/Dictionary/RecordGrid";
import { FieldGrid, FieldText } from "@/components/common/FieldGrid";
import { Tabs, type TabItem } from "@/components/common/Tabs";
import { formatBirthdate, type AccountDetail } from "@/lib/coderDesktop";
import { formatDateTime } from "@/lib/formatDate";
import styles from "./CoderDesktop.module.css";

const TABS: TabItem[] = [
  { id: "patient", label: "Patient" },
  { id: "address", label: "Address" },
  { id: "demographics", label: "Demo/Emplr" },
  { id: "contacts", label: "Contacts" },
  { id: "prof-contacts", label: "Prof Contacts" },
  { id: "insurances", label: "Insurances" },
  { id: "guarantor", label: "Guarantor" },
  { id: "provider", label: "Provider" },
  { id: "visit", label: "Visit" },
];

/** Tabs whose registration data this desktop does not hold: an empty-state line. */
const EMPTY_TABS: Record<string, string> = {
  demographics: "No demographic or employer details on file.",
  "prof-contacts": "No professional contacts on file.",
  guarantor: "No guarantor on file.",
  provider: "No providers on file.",
};

type Field = [string, string];

function fields(rows: Field[]) {
  return (
    <FieldGrid
      labelWidth="max-content"
      rows={rows.map(([label, value]) => ({ id: label, label, value: <FieldText>{value}</FieldText> }))}
    />
  );
}

function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={[styles.section, className].filter(Boolean).join(" ")} aria-label={title}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {children}
    </section>
  );
}

const phoneGrid = (rows: string[][]) => (
  <RecordGrid
    grid={{ attribute: "phones", columns: [{ label: "Phone", width: 250 }, { label: "Type", width: 400 }], rows: 3 }}
    value={rows}
  />
);

/** Reg Info: the patient's registration data by tab (read-only; edited in Registration). */
export function RegInfoView({ account: a }: { account: AccountDetail }) {
  const [tab, setTab] = useState("patient");
  return (
    <div className={styles.view}>
      <Tabs tabs={TABS} selected={tab} onSelect={setTab} label="Registration information" columns={5}>
      {tab === "patient" ? (
        <div className={styles.regGrid}>
          <div className={styles.formBlock}>
            {fields([
              ["Last Name", a.last_name],
              ["First Name", a.first_name],
              ["Middle", a.middle_name],
              ["Prefix", a.prefix],
              ["Suffix", a.suffix],
              ["Pronouns", a.pronouns],
              ["Birthdate", formatBirthdate(a.birthdate)],
              ["Age", String(a.age)],
              ["Birth Sex", a.birth_sex],
            ])}
            {fields([["Legal Sex", a.legal_sex]])}
            {fields([
              ["Soc Sec Num", ""],
              ["Mother's Name", a.mothers_name],
            ])}
            {fields([["Client", a.client]])}
            {fields([
              ["VIP", a.vip],
              ["VIP Comment", a.vip_comment],
            ])}
          </div>
          <RecordGrid
            grid={{
              attribute: "other-names",
              columns: [
                { label: "Last", width: 240 },
                { label: "First", width: 230 },
                { label: "Middle", width: 230 },
                { label: "Prefix", width: 50 },
                { label: "Suffix", width: 50 },
              ],
              rows: 1,
              gap: 0,
            }}
            value={[]}
          />
        </div>
      ) : null}
      {tab === "address" ? (
        <div className={styles.stack}>
          <Section title="Current Address/Phone" className={styles.regPanelNarrow}>
            {fields([
              ["Address", a.address],
              ["City", a.city],
              ["State", a.state],
              ["Zip", a.zip],
              ["County", a.county],
              ["Country", a.country],
              ["Addr Start Date", ""],
              ["Addr End Date", ""],
              ["Addr Type", a.address ? "Home" : ""],
              ["Addr Comment", ""],
              ["Email", a.email],
              ["Use Email", ""],
            ])}
            {phoneGrid(a.phone ? [[a.phone, a.phone_type]] : [])}
          </Section>
          <Section title="Confidential Communication" className={styles.regPanelWide}>
            {fields([
              ["Conf Comm Addr", ""],
              ["Address", ""],
              ["City", ""],
              ["State", ""],
              ["Zip", ""],
              ["County", ""],
              ["Country", ""],
              ["Email", ""],
              ["Comments", ""],
            ])}
            {phoneGrid([])}
          </Section>
        </div>
      ) : null}
      {tab === "contacts" ? (
        <div className={styles.stack}>
          <RecordGrid
            grid={{
              attribute: "contacts",
              columns: [
                { label: "Contact Type", width: 330 },
                { label: "Name", width: 330 },
                { label: "City, State, Zip", width: 310 },
                { label: "Phone", width: 230 },
                { label: "Rel to Pat", width: 230 },
              ],
              rows: 4,
              gap: 0,
            }}
            value={[]}
          />
          <div className={styles.regContactForm}>
            {fields(
              ["Contact Type", "Last Name", "First Name", "Middle", "Suffix", "Address", "City", "State", "Zip",
                "County", "Country", "Email", "Language", "Rel to Pat"].map((l): Field => [l, ""]),
            )}
          </div>
          <div className={styles.regContactPhones}>{phoneGrid([])}</div>
          <div className={styles.regContactPhones}>
            {fields(
              ["Discuss patient's healthcare", "Appointment (e.g. dates)", "Clinical (e.g. test results)",
                "Financial (e.g. balance due)"].map((l): Field => [l, ""]),
            )}
          </div>
        </div>
      ) : null}
      {tab === "insurances" ? (
        <div className={`${styles.stack} ${styles.regPanelNarrow}`}>
          {fields([
            ["Primary Ins", a.primary_insurance],
            ["Financial Class", a.financial_class],
          ])}
        </div>
      ) : null}
      {tab === "visit" ? (
        <div className={`${styles.stack} ${styles.regPanelNarrow}`}>
          {fields([
            ["Facility", a.facility_name],
            ["Reg Type", a.reg_type],
            ["Patient Class", a.patient_class_name],
            ["Location", a.location_name],
            ["Admit Date/Time", formatDateTime(a.admit_at)],
            ["Discharge Date/Time", a.discharge_at ? formatDateTime(a.discharge_at) : ""],
            ["Length of Stay", a.length_of_stay === null ? "" : String(a.length_of_stay)],
            ["Dis Disposition", a.discharge_disposition],
          ])}
        </div>
      ) : null}
      {tab in EMPTY_TABS ? <p className={styles.status}>{EMPTY_TABS[tab]}</p> : null}
      </Tabs>
    </div>
  );
}
