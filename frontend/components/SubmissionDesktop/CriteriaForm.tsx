"use client";

import { useId, useState } from "react";
import useSWR from "swr";
import { Menu } from "@/components/common/Menu";
import { DateModal } from "@/components/common/DateModal";
import { PersonLookup } from "@/components/common/PersonLookup";
import { EntryLookup } from "@/components/Dictionary/EntryLookup";
import { fetcher } from "@/lib/fetcher";
import { dictionaryKeys, type Facility, type Page } from "@/lib/dictionaries/api";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import { PROVIDER_LOOKUP } from "@/components/CoderDesktop/abstract/AbstractLookups";
import type { LookupDef } from "@/lib/dictionaries/types";
import { ListBox, ProviderName, StaffName, useDictionaryNames } from "./ListBox";
import {
  ABSTRACT_STATUSES,
  REGISTRATION_STATUSES,
  WORKLIST_STATUSES,
  type PatientListCriteriaSave,
  type RegistrationStatus,
  type WorklistStatus,
} from "./types";
import styles from "./SubmissionDesktop.module.css";

type DictList = "patient_classes" | "registration_types" | "registration_services" | "abs_financial_classes" | "locations";
type DateKey = "from_reg_date" | "thru_reg_date" | "from_discharge_date" | "thru_discharge_date";

const DICT_LOOKUPS: Record<DictList, { slug: string; title: string }> = {
  patient_classes: { slug: "patient-class", title: "Patient Class Lookup" },
  registration_types: { slug: "registration-type", title: "Registration Type Lookup" },
  registration_services: { slug: "registration-service", title: "Registration Service Lookup" },
  abs_financial_classes: { slug: "abs-financial-class", title: "ABS Financial Class Lookup" },
  locations: { slug: "location", title: "Location Lookup" },
};

/** MIS Provider Lookup of the criteria form: multi-select, Active column, status keys. */
const PROVIDER_CRITERIA_LOOKUP: Partial<LookupDef> = {
  ...PROVIDER_LOOKUP,
  multiColumns: [
    "name",
    "active",
    "mnemonic",
    { attr: "type", label: "Type", width: "minmax(0, 220px)" },
    { attr: "service", label: "Service", width: "minmax(0, 150px)" },
    { attr: "on_staff", label: "On Staff", width: "70px" },
  ],
  columnWidths: { name: "minmax(0, 210px)", active: "54px", mnemonic: "80px" },
  sortOptions: ["identifier", "mnemonic", "name", "phone", "category"],
  sortLabels: { category: "License" },
  unavailableSorts: ["phone", "category"],
  statusFilter: true,
  defaultStatus: "active",
  width: 1070,
};

export interface CriteriaFormProps {
  form: PatientListCriteriaSave;
  onChange: (form: PatientListCriteriaSave) => void;
}

