/**
 * Risk-adjustment and wage-area dictionaries: HCC/RxHCC Version, Hierarchical Condition Category
 * (CMS-HCC), Drug Hierarchical Condition Category (RxHCC), ICD Diagnosis Mapping to HCC and MSA/CBSA
 * Code. Sizes: s2 frames × 1.06.
 */
import {
  activeLookup,
  codeHistory,
  listReport,
  listSummaryColumns,
  readOnly,
  standardGroup,
  yesNoAllRadio,
} from "./common";
import type { DictionaryDefinition, FieldGroupDef, RecordGridDef } from "./types";

const mnemonicActiveName = standardGroup.fields.slice(0, 3);

export const hccRxhccVersion: DictionaryDefinition = {
  slug: "hcc-rxhcc-version",
  title: "HCC/RxHCC Version Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 993,
  keyBoxWidth: 474,
  keyInputWidth: 273,
  groups: [
    readOnly({
      id: "main",
      labelWidth: 92,
      valueWidth: 544,
      gap: 4,
      fields: mnemonicActiveName,
    }),
    {
      id: "model",
      labelWidth: 235,
      valueWidth: 183,
      gap: 6,
      fields: [
        { key: "effective_date", label: "Effective Date", kind: "date" },
        { key: "model_version", label: "HCC Model Category Version" },
      ],
    },
  ],
  hierarchy: {
    attribute: "hierarchy",
    title: "HCC Hierarchy",
    levels: ["HCC Category", "HCC Parent Code", "HCC Child Code"],
    step: 26,
  },
  lookup: {
    ...activeLookup,
    columnWidths: { mnemonic: "82px", name: "minmax(180px, max-content)" },
  },
  history: {
    records: ["Main", "Hierarchy"],
    columns: [...codeHistory, { key: "effective_date", label: "Effective Date" }],
    mainRecordOnly: true,
  },
  report: {
    layout: "wide",
    items: listReport("HCC/RxHCC Version", "hcc-rxhcc-version"),
    columns: {
      Summary: listSummaryColumns,
      Detail: [
        ...listSummaryColumns,
        { key: "effective_date", label: "Effective Date", kind: "date", width: 2 },
        { key: "model_version", label: "Model Version", width: 2 },
      ],
    },
  },
};

const factorsGrid: RecordGridDef = {
  attribute: "factors",
  title: "Factors",
  columns: [
    { label: "Name", width: 2.7 },
    { label: "Value", width: 1 },
  ],
  rows: 5,
  maxWidth: 1018,
  gap: 8,
};

/** CMS-HCC and RxHCC: Version, the category key, Mnemonic / Active / Name, Source and the Factors grid. */
function categoryDefinition(slug: string, title: string, reportLabel: string | null): DictionaryDefinition {
  const blocks: FieldGroupDef[] = [
    readOnly({
      id: "main",
      labelWidth: 371,
      valueWidth: 895,
      gap: 4,
      fields: mnemonicActiveName,
    }),
    {
      id: "source",
      labelWidth: 371,
      valueWidth: 895,
      gap: 8,
      fields: [{ key: "source", label: "Source" }],
    },
  ];
  return {
    slug,
    title,
    himDept: true,
    tabs: [{ id: "main", label: "Main" }],
    hideTabStrip: true,
    formWidth: 1266,
    versionCodeSet: false,
    versionBoxWidth: 740,
    keyBoxWidth: 568,
    keyInputWidth: 183,
    hideReport: reportLabel === null,
    groups: blocks,
    grids: [factorsGrid],
    lookup: {
      ...activeLookup,
      columnWidths: { mnemonic: "70px", name: "minmax(320px, max-content)" },
    },
    history: {
      records: ["Main", "Factors"],
      columns: [...codeHistory, { key: "source", label: "Source" }],
      mainRecordOnly: true,
    },
    report: {
      layout: "wide",
      items: listReport(reportLabel ?? title, slug, { version: "required" }),
      columns: {
        Summary: listSummaryColumns,
        Detail: [...listSummaryColumns, { key: "factors", label: "Factors", kind: "rows", width: 5 }],
      },
    },
  };
}

