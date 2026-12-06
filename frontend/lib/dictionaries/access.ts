/**
 * ABS Access: an access profile of the abstracting desktops. Main and the Patient Class, Coder
 * Desktop, Submission Desktop and Statistical Desktop tabs. View shows blue label cells, Edit plain
 * labels in framed panels with radio buttons. Widths are CSS px at 1920 (s3 frames × 1.05).
 */
import { compactReport, standardLookup } from "./common";
import type { DictionaryDefinition, FieldGroupDef, RecordGridDef, TabFormDef } from "./types";

const yesNo = (key: string, label: string) => ({
  key,
  label,
  kind: "yesno" as const,
  editable: true,
});
const text = (key: string, label: string) => ({ key, label, editable: true });

/** General sub-tab of a desktop: `sub_` (Submission) or `stat_` (Statistical); `full` adds EAPG and user rows. */
function generalForm(prefix: string, full: boolean): TabFormDef {
  const block = (id: string, title: string | undefined, fields: FieldGroupDef["fields"], gap = 22): FieldGroupDef => ({
    id: `${prefix}${id}`,
    title,
    plain: "edit",
    gap,
    labelWidth: 546,
    valueWidth: 442,
    fields,
  });
  const groups: FieldGroupDef[] = [
    {
      id: `${prefix}mgmt`,
      variant: "radios",
      title: "Default Management Mode",
      labelWidth: 546,
      valueWidth: 442,
      gap: 0,
      fields: [
        {
          key: `${prefix}default_management_mode`,
          label: "Default Management Mode",
          editable: true,
          options: ["Home", "Single", "Worklist"],
          radios: "vertical",
        },
      ],
    },
    {
      id: `${prefix}single`,
      variant: "radios",
      title: "Default Single Mode Function",
      labelWidth: 546,
      valueWidth: 442,
      gap: 0,
      fields: [
        {
          key: `${prefix}default_single_mode_function`,
          label: "Default Single Mode Function",
          editable: true,
          options: prefix === "stat_" ? ["Summary", "Abs Inquiries"] : ["Summary", "Edit Abstract"],
          radios: "vertical",
        },
      ],
    },
    block("filter", "Selection Worklist Filter Settings", [
      yesNo(`${prefix}suppress_selection_worklist_files`, "Suppress Selection Worklist Files"),
      text(`${prefix}display`, "Display"),
    ]),
    block(
      "icd10",
      "ICD-10 Dx and Procedure Settings",
      [
        yesNo(`${prefix}automated_gem_mapping`, "Automated GEM Mapping"),
        yesNo(`${prefix}display_gem_scenario`, "Display GEM Scenario & Choice List"),
      ],
      14,
    ),
  ];
  if (full) {
    const radio = (key: string, label: string) => ({
      ...yesNo(`${prefix}${key}`, label),
      radios: "horizontal" as const,
    });
    groups.push(
      block(
        "eapg",
        "Collapse Data on EAPG Screen",
        [
          radio("collapse_hcpcs_modifier", "HCPCS/CPT Modifier"),
          radio("collapse_line_item_reimbursement", "Line Item Reimbursement"),
          radio("collapse_visit_reimbursement", "Visit Reimbursement"),
        ],
        14,
      ),
      block("user", undefined, [
        yesNo(`${prefix}worklist_user`, "Worklist User"),
        yesNo(`${prefix}limit_echart_access`, "Limit Echart Access to Current Visit"),
      ]),
    );
  }
  return { formWidth: 988, groups };
}

function worklistForm(prefix: string): TabFormDef {
  const groups: RecordGridDef = {
    attribute: `${prefix}worklist_groups`,
    columns: [
      { label: "Worklist Group", width: 528 },
      { label: "Expanded", width: 82 },
    ],
    rows: 4,
    maxWidth: 657,
    currentFirst: true,
    gap: 0,
  };
  const worklists: RecordGridDef = {
    attribute: `${prefix}worklists`,
    columns: [
      { label: "Worklist", width: 463 },
      { label: "Label", width: 448 },
      { label: "Patient List Format", width: 529 },
    ],
    rows: 7,
    maxWidth: 1458,
    indent: 26,
    currentFirst: true,
    gap: 26,
  };
  return {
    formWidth: 1486,
    groups: [
      {
        id: `${prefix}defaults`,
        plain: "edit",
        gap: 0,
        labelWidth: 391,
        valueWidth: 1069,
        fields: [
          text(`${prefix}default_worklist`, "Default Worklist"),
          text(`${prefix}default_patient_list_format`, "Default Patient List Format"),
          text(`${prefix}collapse_checkmarked`, "Collapse Checkmarked RCR & Rollover Accounts"),
        ],
      },
    ],
    grids: [groups, worklists],
    // Grids sit above the defaults block.
    panels: [
      { items: [`grid:${groups.attribute}`], editOnly: true, maxWidth: 688 },
      { items: [`grid:${worklists.attribute}`], editOnly: true, maxWidth: 1486 },
      { items: [`${prefix}defaults`], editOnly: true, maxWidth: 966 },
    ],
  };
}

