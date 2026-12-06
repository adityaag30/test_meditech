/** Customer-maintained abstracting dictionaries that share the standard record layout. */
import {
  listReport,
  listSummaryColumns,
  pairedReport,
  readOnly,
  standardDefinition,
  standardGroup,
  standardLookup,
} from "./common";
import type { DictionaryDefinition, LookupDef } from "./types";

const baseHistory = [
  { key: "mnemonic", label: "Mnemonic" },
  { key: "active", label: "Active", kind: "yesno" as const },
  { key: "name", label: "Name" },
  { key: "source", label: "Source" },
];

/** Facility grid of the centred customer screens (APGAR Score, Hold Reason). */
const facilityGrid = {
  attribute: "facilities",
  columns: [{ label: "Facility", width: 1 }],
  rows: 5,
  maxWidth: 558,
  selectable: true,
  gap: 8,
};

export const apgarScore = standardDefinition({
  slug: "apgar-score",
  reportViewLabel: "Summary View",
  title: "APGAR Score Dictionary",
  reportLabel: "APGAR Score",
  facilities: true,
  hideTabStrip: true,
  formWidth: 716,
  keyBoxWidth: 237,
  keyInputWidth: 92,
  groups: [{ ...standardGroup, labelWidth: 89, valueWidth: 627 }],
  grids: [facilityGrid],
  history: {
    records: ["Main", "Facilities", "Identifiers"],
    columns: [...baseHistory, { key: "facility", label: "Facility" }, { key: "identifier", label: "Identifier" }],
  },
});

/** Sections of a file format; only Main's layout has been captured (the others open empty). */
const fileFormatTabs = [
  { id: "main", label: "Main" },
  ...["Patient Class", "Fields", "Checks", "Billing Info", "Administrative", "Clinical"].map((label) => ({
    id: label.toLowerCase().replace(/ /g, "-"),
    label,
    form: { groups: [] },
  })),
];

export const fileFormat = standardDefinition({
  slug: "file-format",
  reportViewLabel: "Summary View",
  title: "ABS File Format Dictionary",
  reportLabel: "File Format",
  facilities: true,
  summaryAction: true,
  tabs: fileFormatTabs,
  formWidth: 832,
  keyBoxWidth: 447,
  keyInputWidth: 323,
  groups: [
    {
      id: "main",
      labelWidth: 82,
      valueWidth: 572,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno" },
        { key: "name", label: "Name" },
      ],
    },
    {
      id: "program",
      labelWidth: 210,
      valueWidth: 404,
      gap: 5,
      fields: [
        { key: "file_program", label: "File Program" },
        { key: "program_type", label: "Program Type" },
        { key: "period_or_month", label: "Period or Month" },
        { key: "num_period_month", label: "Num Period/Month" },
        {
          key: "allow_period_month_override",
          label: "Allow Period/Month Override",
          kind: "yesno",
        },
      ],
    },
    {
      id: "outbox",
      labelWidth: 146,
      valueWidth: 486,
      gap: 5,
      fields: [{ key: "outbox_connection", label: "Outbox Connection" }],
    },
    {
      id: "field-maps",
      labelWidth: 176,
      valueWidth: 486,
      gap: 5,
      fields: [
        { key: "max_fatal_errors", label: "Max Fatal Errors" },
        { key: "primary_field_map_type", label: "Primary Field Map Type" },
        { key: "alt_field_map_type", label: "Alt Field Map Type" },
      ],
    },
  ],
  grids: [
    {
      attribute: "sort_fields",
      columns: [
        { label: "Sort Order", width: 168 },
        { label: "Sort Field", width: 664 },
      ],
      rows: 3,
      maxWidth: 832,
      gap: 6,
    },
    {
      attribute: "facilities",
      columns: [
        { label: "Facility", width: 494 },
        { label: "Active", width: 162 },
      ],
      rows: 3,
      maxWidth: 674,
      gap: 8,
      selectable: true,
    },
  ],
  lookup: { ...standardLookup, defaultStatus: "active" },
  history: { records: ["Main", "Facilities"], columns: baseHistory },
});

/** Type column of the Color Scheme lookup and report (the entry category). */
const colorSchemeLookup: LookupDef = {
  ...standardLookup,
  columns: ["mnemonic", "active", "name", "category"],
  nameColumns: ["name", "active", "mnemonic", "category"],
  columnWidths: { mnemonic: "112px", active: "50px", name: "236px", category: "130px" },
  nameColumnWidths: {
    name: "236px",
    active: "50px",
    mnemonic: "112px",
    category: "130px",
  },
  categoryLabel: "Type",
  defaultSort: "name",
  defaultStatus: "active",
};

const colorSchemeColumns = [
  { key: "mnemonic", label: "Mnemonic", width: 2 },
  { key: "name", label: "Name", width: 5 },
  { key: "active", label: "Active", kind: "yesno" as const, width: 1 },
  { key: "category", label: "Type", width: 3 },
];