export const hcc = categoryDefinition("hcc", "Hierarchical Condition Category (CMS-HCC) Dictionary", null);
export const rxhcc = categoryDefinition(
  "rxhcc",
  "Drug Hierarchical Condition Category Dictionary",
  "Drug Hierarchical Condition Category",
);

const mappingGrid = (attribute: string, label: string, gap: number): RecordGridDef => ({
  attribute,
  columns: [
    { label, width: 265 },
    { label: "Name", width: 1204 },
  ],
  rows: 3,
  gap,
});

export const icdHccMapping: DictionaryDefinition = {
  slug: "icd-hcc-mapping",
  title: "ICD Diagnosis Mapping to Hierarchical Condition Category Dictionary",
  himDept: true,
  summaryAction: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 1560,
  versionLabel: "HCC/RxHCC Version",
  versionCodeSet: false,
  versionBoxWidth: 665,
  keyBoxWidth: 525,
  keyInputWidth: 373,
  groups: [
    readOnly({
      id: "main",
      labelWidth: 281,
      valueWidth: 1258,
      gap: 4,
      fields: standardGroup.fields.slice(1, 3),
    }),
    {
      id: "effective",
      labelWidth: 281,
      valueWidth: 278,
      gap: 8,
      fields: [{ key: "effective_thru", label: "Effective Thru Date", kind: "date" }],
    },
  ],
  grids: [mappingGrid("cms_hccs", "CMS-HCC Code", 4), mappingGrid("rxhccs", "RxHCC Code", 30)],
  lookup: {
    ...activeLookup,
    sortOptions: ["identifier", "mnemonic", "name", "any_word"],
  },
  history: {
    records: ["Main", "CmsHcc", "RxHcc"],
    columns: [...codeHistory, { key: "effective_thru", label: "Effective Thru Date" }],
    mainRecordOnly: true,
  },
  report: {
    layout: "wide",
    items: listReport("ICD Diagnosis", "icd-hcc-mapping", {
      version: "required",
      radios: [yesNoAllRadio("attr:cms_hcc", "CMS-HCC", "all"), yesNoAllRadio("attr:rxhcc", "RxHCC", "all")],
    }),
    columns: {
      Summary: listSummaryColumns,
      Detail: [
        { key: "mnemonic", label: "Mnemonic", width: 2 },
        { key: "name", label: "Name", width: 6 },
        { key: "active", label: "Active", kind: "yesno", width: 1 },
        { key: "cms_hccs", label: "CMS-HCC", kind: "rows", width: 4 },
        { key: "rxhccs", label: "RxHCC", kind: "rows", width: 4 },
      ],
    },
  },
};

export const msaCbsa: DictionaryDefinition = {
  slug: "msa-cbsa",
  title: "MSA/CBSA Code Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 629,
  keyBoxWidth: 443,
  keyInputWidth: 272,
  groups: [
    readOnly({
      id: "main",
      labelWidth: 91,
      valueWidth: 537,
      gap: 4,
      fields: mnemonicActiveName,
    }),
  ],
  grids: [
    {
      attribute: "wage_index",
      columns: [
        { label: "Effective Date", width: 113 },
        { label: "Wage Index", width: 425 },
      ],
      rows: 5,
      maxWidth: 588,
      gap: 8,
    },
  ],
  lookup: {
    ...activeLookup,
    defaultSort: "name",
    columnWidths: { mnemonic: "82px", name: "minmax(260px, max-content)" },
  },
  history: {
    records: ["Main", "WageIndex"],
    columns: codeHistory,
    mainRecordOnly: true,
    sections: {
      WageIndex: {
        instanceColumns: ["Effective Date"],
        who: true,
        columns: [{ key: "wage_index", label: "Wage Index" }],
      },
    },
  },
  report: {
    layout: "wide",
    items: listReport("MSA/CBSA Code", "msa-cbsa"),
    columns: {
      Summary: listSummaryColumns,
      Detail: [...listSummaryColumns, { key: "wage_index", label: "Wage Index", kind: "rows", width: 3 }],
    },
  },
};