/** Patient List Criteria form: facilities, date ranges, criteria lists, statuses, charges, locations. */
export function CriteriaForm({ form, onChange }: CriteriaFormProps) {
  const id = useId();
  const set = (patch: Partial<PatientListCriteriaSave>) => onChange({ ...form, ...patch });
  const [dictLookup, setDictLookup] = useState<DictList | null>(null);
  const [personLookup, setPersonLookup] = useState<"assigned_users" | null>(null);
  const [providerLookup, setProviderLookup] = useState(false);
  const [dateKey, setDateKey] = useState<DateKey | null>(null);
  const [dateText, setDateText] = useState<Partial<Record<DateKey, string>>>({});
  const { data: facPage } = useSWR<Page<Facility> | undefined>(dictionaryKeys.facilities({ sort: "name" }), fetcher<Page<Facility>>);
  const facilities = (facPage?.items ?? []).filter((f) => f.active);
  const names: Record<DictList, Map<string, string>> = {
    patient_classes: useDictionaryNames("patient-class"),
    registration_types: useDictionaryNames("registration-type"),
    registration_services: useDictionaryNames("registration-service"),
    abs_financial_classes: new Map(),
    locations: useDictionaryNames("location"),
  };

  const remove = <K extends keyof PatientListCriteriaSave>(key: K, value: string) => {
    const list = form[key];
    if (Array.isArray(list)) set({ [key]: (list as string[]).filter((v) => v !== value) } as Partial<PatientListCriteriaSave>);
  };
  const lookupButton = (label: string, open: () => void) => (
    <button type="button" className={styles.addRow} onClick={open}>
      <span className={styles.srOnly}>Add {label}</span>
    </button>
  );
  const dictBox = (key: DictList, title: string) => (
    <ListBox
      title={title}
      values={form[key].map((v) => ({ value: v, label: names[key].get(v) ?? v }))}
      onRemove={(v) => remove(key, v)}
      addControl={lookupButton(title, () => setDictLookup(key))}
    />
  );
  const providerBox = (
    <ListBox
      title="Attending Provider"
      values={form.attending_providers.map((v) => ({ value: v, label: <ProviderName mnemonic={v} /> }))}
      onRemove={(v) => remove("attending_providers", v)}
      addControl={lookupButton("Attending Provider", () => setProviderLookup(true))}
    />
  );
  const personBox = (key: "assigned_users", title: string) => (
    <ListBox
      title={title}
      values={form[key].map((v) => ({ value: v, label: <StaffName mnemonic={v} /> }))}
      onRemove={(v) => remove(key, v)}
      addControl={lookupButton(title, () => setPersonLookup(key))}
    />
  );
  const menuBox = <T extends string>(key: "registration_statuses" | "worklist_statuses", title: string, options: Array<{ value: T; label: string }>) => (
    <ListBox
      title={title}
      values={(form[key] as string[]).map((v) => ({ value: v, label: options.find((o) => o.value === v)?.label ?? v }))}
      onRemove={(v) => remove(key, v)}
      addControl={
        <Menu
          trigger={<span className={styles.srOnly}>Add {title}</span>}
          triggerLabel={`Add ${title}`}
          label={title}
          triggerClassName={styles.addRow}
          items={options
            .filter((o) => !(form[key] as string[]).includes(o.value))
            .map((o) => ({ id: o.value, label: o.label, onSelect: () => set({ [key]: [...form[key], o.value] } as Partial<PatientListCriteriaSave>) }))}
        />
      }
    />
  );

  const dateField = (key: DateKey, label: string, required: boolean) => (
    <div className={styles.dateRow}>
      <label htmlFor={`${id}-${key}`} className={required ? styles.req : undefined}>
        {label}
      </label>
      <span className={styles.pickWrap}>
        <input
          id={`${id}-${key}`}
          className={styles.input}
          value={dateText[key] ?? (form[key] ? formatDateOnly(form[key] as string) : "")}
          onChange={(e) => setDateText({ ...dateText, [key]: e.target.value })}
          onBlur={(e) => {
            const text = e.target.value.trim();
            const parsed = text ? parseShortDate(text) : null;
            set({ [key]: parsed } as Partial<PatientListCriteriaSave>);
            setDateText({ ...dateText, [key]: parsed ? formatDateOnly(parsed) : "" });
          }}
        />
        <button type="button" className={styles.pick} aria-label={`Pick ${label}`} onClick={() => setDateKey(key)}>
          ▼
        </button>
      </span>
    </div>
  );

  const allChecked = facilities.length > 0 && facilities.every((f) => form.facilities.includes(f.mnemonic));
  return (
    <div className={styles.criteria}>
      <div className={styles.facilityList}>
        <table className={styles.table} aria-label="Facilities">
          <colgroup>
            <col style={{ width: 24 }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <input
                  type="checkbox"
                  className={styles.check}
                  aria-label="Select every facility"
                  checked={allChecked}
                  onChange={(e) => set({ facilities: e.target.checked ? facilities.map((f) => f.mnemonic) : [] })}
                />
              </th>
              <th scope="col">Facility</th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((f) => (
              <tr key={f.mnemonic}>
                <td>
                  <input
                    id={`${id}-f-${f.mnemonic}`}
                    type="checkbox"
                    className={styles.check}
                    checked={form.facilities.includes(f.mnemonic)}
                    onChange={(e) =>
                      set({ facilities: e.target.checked ? [...form.facilities, f.mnemonic] : form.facilities.filter((m) => m !== f.mnemonic) })
                    }
                  />
                </td>
                <td>
                  <label htmlFor={`${id}-f-${f.mnemonic}`}>{f.name}</label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.pairs}>
        <div className={styles.box}>
          {dateField("from_reg_date", "From Reg Date", true)}
          {dateField("thru_reg_date", "Thru Reg Date", true)}
        </div>
        <div className={styles.box}>
          {dateField("from_discharge_date", "From Discharge Date", false)}
          {dateField("thru_discharge_date", "Thru Discharge Date", false)}
        </div>
        {providerBox}
        {dictBox("patient_classes", "Patient Class")}
        {dictBox("registration_types", "Registration Type")}
        {menuBox<RegistrationStatus>("registration_statuses", "Registration Status", REGISTRATION_STATUSES)}
        {dictBox("registration_services", "Registration Service")}
        {dictBox("abs_financial_classes", "ABS Financial Class")}
        <div className={styles.box}>
          <fieldset className={styles.checks}>
            <legend>Abstract Status</legend>
            {ABSTRACT_STATUSES.map((s) => (
              <label key={s} className={styles.checkLine}>
                <input
                  type="checkbox"
                  className={styles.check}
                  checked={form.abstract_statuses.includes(s)}
                  onChange={(e) =>
                    set({ abstract_statuses: e.target.checked ? [...form.abstract_statuses, s] : form.abstract_statuses.filter((x) => x !== s) })
                  }
                />
                {s}
              </label>
            ))}
          </fieldset>
          {(["from_total_charges", "thru_total_charges"] as const).map((key) => (
            <div key={key} className={styles.dateRow}>
              <label htmlFor={`${id}-${key}`}>{key === "from_total_charges" ? "From Total Charges" : "Thru Total Charges"}</label>
              <input
                id={`${id}-${key}`}
                className={styles.input}
                inputMode="decimal"
                value={form[key] ?? ""}
                onChange={(e) => set({ [key]: e.target.value.replace(/[^\d.]/g, "") || null })}
              />
            </div>
          ))}
        </div>
        <div className={styles.box}>
          <fieldset className={styles.checks}>
            <legend className={styles.srOnly}>Locations</legend>
            {(["all", "selected"] as const).map((m) => (
              <label key={m} className={styles.checkLine}>
                <input
                  type="radio"
                  name={`${id}-loc`}
                  checked={form.location_mode === m}
                  onChange={() => {
                    set({ location_mode: m });
                    // Choosing Selected Locations opens the Location Lookup straight away.
                    if (m === "selected") setDictLookup("locations");
                  }}
                />
                {m === "all" ? "All Locations" : "Selected Locations"}
              </label>
            ))}
          </fieldset>
          {dictBox("locations", form.location_mode === "all" ? "Exclude Location" : "Location")}
        </div>
        {personBox("assigned_users", "Assigned User")}
        {menuBox<WorklistStatus>("worklist_statuses", "Worklist Status", WORKLIST_STATUSES.map((s) => ({ value: s, label: s })))}
      </div>
      {dictLookup ? (
        <EntryLookup
          open
          multiple
          slug={DICT_LOOKUPS[dictLookup].slug}
          title={DICT_LOOKUPS[dictLookup].title}
          version={null}
          onClose={() => setDictLookup(null)}
          onConfirm={(rows) => {
            const key = dictLookup;
            const picked = rows.map((r) => (key === "abs_financial_classes" ? r.name : r.mnemonic));
            set({ [key]: Array.from(new Set([...form[key], ...picked])) } as Partial<PatientListCriteriaSave>);
            setDictLookup(null);
          }}
        />
      ) : null}
      {providerLookup ? (
        <EntryLookup
          open
          multiple
          slug="mis-provider"
          title="MIS Provider Lookup"
          version={null}
          override={PROVIDER_CRITERIA_LOOKUP}
          onClose={() => setProviderLookup(false)}
          onConfirm={(rows) => {
            set({ attending_providers: Array.from(new Set([...form.attending_providers, ...rows.map((r) => r.mnemonic)])) });
            setProviderLookup(false);
          }}
        />
      ) : null}
      <PersonLookup
        open={personLookup !== null}
        multiple
        detailed
        onClose={() => setPersonLookup(null)}
        onConfirm={(p) => {
          if (personLookup) set({ [personLookup]: Array.from(new Set([...form[personLookup], p.mnemonic])) } as Partial<PatientListCriteriaSave>);
          setPersonLookup(null);
        }}
        onConfirmMany={(people) => {
          if (personLookup) set({ [personLookup]: Array.from(new Set([...form[personLookup], ...people.map((p) => p.mnemonic)])) } as Partial<PatientListCriteriaSave>);
          setPersonLookup(null);
        }}
      />
      <DateModal
        open={dateKey !== null}
        value={dateKey ? form[dateKey] : null}
        onClose={() => setDateKey(null)}
        onConfirm={(v) => {
          if (dateKey) {
            set({ [dateKey]: v } as Partial<PatientListCriteriaSave>);
            setDateText({ ...dateText, [dateKey]: formatDateOnly(v) });
          }
          setDateKey(null);
        }}
      />
    </div>
  );
}
