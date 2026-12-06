/** HIM-department code-set dictionaries: ICD Procedure, MDC, ICD Diagnosis Classification, Diagnosis Source. */
import { formatRadio, includeRadio, standardDefinition, standardGroup, standardLookup, yesNoAllRadio } from "./common";
import type { DictionaryDefinition, FieldGroupDef, HistoryColumn, LookupDef } from "./types";

const readOnly = (group: FieldGroupDef): FieldGroupDef => ({
  ...group,
  fields: group.fields.map((f) => ({ ...f, editable: false })),
});

/** Code-set lookups: Mnemonic sort, Active filter, multi-select lists Mnemonic / Name. */
const codeSetLookup: LookupDef = {
  columns: ["mnemonic", "active", "name"],
  multiColumns: ["mnemonic", "name"],
  sortOptions: ["identifier", "mnemonic", "name", "any_word", "component"],
  unavailableSorts: ["component"],
  defaultSort: "mnemonic",
  statusFilter: true,
  defaultStatus: "active",
  width: 1172,
  height: 880,
};

const codeSetSummary = [
  { key: "mnemonic", label: "Mnemonic", width: 2 },
  { key: "name", label: "Name", width: 7 },
  { key: "active", label: "Active", kind: "yesno" as const, width: 1 },
];

const mainHistory = (keyLabel: string): HistoryColumn[] => [
  { key: "mnemonic", label: keyLabel },
  { key: "active", label: "Active", kind: "yesno" },
  { key: "name", label: "Name" },
];

export const icdProcedure: DictionaryDefinition = {
  slug: "icd-procedure",
  title: "ICD Procedure Dictionary",
  himDept: true,
  tabs: [
    { id: "main", label: "Main" },
    { id: "attributes", label: "Attributes", disabled: true },
    {
      id: "code-edits",
      label: "Code Edits",
      list: { attribute: "code_edits", header: "Code Edit" },
    },
    { id: "clusters", label: "Clusters", disabled: true },
  ],
  groups: [
    readOnly(standardGroup),
    {
      id: "snomed",
      labelWidth: 186,
      valueWidth: 1281,
      gap: 8,
      fields: [
        { key: "snomed_code", label: "SNOMED Code" },
        { key: "snomed_description", label: "SNOMED Description" },
      ],
    },
    {
      id: "or-attributes",
      labelWidth: 165,
      valueWidth: 934,
      gap: 8,
      fields: [
        { key: "descriptor_only", label: "Descriptor Only", kind: "yesno" },
        { key: "location", label: "Location" },
        { key: "other_biliary_tract", label: "Other Biliary Tract" },
        { key: "confidential", label: "Confidential", kind: "yesno" },
      ],
    },
  ],
  lookup: { ...codeSetLookup, selectedItemsLabel: "Selected" },
  history: {
    records: ["Main", "VersionData", "DescriptionLong", "NonOrAttributes", "OrAttributes"],
    columns: mainHistory("Procedure"),
    mainRecordOnly: true,
    sections: {
      VersionData: {
        instanceColumns: ["Version"],
        who: true,
        columns: [
          { key: "active", label: "Active", kind: "yesno" },
          { key: "name", label: "Name" },
          { key: "descriptor_only", label: "Descriptor Only", kind: "yesno" },
          { key: "location", label: "Location" },
          { key: "confidential", label: "Confidential", kind: "yesno" },
          { key: "other_biliary_tract", label: "Other Biliary Tract" },
        ],
      },
      DescriptionLong: {
        transactions: true,
        instanceColumns: ["Version"],
        columns: [{ key: "long_description", label: "Long Description" }],
      },
    },
  },
  report: {
    layout: "wide",
    items: [
      { kind: "version" },
      {
        kind: "radios",
        groups: [
          includeRadio("include", "Include", "all"),
          yesNoAllRadio("active", "Active", "yes"),
          yesNoAllRadio("attr:confidential", "Confidential", "all"),
        ],
      },
      {
        kind: "entryList",
        key: "entries",
        label: "ICD Procedure",
        dictionary: "icd-procedure",
        includeKey: "include",
        rowTools: true,
      },
      {
        kind: "radios",
        groups: [includeRadio("list:code_edits", "Include Code Edit", "all")],
      },
      {
        kind: "entryList",
        key: "list:code_edits",
        label: "Code Edit",
        dictionary: "code-edit",
        sort: "name",
        includeKey: "list:code_edits",
        rowTools: true,
      },
      { kind: "radios", groups: [formatRadio] },
    ],
    columns: {
      Summary: codeSetSummary,
      Detail: [
        { key: "mnemonic", label: "Mnemonic", width: 2 },
        { key: "name", label: "Name", width: 6 },
        { key: "active", label: "Active", kind: "yesno", width: 1 },
        { key: "descriptor_only", label: "Descr Only", kind: "yesno", width: 1 },
        { key: "location", label: "Location", width: 2 },
        { key: "code_edits", label: "Code Edit", kind: "list", width: 2 },
      ],
    },
  },
};

