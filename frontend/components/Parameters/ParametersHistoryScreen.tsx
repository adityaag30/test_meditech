"use client";

import useSWR from "swr";
import { Button, ButtonLink } from "@/components/common/Button";
import { HistoryActivity } from "@/components/Dictionary/HistoryActivity";
import { errorLines } from "@/components/Dictionary/errors";
import { dictionaryKeys, type EntryDetail } from "@/lib/dictionaries/api";
import type { HistoryColumn, HistoryDef, HistorySectionDef } from "@/lib/dictionaries/types";
import { fetcher } from "@/lib/fetcher";
import { modeActions, ParamScreen, type ParamMode } from "./ParamScreen";
import { PARAMETERS_DICTIONARY, PARAMETERS_ENTRY } from "./types";
import styles from "./Parameters.module.css";

const yn = (key: string, label: string): HistoryColumn => ({ key, label, kind: "yesno" });
const tx = (key: string, label: string): HistoryColumn => ({ key, label });

/** Instance section: one cell per instance key, then the changed values. */
function section(instanceColumns: string[], columns: HistoryColumn[] = []): HistorySectionDef {
  return { instanceColumns, columns, who: true };
}

const FAC = "Facility";

/** Record sections of the parameter record (shared by every parameter screen). */
const PARAMETERS_HISTORY: HistoryDef = {
  records: [
    "Main",
    "Encoder",
    "OvEncoder",
    "EncoderFacilities",
    "OvEncoderFacilities",
    "OvEncoderOverGrpr",
    "SelectionFiles",
    "AgeRangesZold",
    "BarLateEditFinClasses",
    "BarCollectionNotesCats",
    "AgeRanges",
    "DischDispCategories",
    "Queries",
    "Facilities",
    "FacIncludeRegTypes",
    "FacExcludeLocations",
    "FacNewbornRegTypes",
    "FacEchartDocuments",
    "FacRestrictPtClasses",
    "CorrTaskTypes",
    "CorrQueryForms",
  ],
  mainRecordOnly: true,
  columns: [
    tx("attending_provider_display_duration", "Attending Provider Display Duration"),
    tx("auto_calculate_main_provider", "Auto Calculate Main Provider"),
    yn("suppress_pre_status", "Suppress PRE Status Accounts from Name Lookup"),
    tx("rank_sort_order", "Default Sort Order for Rank List"),
    tx("standard_los", "Standard LOS"),
    yn("utilize_subm_correction_queue", "Utilize Submission File Correction Queue"),
    tx("age_range_for_reports", "Age Range for Reports"),
  ],
  recordColumns: {
    SelectionFiles: [],
    AgeRangesZold: [],
    Queries: [
      tx("apgar_1_min", "Apgar 1 Min"),
      tx("apgar_5_min", "Apgar 5 Min"),
      tx("ventilator_days", "Ventilator Days"),
      tx("weight", "Weight"),
      tx("gestational_age", "Gestational Age"),
      tx("length_of_labor", "Length of Labor"),
      tx("delivery_date", "Delivery Date"),
      tx("delivery_time", "Delivery Time"),
      tx("delivery_method", "Delivery Method"),
      tx("within_48_hours", "Within 48 Hours"),
      tx("in_or_post_op", "In OR or Post OP"),
      tx("autopsy", "Autopsy"),
      tx("coroner", "Coroner"),
    ],
  },
  recordDepth: {
    FacIncludeRegTypes: 1,
    FacExcludeLocations: 1,
    FacNewbornRegTypes: 1,
    FacEchartDocuments: 1,
    FacRestrictPtClasses: 1,
    BarLateEditFinClasses: 1,
    BarCollectionNotesCats: 1,
    CorrTaskTypes: 1,
    CorrQueryForms: 1,
    EncoderFacilities: 1,
    OvEncoder: 1,
    OvEncoderFacilities: 2,
    OvEncoderOverGrpr: 3,
    SelectionFiles: 1,
    AgeRangesZold: 1,
  },
  sections: {
    AgeRanges: section(["Lower Age Limit"], [tx("name", "Name")]),
    DischDispCategories: section(["Discharge Disposition"], [tx("category", "Category")]),
    Facilities: section(
      [FAC],
      [
        yn("capture_birthweight", "Capture Birthweight from Clinicals"),
        yn("use_abs_sex", "Use ABS Sex on Selection Reports"),
        yn("use_age_at_registration", "Use Age at Registration on Selection Reports"),
        tx("inpatient_questionnaire", "Inpatient Questionnaire"),
        tx("outpatient_questionnaire", "Outpatient Questionnaire"),
        tx("newborn_days", "Collect Newborn Data Until Age Greater Than Days"),
      ],
    ),
    FacIncludeRegTypes: section([FAC, "Registration Type"]),
    FacExcludeLocations: section([FAC, "Location"]),
    FacNewbornRegTypes: section([FAC, "Registration Type"]),
    FacEchartDocuments: section(
      [FAC, "Form"],
      [tx("document", "Medical Record Document"), tx("generate_on", "Generate On"), yn("store_each_instance", "Store Each Instance")],
    ),
    FacRestrictPtClasses: section([FAC, "Patient Class"]),
    BarLateEditFinClasses: section([FAC, "Financial Class"], [yn("unfinalize", "Unfinalize")]),
    BarCollectionNotesCats: section([FAC, "Restrict to Categories for New Notes"]),
    CorrTaskTypes: section([FAC, "Task Type"]),
    CorrQueryForms: section([FAC, "Provider Query Form"]),
    EncoderFacilities: section([FAC], [tx("interactive_encoder", "Interactive Encoder")]),
    OvEncoder: section(
      [FAC, "Patient Class", "Grouping Type"],
      [tx("grouping_source", "Grouping Source"), tx("effective_date", "Effective Date"), yn("add_to_eff_dates", "Add to Eff Dates")],
    ),
    OvEncoderFacilities: section(
      [FAC, "Patient Class", "Effective Date"],
      [{ key: "groupers", label: "Num / Grouper / Payer", kind: "rows" }, tx("field_map_type", "Default Field Map Type")],
    ),
    OvEncoderOverGrpr: section(
      [FAC, "Effective Date"],
      [
        { key: "fin_classes", label: "Abs Financial Class", kind: "list" },
        { key: "groupers", label: "Num / Grouper / Payer", kind: "rows" },
      ],
    ),
  },
};

/** Dictionary History of the parameter record, opened from any parameter screen's History. */
export function ParametersHistoryScreen({
  name = "ABS Parameters",
  backHref = "/test/abs-parameters",
  mode = "view",
}: {
  name?: string;
  backHref?: string;
  mode?: ParamMode;
}) {
  const key = dictionaryKeys.entry(PARAMETERS_DICTIONARY, PARAMETERS_ENTRY, null);
  const { data: entry, error } = useSWR<EntryDetail | undefined>(key, fetcher);
  return (
    <ParamScreen
      name={name}
      lastEditedAt={entry?.last_edited_at ?? undefined}
      actions={modeActions(mode, () => undefined, { only: true })}
      footer={{
        center: <Button disabled>View Instance</Button>,
        end: <ButtonLink href={`${backHref}${mode === "edit" ? "?mode=edit" : ""}`}>Back</ButtonLink>,
      }}
    >
      {error ? <p className={styles.status}>{errorLines(error)[0]}</p> : null}
      {entry ? (
        <div className={styles.historyInset}>
          <HistoryActivity slug={PARAMETERS_DICTIONARY} entry={entry} version={null} history={PARAMETERS_HISTORY} />
        </div>
      ) : null}
    </ParamScreen>
  );
}
