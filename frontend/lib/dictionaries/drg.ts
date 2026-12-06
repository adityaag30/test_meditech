/** DRG dictionaries: DRG Cost Weight and LOS, DRG Reimbursement Rate, Non-CMS DRG, Grouper, Grouper Version. */
import { formatRadio, includeRadio, standardGroup, yesNoAllRadio } from "./common";
import type { DictionaryDefinition, FieldGroupDef, HistoryColumn, LookupDef, ReportColumn, ReportItem } from "./types";

const readOnly = (group: FieldGroupDef): FieldGroupDef => ({
  ...group,
  fields: group.fields.map((f) => ({ ...f, editable: false })),
});

/** ABS Financial Class Lookup: Mnemonic / Name, or Name / Active / Mnemonic when sorted by Name. */
export const absFinancialClassLookup: LookupDef = {
  columns: ["mnemonic", "name"],
  nameColumns: ["name", "active", "mnemonic"],
  columnWidths: { mnemonic: "80px", name: "250px", active: "58px" },
  sortOptions: ["identifier", "mnemonic", "name"],
  defaultSort: "mnemonic",
  statusFilter: false,
  defaultStatus: "both",
};

/** CMS DRG lookup (single: Mnemonic / Active / Name with Active filter; lists: Mnemonic / Name). */
const drgLookup: LookupDef = {
  columns: ["mnemonic", "active", "name"],
  multiColumns: ["mnemonic", "name"],
  columnWidths: { mnemonic: "84px", name: "640px" },
  sortOptions: ["identifier", "mnemonic", "name", "any_word"],
  defaultSort: "mnemonic",
  statusFilter: true,
  defaultStatus: "active",
  width: 1187,
  height: 840,
};

const summaryColumns = (keyLabel: string): ReportColumn[] => [
  { key: "mnemonic", label: keyLabel, width: 2 },
  { key: "name", label: "Name", width: 6 },
  { key: "active", label: "Active", kind: "yesno", width: 1 },
];

const listReport = (
  label: string,
  dictionary: string,
  includeDefault: string,
  extra: ReportItem[] = [],
  size: { listWidth?: number; rangeInputWidth?: number } = {},
): ReportItem[] => [
  ...extra,
  {
    kind: "radios",
    groups: [includeRadio("include", "Include", includeDefault), yesNoAllRadio("active", "Active", "yes")],
  },
  {
    kind: "entryList",
    key: "entries",
    label,
    dictionary,
    includeKey: "include",
    rowTools: true,
    ...size,
  },
  { kind: "radios", groups: [formatRadio] },
];

const mainHistory = (keyLabel: string): HistoryColumn[] => [
  { key: "mnemonic", label: keyLabel },
  { key: "active", label: "Active", kind: "yesno" },
];

export const drgCostWeightLos: DictionaryDefinition = {
  slug: "drg-cost-weight-los",
  title: "DRG Cost Weight and LOS Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  versionCodeSet: false,
  wideBoxes: true,
  keyShowsName: true,
  qualifier: {
    label: "ABS Financial Class",
    dictionary: "abs-financial-class",
    changeLabel: "Change Abs Financial Class",
    changeOnRecordOnly: true,
  },
  datedValues: {
    attribute: "data",
    qualifierColumn: 0,
    dateColumn: 1,
    dateLookupTitle: "Effective Date for ABS Financial Class of {qualifier}",
    dateHeader: "Effective Date",
    layout: "compare",
    values: [
      { label: "Cost Weight", column: 2 },
      { label: "Std Length of Stay Arithmetic", column: 3 },
      { label: "Std Length of Stay Geometric", column: 4 },
      { label: "Short Stay Outlier Threshold", column: 5 },
      { label: "IPPS Comparable Threshold", column: 6 },
    ],
  },
  groups: [],
  lookup: drgLookup,
  history: {
    records: ["Main", "Data", "Purge"],
    columns: mainHistory("Mnemonic"),
    mainRecordOnly: true,
    sections: {
      Data: {
        instanceColumns: ["AbsFinClass", "EffDate"],
        who: true,
        columns: [
          { key: "cost_weight", label: "Cost Weight" },
          { key: "alos", label: "Std Length of Stay Arithmetic" },
          { key: "glos", label: "Std Length of Stay Geometric" },
          { key: "sso", label: "5/6th Geometric Avg LOS" },
          { key: "ipps", label: "IPPS Comparable Threshold" },
        ],
      },
    },
  },
  report: {
    layout: "wide",
    items: [
      { kind: "version", editable: true },
      { kind: "dates" },
      {
        kind: "radios",
        groups: [includeRadio("list:data", "Include", "all"), yesNoAllRadio("fc_active", "Active", "yes")],
      },
      {
        kind: "entryList",
        key: "list:data",
        label: "ABS Financial Class",
        dictionary: "abs-financial-class",
        includeKey: "list:data",
        rowTools: true,
        showNames: true,
        wideList: true,
      },
      {
        kind: "radios",
        groups: [includeRadio("include", "Include", "all"), yesNoAllRadio("active", "Active", "yes")],
      },
      {
        kind: "entryList",
        key: "entries",
        label: "Diagnostic Related Group",
        dictionary: "drg-cost-weight-los",
        includeKey: "include",
        rowTools: true,
        wideList: true,
      },
      { kind: "radios", groups: [formatRadio] },
    ],
    columns: {
      Summary: [
        { key: "mnemonic", label: "DRG", width: 1 },
        { key: "name", label: "Name", width: 6 },
      ],
      Detail: [
        { key: "mnemonic", label: "DRG", width: 1 },
        { key: "name", label: "Name", width: 4 },
        {
          key: "data",
          label: "Class  Eff Date  Cost Wt  ALOS  GLOS",
          kind: "rows",
          width: 5,
        },
      ],
    },
  },
};

