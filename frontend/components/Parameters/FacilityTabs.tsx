"use client";

import { useState, type CSSProperties } from "react";
import type { LookupColumn } from "@/components/common/LookupModal";
import { CodeLookup, type CodeRow } from "./CodeLookup";
import { Fields, Panel, TextInput, yesNoField } from "./ParamFields";
import { ParamGrid } from "./ParamGrid";
import { CodeListGrid, FacilityList, type CodeListLookup } from "./ParamLists";
import { patchFacility, type ParamTabProps } from "./tabProps";
import type { FacilitySettings } from "./types";
import styles from "./Parameters.module.css";

const NAME_MNEMONIC: LookupColumn<CodeRow>[] = [
  { key: "name", label: "Name", width: "minmax(0, 2fr)" },
  { key: "mnemonic", label: "Mnemonic", width: "minmax(0, 1fr)" },
];

const REGISTRATION_TYPE: CodeListLookup = {
  slug: "registration-type",
  title: "Registration Type Lookup",
  statusFilter: true,
  columns: [
    { key: "name", label: "Name", width: "minmax(0, 2fr)" },
    { key: "active", label: "Active", width: "70px" },
    { key: "mnemonic", label: "Mnemonic", width: "minmax(0, 1fr)" },
  ],
};

const LOCATION: CodeListLookup = {
  slug: "location",
  title: "Location Lookup",
  sortOptions: ["identifier", "mnemonic", "name", "any_word"],
  columns: [
    { key: "name", label: "Name", width: "minmax(0, 2fr)" },
    { key: "mnemonic", label: "Mnemonic", width: "minmax(0, 1fr)" },
    { key: "category", label: "Type", width: "minmax(0, 1fr)" },
  ],
};

const MESSAGE_TASK_TYPE: CodeListLookup = {
  slug: "message-task-type",
  title: "Message/Task Type Dictionary",
  attrs: ["created_by"],
  categories: {
    options: [
      { value: "Message", label: "Message" },
      { value: "Task", label: "Task" },
      { value: "", label: "Both" },
    ],
    default: "Task",
  },
  columns: [
    { key: "name", label: "Name", width: "minmax(0, 2fr)" },
    { key: "mnemonic", label: "Mnemonic", width: "minmax(0, 1fr)" },
    { key: "category", label: "Type", width: "80px" },
    { key: "created_by", label: "Created By", width: "minmax(0, 1fr)" },
    { key: "source", label: "Source", width: "90px" },
  ],
};

/** Code list of the selected facility, bound to one FacilitySettings key. */
function FacilityCodes({
  props,
  field,
  title,
  lookup,
  visibleRows,
  width,
}: {
  props: ParamTabProps;
  field: keyof Pick<
    FacilitySettings,
    | "include_reg_types"
    | "exclude_locations"
    | "newborn_reg_types"
    | "restrict_patient_classes"
    | "collection_note_categories"
    | "task_types"
    | "provider_query_forms"
  >;
  title: string;
  lookup: CodeListLookup;
  visibleRows?: number;
  width?: number;
}) {
  const settings = props.value.facility_settings[props.facility];
  return (
    <CodeListGrid
      key={`${props.facility}-${field}`}
      title={title}
      codes={settings?.[field] ?? []}
      names={props.names[lookup.slug] ?? {}}
      editing={props.editing && Boolean(settings)}
      onChange={(codes, picked) => {
        props.addNames(lookup.slug, picked);
        patchFacility(props, { [field]: codes });
      }}
      onError={props.onError}
      lookup={lookup}
      visibleRows={visibleRows}
      width={width}
    />
  );
}

function Facilities(props: ParamTabProps & { width?: number }) {
  return (
    <FacilityList
      facilities={props.facilities}
      selected={props.facility}
      onSelect={props.onFacility}
      editing={props.editing}
      width={props.width}
    />
  );
}

