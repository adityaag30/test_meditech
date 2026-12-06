/**
 * Abstracting desktop setup dictionaries: Readmission, Referral Source, Special Study, Submission
 * Schedule, ABS User Preferences, ABS Worklist Group, ABS Worklist and Custom Output. Widths are CSS px
 * at 1920 (s2 / s3 frames × 1.05).
 */
import { codeHistory, compactReport, includeRadio, standardDefinition, standardGroup, standardLookup } from "./common";
import type { FieldDef, FieldGroupDef, LookupDef, TabDef } from "./types";

const identity = standardGroup.fields.filter((f) => f.key !== "source");
const yesNo = (key: string, label: string): FieldDef => ({ key, label, kind: "yesno" });
const block = (
  id: string,
  labelWidth: number,
  valueWidth: number,
  fields: FieldDef[],
  extra: Partial<FieldGroupDef> = {},
) => ({
  id,
  labelWidth,
  valueWidth,
  fields,
  ...extra,
});
const mainHistory = { records: ["Main"], columns: codeHistory };

/** Lookup that opens on Mnemonic / Active. */
const mnemonicLookup: LookupDef = { ...standardLookup, defaultStatus: "active" };
/** Lookup that opens on Name / Active and moves Name first when sorted by it. */
const nameLookup: LookupDef = {
  ...mnemonicLookup,
  nameColumns: ["name", "active", "mnemonic"],
  nameColumnWidths: { name: "185px", active: "58px", mnemonic: "96px" },
  defaultSort: "name",
};
/** Tabs after Main that open no section yet. */
const laterTabs = (labels: string[]): TabDef[] => [
  { id: "main", label: "Main" },
  ...labels.map((label) => ({
    id: label.toLowerCase().replace(/\s+/g, "-"),
    label,
    disabled: true,
  })),
];

export const readmission = standardDefinition({
  slug: "readmission",
  reportNeedsEntry: true,
  title: "Readmission Dictionary",
  reportLabel: "Readmission",
  hideTabStrip: true,
  formWidth: 805,
  keyBoxWidth: 233,
  keyInputWidth: 90,
  groups: [{ ...standardGroup, labelWidth: 272, valueWidth: 533, fields: identity }],
  lookup: mnemonicLookup,
  history: mainHistory,
});

export const referralSource = standardDefinition({
  slug: "referral-source",
  title: "Referral Source Dictionary",
  himDept: true,
  reportLabel: "Referral Source",
  hideTabStrip: true,
  formWidth: 712,
  keyBoxWidth: 505,
  keyInputWidth: 340,
  groups: [{ ...standardGroup, labelWidth: 90, valueWidth: 622, fields: identity }],
  lookup: nameLookup,
  history: mainHistory,
});

export const specialStudy = standardDefinition({
  slug: "special-study",
  reportNeedsEntry: true,
  title: "Special Study Dictionary",
  reportLabel: "Special Study",
  facilities: true,
  hideTabStrip: true,
  formWidth: 712,
  keyBoxWidth: 417,
  keyInputWidth: 270,
  groups: [{ ...standardGroup, labelWidth: 90, valueWidth: 622, fields: identity }],
  grids: [
    {
      attribute: "facilities",
      columns: [{ label: "Facility", width: 1 }],
      rows: 5,
      maxWidth: 555,
      selectable: true,
      gap: 2,
    },
  ],
  lookup: nameLookup,
  history: { records: ["Main", "Facilities"], columns: codeHistory },
});

export const submissionSchedule = {
  ...standardDefinition({
    slug: "submission-schedule",
    title: "Submission Schedule Dictionary",
    reportLabel: "Submission Schedule",
    tabs: laterTabs(["Screen", "Create"]),
    formWidth: 894,
    keyBoxWidth: 472,
    keyInputWidth: 362,
    groups: [
      { ...standardGroup, labelWidth: 363, valueWidth: 531, fields: identity },
      block("file_format", 363, 531, [{ key: "file_format", label: "File Format" }], {
        gap: 6,
      }),
      block("output", 363, 531, [{ key: "output", label: "Output" }], { gap: 6 }),
    ],
    lookup: mnemonicLookup,
    history: mainHistory,
  }),
  audit: {
    items: [
      {
        kind: "panel" as const,
        items: [
          { kind: "dateTimes" as const },
          {
            kind: "checks" as const,
            boxes: [
              { key: "action", label: "Action", default: true },
              { key: "run", label: "Run", default: true },
            ],
          },
          {
            kind: "radios" as const,
            groups: [includeRadio("include", "Include", "all", "horizontal")],
          },
          {
            kind: "entryList" as const,
            key: "entries",
            label: "Submission Schedule",
            dictionary: "submission-schedule",
            includeKey: "include",
          },
        ],
      },
    ],
  },
};

export const userPreferences = {
  ...standardDefinition({
    slug: "user-preferences",
    title: "ABS User Preferences Dictionary",
    reportLabel: "User",
    tabs: laterTabs(["Coder Desktop", "Submission Desktop", "Statistical Desktop"]),
    formWidth: 656,
    keyInputWidth: 531,
    groups: [
      {
        ...standardGroup,
        labelWidth: 92,
        valueWidth: 443,
        plain: true,
        gap: 14,
        fields: identity.map((f) => (f.key === "name" ? { ...f, editable: false } : f)),
      },
    ],
    panels: [{ items: ["key", "main"] }],
    history: mainHistory,
  }),
  personKey: {},
  extraActions: [{ id: "reset-users", label: "Reset Users" }],
};