export const drgReimbursementRate: DictionaryDefinition = {
  slug: "drg-reimbursement-rate",
  title: "DRG Reimbursement Rate Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 714,
  keyBoxWidth: 714,
  keyRequired: true,
  keyShowsNameValue: true,
  datedValues: {
    attribute: "rates",
    joinKey: true,
    dateColumn: 0,
    dateLookupTitle: "DRG Reimbursement Rate Lookup",
    dateHeader: "Date",
    layout: "rate",
    values: [{ label: "Standard Rate", column: 1 }],
    required: true,
  },
  groups: [],
  lookup: {
    ...absFinancialClassLookup,
    columns: ["name", "mnemonic"],
    nameColumns: ["name", "mnemonic"],
    defaultSort: "name",
  },
  history: {
    records: ["Main", "Rates"],
    columns: [...mainHistory("Mnemonic"), { key: "name", label: "Name" }],
    mainRecordOnly: true,
    sections: {
      Rates: {
        instanceColumns: ["EffDate"],
        who: true,
        columns: [{ key: "standard_rate", label: "Standard Rate" }],
      },
    },
  },
  report: {
    layout: "wide",
    items: [
      { kind: "dates" },
      {
        kind: "radios",
        groups: [includeRadio("include", "Include", "all"), yesNoAllRadio("active", "Active", "yes")],
      },
      {
        kind: "entryList",
        key: "entries",
        label: "ABS Financial Class",
        dictionary: "drg-reimbursement-rate",
        includeKey: "include",
        rowTools: true,
        showNames: true,
        wideList: true,
      },
      { kind: "radios", groups: [formatRadio] },
    ],
    columns: {
      Summary: summaryColumns("Mnemonic"),
      Detail: [
        { key: "mnemonic", label: "Mnemonic", width: 1 },
        { key: "name", label: "Name", width: 3 },
        { key: "rates", label: "Eff Date  Standard Rate", kind: "rows", width: 3 },
        { key: "facility_rates", label: "Facility Rates", kind: "rows", width: 3 },
      ],
    },
  },
};

export const nonCmsDrg: DictionaryDefinition = {
  slug: "non-cms-drg",
  title: "Non-CMS Diagnostic Related Group Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  versionCodeSet: false,
  qualifier: {
    label: "Grouper Name",
    dictionary: "grouper",
    changeLabel: "Change Grouper",
  },
  groups: [
    readOnly({
      ...standardGroup,
      labelWidth: 250,
      valueWidth: 900,
      gap: 12,
      fields: standardGroup.fields.slice(0, 3),
    }),
    {
      id: "classification",
      labelWidth: 250,
      valueWidth: 900,
      gap: 8,
      fields: [
        { key: "mdc", label: "Major Diagnostic Category" },
        { key: "drg_class", label: "Class" },
        { key: "source", label: "Source" },
      ],
    },
  ],
  lookup: { ...drgLookup, multiColumns: ["mnemonic", "name"] },
  history: {
    records: ["Main"],
    columns: [...mainHistory("Mnemonic"), { key: "name", label: "Name" }],
  },
  report: {
    layout: "wide",
    items: listReport("Non-CMS Diagnostic Related Group", "non-cms-drg", "all", [
      { kind: "version" },
      { kind: "qualifier" },
    ], { rangeInputWidth: 90 }),
    columns: {
      Summary: summaryColumns("Mnemonic"),
      Detail: [...summaryColumns("Mnemonic"), { key: "mdc", label: "MDC", width: 1 }],
    },
  },
};