/** Color Scheme: the fields a scheme colours, and the colour rules of the picked field. */
export const colorScheme = standardDefinition({
  slug: "color-scheme",
  reportNeedsEntry: true,
  title: "Color Scheme Dictionary",
  himDept: true,
  reportLabel: "Color Scheme",
  hideTabStrip: true,
  keyBoxWidth: 397,
  keyInputWidth: 250,
  groups: [
    readOnly({
      id: "main",
      labelWidth: 170,
      valueWidth: 498,
      gap: 8,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno" },
        { key: "name", label: "Name" },
        { key: "category", label: "Type" },
      ],
    }),
  ],
  grids: [
    {
      attribute: "fields",
      columns: [{ label: "Field", width: 1 }],
      rows: 9,
      maxWidth: 440,
      gap: 14,
      selectable: true,
    },
    {
      attribute: "rules",
      linkedTo: { attribute: "fields", column: 0 },
      firstRowCurrent: true,
      columns: [
        { label: "Evaluate For Color", width: 254, index: 1 },
        { label: "Evaluate Modifier", width: 250, index: 2 },
        { label: "Operator", width: 370, index: 3 },
        { label: "Value One", width: 160, index: 4 },
        { label: "Value Two", width: 160, index: 5 },
        { label: "Fg Style", width: 96, index: 6, swatch: true },
        { label: "Bkg Style", width: 100, index: 7, swatch: true },
      ],
      rows: 5,
      indent: 27,
      maxWidth: 1405,
      gap: 8,
    },
  ],
  lookup: colorSchemeLookup,
  report: {
    ...pairedReport("Color Scheme", "color-scheme", { facilities: false }),
    columns: {
      Summary: colorSchemeColumns,
      Detail: [...colorSchemeColumns, { key: "fields", label: "Field", kind: "list", width: 4 }],
    },
  },
  history: {
    records: ["Main", "Fields"],
    columns: [...baseHistory, { key: "category", label: "Type" }],
  },
});

/** ABS Form: the abstract forms and the facilities each is used at (Main | Facility). */
export const absForm = standardDefinition({
  slug: "form",
  title: "ABS Form Dictionary",
  reportLabel: "Form",
  facilities: true,
  tabs: [
    { id: "main", label: "Main" },
    { id: "facility", label: "Facility" },
  ],
  formWidth: 990,
  keyBoxWidth: 406,
  keyInputWidth: 333,
  groups: [
    {
      id: "main",
      labelWidth: 250,
      valueWidth: 486,
      gap: 8,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno" },
        { key: "name", label: "Name" },
      ],
    },
  ],
  grids: [
    {
      attribute: "facilities",
      columns: [
        { label: "Facility", width: 496 },
        { label: "Active", width: 494 },
      ],
      rows: 3,
      maxWidth: 990,
      gap: 6,
      selectable: true,
    },
  ],
  lookup: {
    ...standardLookup,
    columns: ["mnemonic", "active", "name"],
    nameColumns: ["name", "active", "mnemonic"],
    nameColumnWidths: { name: "200px", active: "60px", mnemonic: "170px" },
    defaultSort: "name",
    defaultStatus: "active",
  },
  history: { records: ["Main", "Facilities"], columns: baseHistory },
});

export const holdReason = standardDefinition({
  slug: "hold-reason",
  reportViewLabel: "Summary View",
  title: "Hold Reason Dictionary",
  reportLabel: "Hold Reason",
  facilities: true,
  hideTabStrip: true,
  formWidth: 713,
  keyBoxWidth: 408,
  keyInputWidth: 273,
  groups: [
    {
      ...standardGroup,
      labelWidth: 90,
      valueWidth: 623,
      fields: standardGroup.fields.filter((f) => f.key !== "source"),
    },
  ],
  grids: [facilityGrid],
  lookup: {
    ...standardLookup,
    nameColumns: ["name", "active", "mnemonic"],
    nameColumnWidths: { name: "290px", active: "58px", mnemonic: "112px" },
    defaultSort: "name",
    defaultStatus: "active",
  },
  history: { records: ["Main", "Facilities"], columns: baseHistory },
});

/** MIS ABS Code Edit: centred Code Edit key, definition block and the warning message box. */
export const codeEdit: DictionaryDefinition = {
  slug: "code-edit",
  title: "MIS ABS Code Edit Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 830,
  keyBoxWidth: 490,
  keyInputWidth: 366,
  groups: [
    readOnly({
      id: "main",
      labelWidth: 110,
      valueWidth: 720,
      gap: 4,
      fields: [
        ...standardGroup.fields,
        { key: "code_type", label: "Code Type" },
        { key: "criteria_type", label: "Criteria Type" },
      ],
    }),
  ],
  grids: [
    {
      attribute: "warning_message",
      columns: [{ label: "Code Edit Warning Message", width: 1 }],
      boldHeader: true,
      rows: 1,
      maxWidth: 300,
      indent: 8,
      gap: 16,
    },
  ],
  lookup: {
    ...standardLookup,
    columns: ["mnemonic", "name"],
    nameColumns: ["name", "mnemonic"],
    columnWidths: { mnemonic: "228px", name: "384px" },
    nameColumnWidths: { name: "262px", mnemonic: "220px" },
    defaultSort: "mnemonic",
    statusFilter: false,
    defaultStatus: "active",
  },
  history: {
    records: ["Main"],
    columns: [
      ...baseHistory,
      { key: "code_type", label: "Code Type" },
      { key: "criteria_type", label: "Criteria Type" },
    ],
  },
  report: {
    layout: "wide",
    items: listReport("Code Edit", "code-edit", { rowTools: true, listWidth: 375 }),
    columns: {
      Summary: listSummaryColumns,
      Detail: [
        ...listSummaryColumns,
        { key: "code_type", label: "Code Type", width: 2 },
        { key: "criteria_type", label: "Criteria Type", width: 2 },
      ],
    },
  },
};