export const majorDiagnosticCategory: DictionaryDefinition = {
  slug: "major-diagnostic-category",
  title: "Major Diagnostic Category Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  groups: [
    readOnly({
      ...standardGroup,
      fields: standardGroup.fields.filter((f) => f.key !== "source"),
    }),
    {
      id: "source",
      labelWidth: 278,
      valueWidth: 369,
      gap: 4,
      fields: [{ key: "source", label: "Source" }],
    },
  ],
  lookup: {
    ...codeSetLookup,
    sortOptions: ["identifier", "mnemonic", "name", "any_word"],
    unavailableSorts: [],
    columnWidths: { name: "690px" },
  },
  history: {
    records: ["Main", "VersionData", "Identifiers", "Words", "MainIdentifiers"],
    columns: mainHistory("Mnemonic"),
    mainRecordOnly: true,
    sections: {
      Identifiers: {
        transactions: true,
        instanceColumns: ["Version", "Identifier Type", "Identifier"],
        columns: [],
      },
    },
  },
  report: {
    layout: "wide",
    items: [
      { kind: "version" },
      {
        kind: "radios",
        groups: [includeRadio("include", "Include", "selected"), yesNoAllRadio("active", "Active", "yes")],
      },
      {
        kind: "entryList",
        key: "entries",
        label: "Major Diagnostic Category",
        dictionary: "major-diagnostic-category",
        includeKey: "include",
        rowTools: true,
      },
      { kind: "radios", groups: [formatRadio] },
    ],
    columns: {
      Summary: codeSetSummary,
      Detail: [...codeSetSummary, { key: "source", label: "Source", width: 2 }],
    },
  },
};

export const icdDiagnosisClassification = standardDefinition({
  slug: "icd-diagnosis-classification",
  title: "ICD Diagnosis Classification Dictionary",
  himDept: true,
  hideTabStrip: true,
  reportLabel: "ICD Diagnosis Classification",
  formWidth: 1296,
  keyBoxWidth: 535,
  groups: [
    {
      id: "main",
      labelWidth: 128,
      valueWidth: 1152,
      gap: 0,
      fields: [
        { key: "mnemonic", label: "Class" },
        { key: "active", label: "Active", kind: "yesno" },
        { key: "name", label: "Name" },
      ],
    },
  ],
  grids: [
    { attribute: "subclasses", columns: [{ label: "SubClasses", width: 1 }], rows: 5 },
    {
      attribute: "icd9_groupings",
      columns: [
        { label: "ICD-9 Groupings", width: 3.4 },
        { label: "From", width: 1 },
        { label: "To", width: 1 },
      ],
      rows: 5,
    },
    {
      attribute: "icd10_groupings",
      columns: [
        { label: "ICD-10 Groupings", width: 3.4 },
        { label: "From", width: 1 },
        { label: "To", width: 1 },
      ],
      rows: 5,
    },
  ],
  lookup: {
    ...standardLookup,
    sortLabels: { mnemonic: "Number" },
    defaultSort: "name",
    defaultStatus: "active",
  },
  history: { records: ["Main"], columns: mainHistory("Class") },
});

export const diagnosisSource = standardDefinition({
  slug: "diagnosis-source",
  reportNeedsEntry: true,
  title: "Diagnosis Source Dictionary",
  himDept: true,
  hideTabStrip: true,
  reportLabel: "Diagnosis Source",
  formWidth: 826,
  keyBoxWidth: 640,
  groups: [{ ...readOnly(standardGroup), labelWidth: 92, valueWidth: 734, gap: 0 }],
  lookup: {
    ...standardLookup,
    columns: ["mnemonic", "active", "name", "source"],
    columnWidths: { mnemonic: "131px", active: "59px", name: "340px", source: "80px" },
    defaultStatus: "active",
  },
  history: {
    records: ["Main"],
    columns: [...mainHistory("Mnemonic"), { key: "source", label: "Source" }],
  },
});
