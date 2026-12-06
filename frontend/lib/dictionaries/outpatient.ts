/**
 * Outpatient code-set dictionaries: HCPCS/CPT (+ Version, Modifier), APC (+ Version), Ambulatory
 * Patient Grouping, APG MDC and ASC Group. Sizes: s2 frames × 1.052.
 */
import {
  activeLookup,
  codeHistory as mainHistory,
  formatRadio,
  includeRadio,
  listReport,
  listSummaryColumns as summaryColumns,
  readOnly,
  standardGroup,
  yesNoAllRadio,
} from "./common";
import type { DictionaryDefinition, FieldGroupDef, LookupDef } from "./types";

const levelOptions = [
  { value: "I", label: "Level I (CPT)" },
  { value: "II", label: "Level II (HCPCS)" },
  { value: "all", label: "All" },
];

/** HCPCS/CPT and Modifier lookups: info icon per row, Level keys, Active filter. */
const codeLookup: LookupDef = {
  columns: ["mnemonic", "active", "name"],
  multiColumns: ["mnemonic", "name"],
  sortOptions: ["identifier", "mnemonic", "name", "any_word"],
  defaultSort: "mnemonic",
  statusFilter: true,
  defaultStatus: "active",
  categoryFilter: { options: levelOptions, default: "all" },
  categoryLabel: "Level",
  rowIcon: true,
  multiHidesStatus: true,
  selectedItemsLabel: "Selected",
  width: 1185,
  height: 880,
};

export const hcpcsCpt: DictionaryDefinition = {
  slug: "hcpcs-cpt",
  title: "HCPCS/CPT Dictionary",
  himDept: true,
  tabs: [
    { id: "main", label: "Main" },
    { id: "code-edits-asc-groups", label: "Code Edits and ASC Groups", disabled: true },
  ],
  formInset: [86, 90],
  versionCodeSet: false,
  versionBoxWidth: 562,
  keyBoxWidth: 562,
  keyInputWidth: 185,
  groups: [
    readOnly({
      ...standardGroup,
      labelWidth: 373,
      valueWidth: 1249,
      gap: 4,
      fields: [...standardGroup.fields, { key: "category", label: "Level" }],
    }),
    {
      id: "type",
      variant: "checks",
      title: "Type",
      labelWidth: 437,
      valueWidth: 0,
      gap: 6,
      fields: [
        { key: "pla", label: "Proprietary Laboratory Analyses", kind: "yesno" },
        { key: "inpatient_only", label: "Inpatient Only", kind: "yesno" },
      ],
    },
    {
      id: "pla",
      title: "Proprietary Laboratory Analyses (PLA)",
      labelWidth: 373,
      valueWidth: 1249,
      gap: 8,
      fields: [
        { key: "test_name", label: "Test Name" },
        { key: "lab_name", label: "Lab Name" },
        { key: "manufacturer_name", label: "Manufacturer Name" },
      ],
    },
    {
      id: "long",
      labelWidth: 373,
      valueWidth: 1249,
      gap: 8,
      fields: [{ key: "long_description", label: "Long Description", wrap: true }],
    },
    {
      id: "effective",
      labelWidth: 373,
      valueWidth: 1249,
      gap: 8,
      fields: [
        { key: "effective_from", label: "Effective From", kind: "date" },
        { key: "effective_thru", label: "Effective Thru", kind: "date" },
        { key: "confidential", label: "Confidential", kind: "yesno" },
      ],
    },
  ],
  lookup: {
    ...codeLookup,
    columnWidths: { mnemonic: "86px", active: "48px", name: "300px" },
    sortOptions: ["identifier", "mnemonic", "name", "any_word", "component"],
    sortLabels: { component: "PLA Code" },
    unavailableSorts: ["component"],
    disabledOptions: ["Test Name", "Lab Name", "Manufacturer", "All"],
  },
  history: {
    records: [
      "Main",
      "VersionData",
      "FinancialClass",
      "CodeEdits",
      "CodeEditCriteria",
      "CodeEditSex",
      "LongDescription",
    ],
    recordDepth: {
      FinancialClass: 1,
      CodeEdits: 1,
      CodeEditCriteria: 2,
      CodeEditSex: 2,
      LongDescription: 1,
    },
    columns: [
      ...mainHistory,
      { key: "level", label: "Level" },
      { key: "source", label: "Source" },
      { key: "expunged", label: "Expunged", kind: "yesno" },
      { key: "main_pla_code", label: "MainPlaCode" },
    ],
    mainRecordOnly: true,
    sections: {
      LongDescription: {
        transactions: true,
        instanceColumns: ["HCPCS/CPT Version"],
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
          {
            key: "attr:category",
            label: "Level",
            options: [
              { value: "I", label: "I" },
              { value: "II", label: "II" },
              { value: "all", label: "All" },
            ],
            default: "all",
          },
          yesNoAllRadio("attr:confidential", "Confidential", "all"),
          yesNoAllRadio("attr:pla", "PLA CPT", "all"),
        ],
      },
      {
        kind: "entryList",
        key: "entries",
        label: "HCPCS/CPT",
        dictionary: "hcpcs-cpt",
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
        category: "HCPCS",
        wideList: true,
      },
      { kind: "radios", groups: [formatRadio] },
    ],
    columns: {
      Summary: summaryColumns,
      Detail: [
        { key: "mnemonic", label: "Mnemonic", width: 2 },
        { key: "name", label: "Name", width: 6 },
        { key: "active", label: "Active", kind: "yesno", width: 1 },
        { key: "category", label: "Level", width: 1 },
        { key: "inpatient_only", label: "IP Only", kind: "yesno", width: 1 },
        { key: "code_edits", label: "Code Edit", kind: "list", width: 2 },
      ],
    },
  },
};