export const worklistGroup = standardDefinition({
  slug: "worklist-group",
  title: "ABS Worklist Group Dictionary",
  reportLabel: "Worklist Group",
  hideTabStrip: true,
  formWidth: 806,
  keyBoxWidth: 517,
  keyInputWidth: 362,
  groups: [{ ...standardGroup, labelWidth: 273, valueWidth: 533, fields: identity }],
  lookup: nameLookup,
  history: mainHistory,
});

export const worklist = standardDefinition({
  slug: "worklist",
  reportNeedsEntry: true,
  title: "ABS Worklist Dictionary",
  reportLabel: "Worklist",
  tabs: laterTabs(["Criteria", "Group Fields"]),
  formWidth: 894,
  keyBoxWidth: 466,
  keyInputWidth: 362,
  groups: [
    { ...standardGroup, labelWidth: 364, valueWidth: 530, fields: identity },
    block(
      "settings",
      364,
      530,
      [
        { key: "source", label: "Source" },
        { key: "criteria_type", label: "Criteria Type" },
        yesNo("auto_compile", "Auto Compile"),
        yesNo("generate_file_number", "Generate File Number"),
        yesNo("suppress_viewed_worked", "Suppress Viewed/Worked"),
      ],
      { gap: 6 },
    ),
    block("desktop", 181, 182, [yesNo("desktop_coder", "Coder"), yesNo("desktop_sub_file", "Sub File")], {
      title: "Use for Desktop",
      gap: 6,
    }),
  ],
  lookup: {
    ...mnemonicLookup,
    columns: ["mnemonic", "active", "name", "source"],
    nameColumns: ["name", "active", "mnemonic", "source"],
    columnWidths: { mnemonic: "200px", active: "57px", name: "262px", source: "118px" },
  },
  history: {
    records: ["Main", "Identifiers", "DesktopTypes", "StandardCriteria", "StandardFacilities"],
    columns: [
      ...codeHistory,
      yesNo("suppress_viewed_worked", "Suppress Viewed/Worked"),
      { key: "source", label: "Source" },
      { key: "criteria_type", label: "Criteria Type" },
      yesNo("auto_compile", "Auto Compile"),
      { key: "copy_from", label: "Copy From" },
      yesNo("generate_file_number", "Generate File Number"),
    ],
    recordColumns: {
      StandardCriteria: [
        { key: "from_discharge_date", label: "From Discharge Date", kind: "date" },
        { key: "thru_discharge_date", label: "Thru Discharge Date", kind: "date" },
        { key: "from_total_charges", label: "From Total Charges" },
        { key: "thru_total_charges", label: "Thru Total Charges" },
        { key: "std_location_select", label: "StdLocationSelect" },
        { key: "from_reg_date", label: "From Reg Date", kind: "date" },
        { key: "thru_reg_date", label: "Thru Reg Date", kind: "date" },
        { key: "out_from_discharge_date", label: "From Discharge Date", kind: "date" },
        { key: "out_thru_discharge_date", label: "Thru Discharge Date", kind: "date" },
        { key: "out_from_reg_date", label: "From Reg Date", kind: "date" },
        { key: "out_thru_reg_date", label: "Thru Reg Date", kind: "date" },
      ],
    },
  },
  report: compactReport("Worklist", "worklist", { facilities: false }),
});

const customOutputScreen = standardDefinition({
  slug: "custom-output",
  title: "Custom Output Dictionary",
  reportLabel: "Custom Output",
  hideTabStrip: true,
  formWidth: 702,
  keyBoxWidth: 430,
  keyInputWidth: 269,
  groups: [
    {
      ...standardGroup,
      labelWidth: 117,
      valueWidth: 585,
      fields: [...identity, { key: "program_type", label: "Program Type" }],
    },
    block("custom_report", 126, 576, [{ key: "custom_report", label: "Custom Report" }], {
      gap: 4,
    }),
  ],
  lookup: mnemonicLookup,
  history: mainHistory,
});

export const customOutput = {
  ...customOutputScreen,
  note: {
    title: "Report Designer Specifications for Selection File Reports",
    paragraphs: [
      {
        lines: [
          "In the Process Reports routine in the Report Designer Application, enter the following",
          "on the Fields page:",
        ],
      },
      {
        indent: true,
        lines: [
          "Field values:",
          "Sort1 in MisSelFile.SelObjects",
          "Sort2 in MisSelFile.SelObjects",
          "Sort3 in MisSelFile.SelObjects",
          "Sort4 in MisSelFile.SelObjects",
        ],
      },
      {
        indent: true,
        lines: ["Records field:", "MisSelFile.SelObject - Detail Field must be set to Yes."],
      },
      {
        lines: [
          "Using the MisSelFile.SelObject allows sort orders to be passed from the compilation",
          "to the Report Designer report.",
        ],
      },
    ],
  },
};
