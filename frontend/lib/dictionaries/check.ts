/**
 * Check and Claim Data Set: abstracting edit dictionaries drawn as framed panels with plain labels.
 * Widths are CSS px at 1920 (s3 frames × 1.05).
 */
import { standardDefinition, standardLookup } from "./common";
import type { DictionaryDefinition } from "./types";

const checkHistoryColumns = [
  { key: "mnemonic", label: "Mnemonic" },
  { key: "active", label: "Active", kind: "yesno" as const },
  { key: "name", label: "Name" },
  { key: "source", label: "Source" },
  {
    key: "applies_to_all_programs",
    label: "Applies to All Programs",
    kind: "yesno" as const,
  },
  { key: "restrict_field_level", label: "RestrictFieldLevel", kind: "yesno" as const },
  { key: "file_only", label: "FileOnly", kind: "yesno" as const },
  { key: "restrict_all_edits", label: "RestrictAllEdits", kind: "yesno" as const },
];

const checkLevel = (key: string, label: string, emptyOnly = false) => ({
  key: `level_${key}`,
  label,
  kind: "yesno" as const,
  editable: true,
  emptyOnly,
});

export const check: DictionaryDefinition = {
  ...standardDefinition({
    slug: "check",
    title: "Check Dictionary",
    reportLabel: "Check",
    history: {
      records: ["Main", "StateProvince", "EffectiveDates", "Programs", "CheckLevels"],
      columns: checkHistoryColumns,
    },
  }),
  formWidth: 1250,
  tabs: [
    { id: "main", label: "Main" },
    {
      id: "standard",
      label: "Standard Instructions",
      richText: { attribute: "standard_instructions" },
    },
    {
      id: "customer",
      label: "Customer Instructions",
      richText: { attribute: "customer_instructions", editable: true },
    },
    {
      id: "state",
      label: "State Subm Fields",
      grid: {
        attribute: "state_subm_fields",
        columns: [
          { label: "Field Label", width: 2 },
          { label: "Field Type", width: 1 },
        ],
        rows: 5,
        plainHeader: true,
        gap: 0,
      },
    },
  ],
  groups: [
    {
      id: "identity",
      plain: true,
      labelWidth: 155,
      valueWidth: 1071,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno", editable: true, required: true },
        { key: "name", label: "Name", editable: true, required: true },
        { key: "source", label: "Source" },
        { key: "reg_type_class", label: "Reg Type Class" },
      ],
    },
    {
      id: "levels",
      title: "Check Level",
      variant: "checklist",
      labelWidth: 0,
      valueWidth: 150,
      fields: [
        checkLevel("field", "Field", true),
        checkLevel("screen", "Screen"),
        checkLevel("final", "Final"),
        checkLevel("file", "File"),
        checkLevel("encoder", "Encoder"),
      ],
    },
    {
      id: "fail",
      plain: true,
      indent: 40,
      labelWidth: 108,
      valueWidth: 1078,
      fields: [
        { key: "fail_action", label: "Fail Action", editable: true, required: true },
        { key: "fail_message", label: "Fail Message", editable: true, required: true },
      ],
    },
    {
      id: "programs",
      plain: true,
      labelWidth: 200,
      valueWidth: 186,
      fields: [
        {
          key: "applies_to_all_programs",
          label: "Applies to All Programs",
          kind: "yesno",
          editable: true,
          required: true,
        },
      ],
    },
  ],
  grids: [
    {
      attribute: "states",
      columns: [{ label: "State", width: 1 }],
      rows: 3,
      maxWidth: 748,
      plainHeader: true,
      gap: 0,
    },
    {
      attribute: "effective_dates",
      columns: [
        { label: "From Effective Date", width: 1 },
        { label: "Thru Effective Date", width: 1 },
      ],
      rows: 3,
      maxWidth: 577,
      plainHeader: true,
      rowTools: true,
      currentFirst: true,
      gap: 0,
    },
    {
      attribute: "applicable_programs",
      columns: [{ label: "Applicable Programs", width: 1 }],
      rows: 4,
      maxWidth: 927,
      indent: 52,
      plainHeader: true,
      gap: 0,
    },
  ],
  panels: [
    { items: ["key"] },
    { items: ["identity", "grid:states"] },
    { items: ["levels", "grid:effective_dates", "fail"] },
    { items: ["programs", "grid:applicable_programs"] },
  ],
};

export const claimDataSet: DictionaryDefinition = {
  ...standardDefinition({
    slug: "claim-data-set",
    title: "Claim Data Set Dictionary",
    reportLabel: "Claim Data Set",
    hideTabStrip: true,
    keyInputWidth: 274,
    history: {
      records: ["Main", "DataValues", "DataValueRanges"],
      columns: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno" },
        { key: "name", label: "Name" },
        { key: "type", label: "Type" },
      ],
    },
    lookup: {
      ...standardLookup,
      columns: ["mnemonic", "active", "name", "category"],
      nameColumns: ["name", "active", "mnemonic", "category"],
      columnWidths: { mnemonic: "120px", category: "48px" },
      nameColumnWidths: {
        name: "228px",
        active: "58px",
        mnemonic: "112px",
        category: "48px",
      },
      categoryLabel: "Type",
      sortOptions: ["identifier", "mnemonic", "name", "category"],
      sortLabels: { category: "Type" },
      defaultSort: "name",
      defaultStatus: "active",
    },
  }),
  formWidth: 1120,
  groups: [
    {
      id: "identity",
      plain: true,
      labelWidth: 92,
      valueWidth: 632,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno", editable: true, required: true },
        { key: "name", label: "Name", editable: true, required: true },
      ],
    },
    {
      id: "type",
      plain: true,
      labelWidth: 125,
      valueWidth: 455,
      fields: [
        { key: "type", label: "Type", required: true },
        { key: "use_dictionary", label: "Use Dictionary", editable: true },
        { key: "panel_code", label: "Panel Code", editable: true, required: true },
      ],
    },
  ],
  grids: [
    {
      attribute: "data_values",
      columns: [{ label: "Data Values", width: 1 }],
      rows: 5,
      plainHeader: true,
      rowTools: true,
      currentFirst: true,
      gap: 0,
    },
    {
      attribute: "data_value_ranges",
      title: "Data Value Ranges",
      columns: [
        { label: "From", width: 1 },
        { label: "Thru", width: 1 },
      ],
      rows: 5,
      maxWidth: 942,
      plainHeader: true,
      gap: 0,
    },
  ],
  panels: [
    { items: ["key", "identity"], maxWidth: 755 },
    { items: ["type"], maxWidth: 755 },
    { items: ["grid:data_values"] },
    { items: ["grid:data_value_ranges"] },
  ],
};