export const hcpcsCptModifier: DictionaryDefinition = {
  slug: "hcpcs-cpt-modifier",
  title: "HCPCS/CPT Modifier Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 1397,
  keyBoxWidth: 386,
  keyInputWidth: 185,
  groups: [
    readOnly({
      ...standardGroup,
      labelWidth: 92,
      valueWidth: 903,
      gap: 4,
      fields: [...standardGroup.fields.slice(0, 3), { key: "category", label: "Level" }],
    }),
    {
      id: "long",
      labelWidth: 143,
      valueWidth: 1254,
      gap: 6,
      fields: [{ key: "long_description", label: "Long Description", wrap: true }],
    },
  ],
  grids: [
    {
      attribute: "effective_dates",
      columns: [
        { label: "Effective Date", width: 122 },
        { label: "BUV", width: 278 },
      ],
      rows: 1,
      maxWidth: 400,
    },
  ],
  lookup: {
    ...codeLookup,
    columns: ["mnemonic", "active", "name", "category"],
    columnWidths: { mnemonic: "84px", active: "58px", name: "387px", category: "50px" },
  },
  history: {
    records: ["Main"],
    columns: [...mainHistory, { key: "level", label: "Level" }],
  },
  report: {
    layout: "wide",
    items: [
      {
        kind: "radios",
        groups: [
          includeRadio("include", "Include", "all"),
          yesNoAllRadio("active", "Active", "yes"),
          yesNoAllRadio("attr:anesthesia", "Anesthesia", "all"),
        ],
      },
      {
        kind: "entryList",
        key: "entries",
        label: "HCPCS/CPT Modifier",
        dictionary: "hcpcs-cpt-modifier",
        includeKey: "include",
      },
      { kind: "radios", groups: [formatRadio] },
    ],
    columns: {
      Summary: summaryColumns,
      Detail: [
        ...summaryColumns,
        { key: "category", label: "Level", width: 1 },
        { key: "anesthesia", label: "Anes", kind: "yesno", width: 1 },
      ],
    },
  },
};

/** HCPCS/CPT Version and APC Version: a centred Version key with Mnemonic / Active / Name and Effective Date. */
function versionDefinition(slug: string, title: string, reportLabel: string): DictionaryDefinition {
  return {
    slug,
    title,
    himDept: true,
    tabs: [{ id: "main", label: "Main" }],
    hideTabStrip: true,
    formWidth: 625,
    keyBoxWidth: 460,
    keyInputWidth: 268,
    groups: [
      readOnly({
        ...standardGroup,
        labelWidth: 89,
        valueWidth: 535,
        gap: 4,
        fields: standardGroup.fields.slice(0, 3),
      }),
      {
        id: "effective",
        labelWidth: 116,
        valueWidth: 182,
        gap: 6,
        fields: [{ key: "effective_date", label: "Effective Date", kind: "date" }],
      },
    ],
    lookup: {
      ...activeLookup,
      columnWidths: { mnemonic: "100px", name: "minmax(180px, 1fr)" },
    },
    history: {
      records: ["Main", "Identifiers"],
      columns: [...mainHistory, { key: "effective_date", label: "Effective Date" }],
      mainRecordOnly: true,
    },
    report: {
      layout: "wide",
      items: listReport(reportLabel, slug),
      columns: {
        Summary: summaryColumns,
        Detail: [...summaryColumns, { key: "effective_date", label: "Effective Date", kind: "date", width: 2 }],
      },
    },
  };
}

export const hcpcsCptVersion = versionDefinition(
  "hcpcs-cpt-version",
  "HCPCS/CPT Version Dictionary",
  "HCPCS/CPT Version",
);
export const apcVersion = versionDefinition("apc-version", "APC Version Dictionary", "APC Version");

