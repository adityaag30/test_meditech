/** Field Map Type and Field Map dictionaries, and the Problem Lookup a field map's values come from. */
import { compactReport, standardDefinition, standardLookup } from "./common";
import type { DictionaryDefinition, FieldDef, GridLookupDef, LookupDef } from "./types";

/** Lookup of the field map types: Name | Active | Mnemonic under the Name key it opens on. */
const fieldMapTypeLookup: LookupDef = {
  ...standardLookup,
  columns: ["mnemonic", "active", "name"],
  nameColumns: ["name", "active", "mnemonic"],
  columnWidths: { mnemonic: "180px", active: "58px", name: "192px" },
  nameColumnWidths: { name: "192px", active: "58px", mnemonic: "180px" },
  defaultSort: "name",
  defaultStatus: "active",
};

export const fieldMapType = standardDefinition({
  slug: "field-map-type",
  title: "Field Map Type Dictionary",
  himDept: true,
  reportLabel: "Field Map Type",
  hideTabStrip: true,
  formWidth: 567,
  keyBoxWidth: 527,
  keyInputWidth: 388,
  groups: [
    {
      id: "main",
      labelWidth: 82,
      valueWidth: 485,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno" },
        { key: "name", label: "Name" },
      ],
    },
    {
      id: "settings",
      labelWidth: 250,
      valueWidth: 10,
      gap: 7,
      fields: [
        { key: "source", label: "Source" },
        {
          key: "allow_multiple_maps",
          label: "Allow Multiple Maps per Dictionary",
          kind: "yesno",
        },
      ],
    },
  ],
  lookup: fieldMapTypeLookup,
  extraActions: [{ id: "initialize", label: "Initialize" }],
  history: {
    records: ["Main", "Identifiers"],
    columns: [
      { key: "mnemonic", label: "Mnemonic" },
      { key: "active", label: "Active", kind: "yesno" },
      { key: "name", label: "Name" },
      {
        key: "allow_multiple_maps",
        label: "Allow Multiple Maps per Dictionary",
        kind: "yesno",
      },
      { key: "source", label: "Source" },
    ],
  },
});

/** "Problem Lookup" over MIS Patient Problem (the From Dictionary of surgical-history maps). */
const problemLookup: LookupDef = {
  columns: ["mnemonic", "name"],
  nameColumns: ["name", "mnemonic"],
  columnWidths: { mnemonic: "170px", name: "360px" },
  nameColumnWidths: { name: "360px", mnemonic: "170px" },
  sortOptions: ["name"],
  defaultSort: "name",
  statusFilter: false,
  defaultStatus: "active",
  searchLabel: "Search For",
  searchRequired: true,
  hidePanel: true,
  inactiveButtons: ["View Hierarchy"],
};

/** Lookup-only dictionaries of this area (no screen of their own). */
export const fieldMapLookups: Record<string, LookupDef> = {
  "patient-problem": problemLookup,
};

/** Over a Field Map record the type lookup lists Name | Mnemonic without the Active keys. */
const typeCellLookup: GridLookupDef = {
  dictionary: "field-map-type",
  lookup: {
    columns: ["name", "mnemonic"],
    nameColumns: ["name", "mnemonic"],
    nameColumnWidths: { name: "215px", mnemonic: "215px" },
    statusFilter: false,
  },
};
const problemCell: GridLookupDef = { dictionary: "patient-problem" };

const editable = (field: FieldDef): FieldDef => ({ ...field, editable: true });

export const fieldMap: DictionaryDefinition = {
  slug: "field-map",
  title: "Field Map Dictionary",
  himDept: true,
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  keyInputWidth: 420,
  groups: [
    {
      id: "main",
      labelWidth: 96,
      valueWidth: 580,
      plain: true,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        editable({ key: "active", label: "Active", kind: "yesno", required: true }),
        editable({ key: "name", label: "Name", required: true }),
      ],
    },
    {
      id: "settings",
      labelWidth: 150,
      valueWidth: 412,
      plain: true,
      fields: [
        editable({
          key: "allow_reverse_map",
          label: "Allow Reverse Map",
          kind: "yesno",
          required: true,
        }),
        { key: "from_dictionary", label: "From Dictionary" },
        editable({ key: "to_dictionary", label: "To Dictionary" }),
        editable({ key: "maximum_length", label: "Maximum Length" }),
      ],
    },
    {
      id: "other",
      labelWidth: 224,
      valueWidth: 806,
      plain: true,
      fields: [
        editable({
          key: "for_other_data_values",
          label: "For Other Data Values",
          options: ["Use Default Value", "Return Original Value"],
          radios: "horizontal",
        }),
        editable({ key: "other_data_default_value", label: "Other Data Default Value" }),
        editable({ key: "no_data_value_use", label: "If There Is No Data Value Use" }),
      ],
    },
  ],
  grids: [
    {
      attribute: "types",
      columns: [{ label: "Type", width: 1, lookup: typeCellLookup }],
      rows: 5,
      maxWidth: 512,
      gap: 0,
      plainHeader: true,
      rowTools: true,
      editable: true,
    },
    {
      attribute: "values",
      columns: [
        { label: "If Data Value in File Is", width: 1, lookup: problemCell },
        { label: "* Use This Value", width: 1 },
      ],
      rows: 5,
      gap: 0,
      plainHeader: true,
      editable: true,
    },
    {
      attribute: "ranges",
      title: "If Data Value is in the Range",
      columns: [
        { label: "From", width: 1, lookup: problemCell },
        { label: "Thru", width: 1, lookup: problemCell },
        { label: "Use This Value", width: 1.17 },
      ],
      rows: 5,
      gap: 0,
      plainHeader: true,
      rowTools: true,
      editable: true,
    },
  ],
  panels: [
    { items: ["key", "main"], maxWidth: 690 },
    { items: ["settings", "grid:types"], row: true, boxed: true, maxWidth: 1215 },
    { items: ["grid:values"], maxWidth: 1350 },
    { items: ["grid:ranges"], maxWidth: 1350 },
    { items: ["other"], maxWidth: 1350 },
  ],
  lookup: {
    ...standardLookup,
    columns: ["mnemonic", "active", "name"],
    nameColumns: ["name", "active", "mnemonic"],
    columnWidths: { mnemonic: "150px", active: "50px", name: "230px" },
    nameColumnWidths: { name: "230px", active: "50px", mnemonic: "150px" },
    defaultSort: "name",
    defaultStatus: "active",
  },
  history: {
    records: ["Main"],
    columns: [
      { key: "mnemonic", label: "Mnemonic" },
      { key: "active", label: "Active", kind: "yesno" },
      { key: "name", label: "Name" },
      { key: "allow_reverse_map", label: "Allow Reverse Map", kind: "yesno" },
      { key: "from_dictionary", label: "From Dictionary" },
      { key: "types", label: "Type", kind: "rows" },
      { key: "values", label: "Values", kind: "rows" },
    ],
  },
  report: compactReport("Field Map", "field-map", { facilities: false }),
};