/** General: per-facility abstracting options, last discharge date and newborn rules, Echart documents. */
export function GeneralTab(props: ParamTabProps) {
  const { editing } = props;
  const s = props.value.facility_settings[props.facility];
  const set = (patch: Partial<FacilitySettings>) => patchFacility(props, patch);
  return (
    <div className={styles.column} style={{ "--form-left": "10vw" } as CSSProperties}>
      <Facilities {...props} width={560} />
      {s ? (
        <>
          <Fields
            editing={editing}
            width={560}
            fields={[
              yesNoField("birthweight", "Capture Birthweight from Clinicals", s.capture_birthweight, (v) =>
                set({ capture_birthweight: v }),
              ),
              yesNoField("abs-sex", "Use ABS Sex on Selection Reports", s.use_abs_sex, (v) => set({ use_abs_sex: v }), true),
              yesNoField(
                "age-at-reg",
                "Use Age at Registration on Selection Reports",
                s.use_age_at_registration,
                (v) => set({ use_age_at_registration: v }),
                true,
              ),
              { id: "inpatient-q", label: "Inpatient Questionnaire", text: s.inpatient_questionnaire },
              { id: "outpatient-q", label: "Outpatient Questionnaire", text: s.outpatient_questionnaire },
            ]}
          />
          <Panel caption="Last Discharge Date" width={560}>
            <FacilityCodes props={props} field="include_reg_types" title="Include Registration Types" lookup={REGISTRATION_TYPE} />
            <FacilityCodes props={props} field="exclude_locations" title="Exclude Locations" lookup={LOCATION} />
          </Panel>
          <Panel caption="Newborn Data" width={560}>
            <Fields
              editing={editing}
              fields={[
                {
                  id: "newborn-days",
                  label: "Collect Newborn Data Until Age Greater Than Days",
                  text: s.newborn_days,
                  control: (id) => (
                    <TextInput
                      id={id}
                      value={s.newborn_days}
                      maxLength={4}
                      inputMode="numeric"
                      onChange={(v) => set({ newborn_days: v.replace(/\D/g, "") })}
                    />
                  ),
                },
              ]}
            />
            <FacilityCodes props={props} field="newborn_reg_types" title="Registration Type" lookup={REGISTRATION_TYPE} />
          </Panel>
          <ParamGrid
            title="Echart Documents"
            columns={[
              { label: "Form", width: "22%" },
              { label: "Medical Record Document", width: "40%" },
              { label: "Generate On", width: "20%" },
              { label: "Store Each Instance", center: true },
            ]}
            rows={s.echart_documents.map((d) => [d.form, d.document, d.generate_on, d.store_each_instance ? "Y" : "N"])}
            visibleRows={4}
            width={1300}
          />
          <FacilityCodes
            props={props}
            field="restrict_patient_classes"
            title="Restrict to Patient Class"
            lookup={{ slug: "patient-class", title: "Patient Class Lookup", columns: NAME_MNEMONIC }}
          />
        </>
      ) : null}
    </div>
  );
}

/** Billing: late-edit financial classes and collection note categories of the selected facility. */
export function BillingTab(props: ParamTabProps) {
  const { editing } = props;
  const s = props.value.facility_settings[props.facility];
  const [row, setRow] = useState<number | null>(null);
  const [lookup, setLookup] = useState(false);
  const classes = s?.late_edit_fin_classes ?? [];
  const finNames = props.names["financial-class"] ?? {};
  const setClasses = (next: FacilitySettings["late_edit_fin_classes"]) => patchFacility(props, { late_edit_fin_classes: next });
  return (
    <div className={[styles.column, styles.centered].join(" ")}>
      <Facilities {...props} />
      {s ? (
        <>
          <ParamGrid
            key={props.facility}
            title="Late Edit Financial Classes"
            columns={[{ label: "Financial Class", width: "75%" }, { label: "Unfinalize", center: true }]}
            rows={classes.map((c, i) => [
              finNames[c.fin_class] ?? c.fin_class,
              editing ? (
                <select
                  className={styles.cellSelect}
                  aria-label={`Unfinalize, ${finNames[c.fin_class] ?? c.fin_class}`}
                  value={c.unfinalize === null ? "" : c.unfinalize ? "Y" : "N"}
                  onChange={(e) => {
                    const v = e.target.value;
                    const unfinalize = v === "" ? null : v === "Y";
                    setClasses(classes.map((x, k) => (k === i ? { ...x, unfinalize } : x)));
                  }}
                >
                  <option value="" />
                  <option value="Y">Yes</option>
                  <option value="N">No</option>
                </select>
              ) : c.unfinalize === null ? (
                ""
              ) : c.unfinalize ? (
                "Y"
              ) : (
                "N"
              ),
            ])}
            visibleRows={5}
            width={540}
            selected={row}
            onSelect={setRow}
            tools={
              editing
                ? {
                    onAdd: () => setLookup(true),
                    onRemove:
                      row !== null && row < classes.length
                        ? () => {
                            setClasses(classes.filter((_, k) => k !== row));
                            setRow(null);
                          }
                        : undefined,
                  }
                : undefined
            }
          />
          <FacilityCodes
            props={props}
            field="collection_note_categories"
            title="Collection Notes Categories"
            lookup={{ slug: "task-category", title: "Task Category Lookup", columns: NAME_MNEMONIC }}
          />
          <CodeLookup
            open={lookup}
            onClose={() => setLookup(false)}
            slug="financial-class"
            title="ABS Financial Class Lookup"
            multiple
            columns={NAME_MNEMONIC}
            onConfirm={(rows) => {
              const dup = rows.find((r) => classes.some((c) => c.fin_class === r.mnemonic));
              if (dup) {
                props.onError([`Duplicate Entry: ${dup.name}`]);
                return;
              }
              props.addNames("financial-class", rows);
              setClasses([...classes, ...rows.map((r) => ({ fin_class: r.mnemonic, unfinalize: null }))]);
            }}
          />
        </>
      ) : null}
    </div>
  );
}

/** Corr Queues: correspondence task types and provider query forms of the selected facility. */
export function CorrQueuesTab(props: ParamTabProps) {
  return (
    <div className={[styles.column, styles.centered].join(" ")}>
      <Facilities {...props} width={512} />
      {props.value.facility_settings[props.facility] ? (
        <>
          <FacilityCodes props={props} field="task_types" title="Task Type" lookup={MESSAGE_TASK_TYPE} width={512} />
          <FacilityCodes
            props={props}
            field="provider_query_forms"
            title="Provider Query Form"
            lookup={MESSAGE_TASK_TYPE}
            width={512}
          />
        </>
      ) : null}
    </div>
  );
}