export const apc: DictionaryDefinition = {
  slug: "apc",
  reportNeedsEntry: true,
  title: "APC Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  versionCodeSet: false,
  versionBoxWidth: 1057,
  keyBoxWidth: 1057,
  keyInputWidth: 185,
  groups: [
    readOnly({ ...standardGroup, labelWidth: 642, valueWidth: 887, gap: 4 }),
    {
      id: "payment",
      labelWidth: 642,
      valueWidth: 887,
      gap: 6,
      fields: [
        { key: "non_cms", label: "Non-CMS", kind: "yesno" },
        { key: "status", label: "Status" },
        { key: "weight", label: "Weight" },
        { key: "rate", label: "Rate" },
        { key: "national_copay", label: "National Unadjusted Copayment" },
        { key: "minimum_copay", label: "Minimum Unadjusted Copayment" },
      ],
    },
  ],
  lookup: {
    ...activeLookup,
    sortOptions: ["identifier", "mnemonic", "name", "any_word"],
  },
  history: {
    records: ["Main", "MainIdentifiers", "MainWords", "VersionData", "Identifiers"],
    recordDepth: { Identifiers: 1 },
    columns: [...mainHistory, { key: "non_cms", label: "Non-CMS", kind: "yesno" }, { key: "source", label: "Source" }],
    mainRecordOnly: true,
    sections: {
      VersionData: {
        instanceColumns: ["APC Version"],
        who: true,
        columns: [
          { key: "status", label: "Status" },
          { key: "weight", label: "Weight" },
          { key: "rate", label: "Rate" },
          { key: "national_copay", label: "National Unadjusted Copayment" },
          { key: "minimum_copay", label: "Minimum Unadjusted Copayment" },
        ],
      },
    },
  },
  report: {
    layout: "wide",
    items: listReport("APC", "apc", { version: "shown" }),
    columns: {
      Summary: summaryColumns,
      Detail: [
        { key: "mnemonic", label: "Mnemonic", width: 1 },
        { key: "name", label: "Name", width: 5 },
        { key: "active", label: "Active", kind: "yesno", width: 1 },
        { key: "status", label: "Status", width: 1 },
        { key: "weight", label: "Weight", width: 1 },
        { key: "rate", label: "Rate", width: 1 },
      ],
    },
  },
};

/** APG and APG MDC: centred Version (required on the report) and key boxes over the field grid. */
function apgDefinition(
  slug: string,
  title: string,
  label: string,
  size: { formWidth: number; box: number; labelWidth: number; valueWidth: number; listWidth?: number },
  groups: (base: FieldGroupDef) => FieldGroupDef[],
): DictionaryDefinition {
  const base = readOnly({
    ...standardGroup,
    labelWidth: size.labelWidth,
    valueWidth: size.valueWidth,
    gap: 4,
  });
  return {
    slug,
    title,
    himDept: true,
    tabs: [{ id: "main", label: "Main" }],
    hideTabStrip: true,
    formWidth: size.formWidth,
    versionCodeSet: false,
    versionBoxWidth: size.box,
    keyBoxWidth: size.box,
    keyInputWidth: 185,
    groups: groups(base),
    lookup: {
      ...activeLookup,
      sortOptions: ["identifier", "mnemonic", "name", "any_word"],
    },
    history: {
      records: ["Main"],
      columns: [...mainHistory, { key: "source", label: "Source" }],
      mainRecordOnly: true,
    },
    report: {
      layout: "wide",
      items: listReport(label, slug, { version: "required", listWidth: size.listWidth }),
      columns: {
        Summary: summaryColumns,
        Detail: [...summaryColumns, { key: "source", label: "Source", width: 2 }],
      },
    },
  };
}

export const apg = apgDefinition(
  "apg",
  "Ambulatory Patient Grouping Dictionary",
  "APG",
  { formWidth: 1175, box: 556, labelWidth: 279, valueWidth: 890 },
  (base) => [
    { ...base, fields: base.fields.slice(0, 3) },
    {
      id: "grouping",
      labelWidth: 279,
      valueWidth: 890,
      gap: 6,
      fields: [
        { key: "source", label: "Source" },
        { key: "apg_type", label: "Type" },
        { key: "apg_category", label: "Category" },
      ],
    },
  ],
);

export const apgMdc = apgDefinition(
  "apg-mdc",
  "APG MDC Dictionary",
  "APG MDC",
  { formWidth: 1085, box: 554, labelWidth: 184, valueWidth: 893, listWidth: 105 },
  (base) => [base],
);

export const ascGroup: DictionaryDefinition = {
  slug: "asc-group",
  title: "ASC Group Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 713,
  keyBoxWidth: 309,
  keyInputWidth: 183,
  groups: [readOnly({ ...standardGroup, labelWidth: 89, valueWidth: 621, gap: 4 })],
  lookup: { ...activeLookup, statusFilter: false, defaultStatus: "both" },
  history: {
    records: ["Main"],
    columns: [...mainHistory, { key: "source", label: "Source" }],
  },
  report: {
    layout: "wide",
    items: listReport("ASC Group", "asc-group", { rowTools: true }),
    columns: {
      Summary: summaryColumns,
      Detail: [...summaryColumns, { key: "source", label: "Source", width: 2 }],
    },
  },
};