export const grouper: DictionaryDefinition = {
  slug: "grouper",
  title: "Grouper Dictionary",
  himDept: true,
  tabs: [
    { id: "main", label: "Main" },
    { id: "payer", label: "Payer Specific Info", disabled: true },
  ],
  formInset: [250, 126],
  keyBoxWidth: 584,
  groups: [
    readOnly({ ...standardGroup, labelWidth: 263, valueWidth: 513 }),
    {
      id: "payer",
      labelWidth: 263,
      valueWidth: 513,
      gap: 6,
      fields: [{ key: "payer", label: "3M Payer" }],
    },
    {
      id: "medicare",
      labelWidth: 263,
      valueWidth: 513,
      gap: 6,
      fields: [{ key: "medicare_grouper", label: "Medicare Grouper" }],
    },
  ],
  grids: [
    {
      attribute: "facility_programs",
      columns: [
        { label: "Facility", width: 525 },
        { label: "Program", width: 507 },
        { label: "Active", width: 170 },
      ],
      rows: 3,
      maxWidth: 1215,
      firstRowCurrent: true,
    },
    {
      attribute: "drg_related_data",
      columns: [
        { label: "DRG Related Data", width: 490 },
        { label: "HL7 Segment and Field", width: 266 },
      ],
      rows: 3,
      maxWidth: 756,
      indent: 22,
    },
  ],
  lookup: {
    columns: ["mnemonic", "name", { attr: "payer", label: "Payer", width: "90px" }],
    nameColumns: ["name", "mnemonic", { attr: "payer", label: "Payer", width: "90px" }],
    columnWidths: { mnemonic: "214px", name: "345px" },
    sortOptions: ["identifier", "mnemonic", "name"],
    defaultSort: "name",
    statusFilter: false,
    defaultStatus: "both",
  },
  history: {
    records: ["Main"],
    columns: [
      ...mainHistory("Mnemonic"),
      { key: "name", label: "Name" },
      { key: "source", label: "Source" },
      { key: "payer", label: "3M Payer" },
    ],
  },
  report: {
    layout: "wide",
    items: listReport("Grouper Name", "grouper", "all", [], { listWidth: 425 }),
    columns: {
      Summary: summaryColumns("Mnemonic"),
      Detail: [...summaryColumns("Mnemonic"), { key: "payer", label: "3M Payer", width: 1 }],
    },
  },
};

const versionColumns = [
  {
    attr: "effective_date",
    label: "Effective Date",
    width: "132px",
    kind: "date" as const,
  },
  { attr: "code_set", label: "Code Set", width: "86px" },
];

export const grouperVersion: DictionaryDefinition = {
  slug: "grouper-version",
  title: "Grouper Version Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 595,
  keyBoxWidth: 415,
  groups: [
    readOnly({
      ...standardGroup,
      labelWidth: 85,
      valueWidth: 508,
      gap: 4,
      fields: standardGroup.fields.slice(0, 3),
    }),
    {
      id: "code-set",
      labelWidth: 78,
      valueWidth: 340,
      gap: 10,
      fields: [{ key: "code_set", label: "Code Set" }],
    },
    {
      id: "effective",
      labelWidth: 113,
      valueWidth: 425,
      gap: 10,
      fields: [{ key: "effective_date", label: "Effective Date", kind: "date" }],
    },
  ],
  lookup: {
    columns: ["mnemonic", "active", "name", ...versionColumns],
    multiColumns: ["mnemonic", "name", ...versionColumns],
    columnWidths: { mnemonic: "92px", name: "124px" },
    sortOptions: ["identifier", "mnemonic", "name"],
    defaultSort: "mnemonic",
    statusFilter: true,
    defaultStatus: "active",
  },
  history: {
    records: ["Main", "Identifiers", "Flags", "Gems", "DictDownloadFileVersion"],
    columns: [
      ...mainHistory("Mnemonic"),
      { key: "name", label: "Name" },
      { key: "diagnosis_code_set", label: "Diagnosis Code Set" },
      { key: "procedure_code_set", label: "Procedure Code Set" },
      { key: "effective_date", label: "Effective Date" },
      { key: "code_set", label: "Code Set" },
    ],
    mainRecordOnly: true,
    sections: {
      DictDownloadFileVersion: {
        transactions: true,
        instanceColumns: ["Release Client PC", "File"],
        columns: [{ key: "file_current_version", label: "File Current Version" }],
      },
    },
  },
  report: {
    layout: "wide",
    items: listReport("Grouper Version", "grouper-version", "selected"),
    columns: {
      Summary: summaryColumns("Mnemonic"),
      Detail: [
        ...summaryColumns("Mnemonic"),
        { key: "effective_date", label: "Effective Date", kind: "date", width: 2 },
      ],
    },
  },
};

/** Lookup layouts of dictionaries that are only looked up from other screens. */
export const lookupOnly: Record<string, LookupDef> = {
  "abs-financial-class": absFinancialClassLookup,
};