const patientClassForm: TabFormDef = {
  intro: [
    "The Patient Class and body button restrictions defined on this page will impact all",
    "functions in the Edit Abstract routine on the Coder Desktop.",
  ],
  formWidth: 1060,
  groups: [],
  grids: [
    {
      attribute: "patient_classes",
      columns: [{ label: "Patient Class", width: 1 }],
      rows: 3,
      maxWidth: 564,
      selectable: true,
      rowTools: true,
      gap: 0,
    },
    {
      attribute: "patient_class_facilities",
      columns: [
        { label: "Facility", width: 435, index: 2, editIndex: 1 },
        { label: "Button Access", width: 172, index: 3 },
        { label: "Buttons Per Row", width: 178, index: 4 },
      ],
      rows: 3,
      maxWidth: 830,
      indent: 24,
      linkedTo: { attribute: "patient_classes", column: 0 },
    },
    {
      attribute: "body_buttons",
      title: "Include the Following Body Button Options",
      columns: [
        { label: "Body Button", width: 520, index: 1 },
        { label: "Label", width: 320, index: 2 },
        { label: "Access", width: 214, index: 3, radios: ["None", "View", "Edit"] },
      ],
      rows: 6,
      maxWidth: 1054,
      indent: 48,
      linkedTo: { attribute: "patient_classes", column: 0 },
    },
  ],
  panels: [
    { items: ["grid:patient_classes"], editOnly: true, maxWidth: 586 },
    { items: ["grid:patient_class_facilities"], editOnly: true, maxWidth: 880 },
    { items: ["grid:body_buttons"], editOnly: true, maxWidth: 1130 },
  ],
};

const coderDesktopForm: TabFormDef = {
  formWidth: 896,
  groups: [
    {
      id: "starting",
      gap: 0,
      labelWidth: 364,
      valueWidth: 532,
      fields: [
        text("starting_frequency", "Starting Frequency"),
        text("starting_mode", "Starting Mode"),
        text("starting_function", "Starting Function"),
      ],
    },
    {
      id: "starting_sort",
      gap: 26,
      labelWidth: 364,
      valueWidth: 532,
      fields: [text("starting_category", "Starting Category"), text("starting_primary_sort", "Starting Primary Sort")],
    },
  ],
  grids: [
    {
      attribute: "restrict_facilities",
      columns: [{ label: "Restrict to Facilities", width: 1 }],
      rows: 5,
      maxWidth: 562,
      currentFirst: true,
      firstRowCurrent: true,
      gap: 26,
    },
  ],
};

export const access: DictionaryDefinition = {
  slug: "access",
  title: "ABS Access Dictionary",
  formWidth: 806,
  keyBoxWidth: 368,
  keyInputWidth: 274,
  tabs: [
    { id: "main", label: "Main" },
    { id: "patient-class", label: "Patient Class", form: patientClassForm },
    { id: "coder-desktop", label: "Coder Desktop", form: coderDesktopForm },
    {
      id: "submission-desktop",
      label: "Submission Desktop",
      subTabs: [
        { id: "general", label: "General", form: generalForm("sub_", true) },
        { id: "worklist", label: "Worklist", form: worklistForm("sub_") },
      ],
    },
    {
      id: "statistical-desktop",
      label: "Statistical Desktop",
      subTabs: [
        { id: "general", label: "General", form: generalForm("stat_", false) },
        { id: "worklist", label: "Worklist", form: worklistForm("stat_") },
      ],
    },
  ],
  panels: [
    { items: ["key", "identity"], editOnly: true, maxWidth: 565 },
    { items: ["allow"], editOnly: true, maxWidth: 360 },
    { items: ["drg"], editOnly: true, maxWidth: 384 },
    { items: ["grid:restricted_projects"], editOnly: true, maxWidth: 573 },
    { items: ["collection"], editOnly: true, maxWidth: 470 },
  ],
  groups: [
    {
      id: "identity",
      plain: "edit",
      labelWidth: 273,
      valueWidth: 533,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno", editable: true, required: true },
        { key: "name", label: "Name", editable: true, required: true },
      ],
    },
    {
      id: "allow",
      variant: "radios",
      title: "Allow Edits to Converted Acct Reg Data",
      labelWidth: 628,
      valueWidth: 178,
      gap: 0,
      fields: [
        {
          ...yesNo("allow_edits_converted", "Allow Edits to Converted Acct Reg Data"),
          radios: "horizontal",
        },
      ],
    },
    {
      id: "drg",
      plain: "edit",
      labelWidth: 452,
      valueWidth: 179,
      gap: 0,
      fields: [text("override_drg_source_location", "Override DRG Source")],
    },
    {
      id: "collection",
      variant: "checklist",
      title: "Include Collection Notes for Additional Applications",
      titleKey: "include_collection_notes",
      listAttribute: "collection_note_apps",
      labelWidth: 0,
      valueWidth: 440,
      gap: 0,
      fields: ["Authorization and Referral Management", "Cost Estimate", "Patient Accounting", "Registration"].map(
        (label) => ({ key: label, label, editable: true }),
      ),
    },
  ],
  grids: [
    {
      attribute: "restricted_projects",
      columns: [{ label: "Restricted Project", width: 1 }],
      rows: 4,
      maxWidth: 646,
      firstRowCurrent: true,
      rowTools: true,
      gap: 0,
    },
  ],
  lookup: {
    ...standardLookup,
    nameColumns: ["name", "active", "mnemonic"],
    nameColumnWidths: { name: "404px", active: "58px", mnemonic: "124px" },
    defaultSort: "name",
    defaultStatus: "active",
  },
  history: {
    records: ["Main", "RestrictedProjects", "Identifiers", "PatientClasses", "PatClassFacilities"],
    columns: [
      { key: "mnemonic", label: "Mnemonic" },
      { key: "active", label: "Active", kind: "yesno" },
      { key: "name", label: "Name" },
      { key: "override_drg_source_location", label: "Override DRG Source Location" },
      {
        key: "allow_access_transferred_days",
        label: "Allow Access to Patient Transferred to Excl Loc For a Period of NN Days",
      },
    ],
  },
  report: compactReport("Access", "access", { facilities: false }),
};
