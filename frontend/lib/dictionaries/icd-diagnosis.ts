import { formatRadio, includeRadio, standardGroup, yesNoAllRadio } from "./common";
import type { DictionaryDefinition } from "./types";

export const icdDiagnosis: DictionaryDefinition = {
  slug: "icd-diagnosis",
  title: "ICD Diagnosis Dictionary",
  himDept: true,
  tabs: [
    { id: "main", label: "Main" },
    {
      id: "code-edits",
      label: "Code Edits",
      list: { attribute: "code_edits", header: "Code Edit" },
    },
    { id: "view-pcs-pdpm", label: "View PCS PDPM", disabled: true },
  ],
  groups: [
    {
      ...standardGroup,
      fields: standardGroup.fields.map((f) => ({ ...f, editable: false })),
    },
    {
      id: "descriptor",
      labelWidth: 642,
      valueWidth: 357,
      fields: [
        { key: "descriptor_only", label: "Descriptor Only", kind: "yesno" },
        { key: "descriptor", label: "Descriptor" },
        { key: "confidential", label: "Confidential", kind: "yesno" },
      ],
    },
    {
      id: "poa",
      labelWidth: 278,
      valueWidth: 366,
      fields: [{ key: "exempt_from_poa", label: "Exempt from POA", kind: "yesno" }],
    },
  ],
  lookup: {
    columns: ["mnemonic", "active", "name"],
    dimmedAttr: "descriptor_only",
    multiColumns: ["mnemonic", "name"],
    sortOptions: ["identifier", "mnemonic", "name", "any_word", "component"],
    unavailableSorts: ["component"],
    defaultSort: "mnemonic",
    statusFilter: true,
    defaultStatus: "active",
    selectedItemsLabel: "Selected",
    width: 1172,
    height: 880,
  },
  history: {
    records: ["Main"],
    columns: [
      { key: "mnemonic", label: "Mnemonic" },
      { key: "active", label: "Active", kind: "yesno" },
      { key: "name", label: "Name" },
      { key: "source", label: "Source" },
    ],
  },
  report: {
    layout: "wide",
    items: [
      { kind: "version" },
      {
        kind: "radios",
        groups: [
          includeRadio("include", "Include", "selected"),
          yesNoAllRadio("active", "Active", "yes"),
          yesNoAllRadio("attr:confidential", "Confidential", "all"),
          yesNoAllRadio("attr:exempt_from_poa", "Exempt from POA", "all"),
        ],
      },
      {
        kind: "entryList",
        key: "entries",
        label: "ICD Diagnosis",
        dictionary: "icd-diagnosis",
        includeKey: "include",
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
        category: "DX",
        rowTools: true,
      },
      { kind: "radios", groups: [formatRadio] },
    ],
    columns: {
      Summary: [
        { key: "mnemonic", label: "Mnemonic", width: 2 },
        { key: "name", label: "Name", width: 7 },
        { key: "active", label: "Active", kind: "yesno", width: 1 },
      ],
      Detail: [
        { key: "mnemonic", label: "Mnemonic", width: 2 },
        { key: "name", label: "Name", width: 6 },
        { key: "active", label: "Active", kind: "yesno", width: 1 },
        { key: "descriptor_only", label: "Descr Only", kind: "yesno", width: 1 },
        { key: "confidential", label: "Confid", kind: "yesno", width: 1 },
        { key: "code_edits", label: "Code Edit", kind: "list", width: 3 },
      ],
    },
  },
};
