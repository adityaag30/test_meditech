/** Building blocks shared by dictionary definitions. */
import type {
  DictionaryDefinition,
  FieldDef,
  FieldGroupDef,
  HistoryColumn,
  LookupDef,
  RadioDef,
  ReportColumn,
  ReportDef,
  ReportItem,
} from "./types";

const yesNoAll = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "all", label: "All" },
];
const includeOptions = [
  { value: "all", label: "All" },
  { value: "selected", label: "Selected" },
  { value: "range", label: "Range" },
];

export function yesNoAllRadio(
  key: string,
  label: string,
  def: string,
  orientation: RadioDef["orientation"] = "vertical",
): RadioDef {
  return { key, label, options: yesNoAll, default: def, orientation };
}

export function includeRadio(
  key: string,
  label: string,
  def: string,
  orientation: RadioDef["orientation"] = "vertical",
): RadioDef {
  return { key, label, options: includeOptions, default: def, orientation };
}

export const formatRadio: RadioDef = {
  key: "format",
  label: "Format",
  options: [
    { value: "Summary", label: "Summary" },
    { value: "Detail", label: "Detail" },
  ],
  default: "Summary",
};

/** Mnemonic / Active / Name / Source block (the first block of every record screen). */
export const standardGroup: FieldGroupDef = {
  id: "main",
  labelWidth: 278,
  valueWidth: 1252,
  fields: [
    { key: "mnemonic", label: "Mnemonic" },
    { key: "active", label: "Active", kind: "yesno", editable: true },
    { key: "name", label: "Name", editable: true },
    { key: "source", label: "Source" },
  ],
};

/** The block with every field read-only (code-set dictionaries are not edited). */
export const readOnly = (group: FieldGroupDef): FieldGroupDef => ({
  ...group,
  fields: group.fields.map((f) => ({ ...f, editable: false })),
});

/** Mnemonic / Name / Active columns of a printed Summary. */
export const listSummaryColumns: ReportColumn[] = [
  { key: "mnemonic", label: "Mnemonic", width: 2 },
  { key: "name", label: "Name", width: 6 },
  { key: "active", label: "Active", kind: "yesno", width: 1 },
];

/** Main-record History columns of a code-set dictionary. */
export const codeHistory: HistoryColumn[] = [
  { key: "mnemonic", label: "Mnemonic" },
  { key: "active", label: "Active", kind: "yesno" },
  { key: "name", label: "Name" },
];

/** Lookup of a dictionary with the standard keys and the Active filter. */
export const activeLookup: LookupDef = {
  columns: ["mnemonic", "active", "name"],
  multiColumns: ["mnemonic", "name"],
  sortOptions: ["identifier", "mnemonic", "name"],
  defaultSort: "mnemonic",
  statusFilter: true,
  defaultStatus: "active",
};

/**
 * Include / Active radios (plus `radios` beside them), the entry list with From / Thru, Format;
 * `version` adds the Version row (`required`: "* Version", looked up).
 */
export function listReport(
  label: string,
  slug: string,
  opts: {
    version?: "shown" | "required";
    rowTools?: boolean;
    radios?: RadioDef[];
    listWidth?: number;
    rangeInputWidth?: number;
  } = {},
): ReportItem[] {
  const items: ReportItem[] = [];
  if (opts.version) items.push({ kind: "version", editable: opts.version === "required" });
  items.push(
    {
      kind: "radios",
      groups: [
        includeRadio("include", "Include", "all"),
        yesNoAllRadio("active", "Active", "yes"),
        ...(opts.radios ?? []),
      ],
    },
    {
      kind: "entryList",
      key: "entries",
      label,
      dictionary: slug,
      includeKey: "include",
      rowTools: opts.rowTools,
      listWidth: opts.listWidth,
      rangeInputWidth: opts.rangeInputWidth,
    },
    { kind: "radios", groups: [formatRadio] },
  );
  return items;
}

export const standardLookup: LookupDef = {
  columns: ["mnemonic", "active", "name"],
  sortOptions: ["identifier", "mnemonic", "name"],
  defaultSort: "mnemonic",
  statusFilter: true,
  defaultStatus: "both",
};

/** Report criteria of customer-defined dictionaries (APGAR Score, File Format, Hold Reason). */
export function compactReport(label: string, slug: string, opts: { facilities: boolean }): ReportDef {
  const items: ReportItem[] = [
    {
      kind: "panel",
      items: [
        {
          kind: "radios",
          groups: [yesNoAllRadio("active", "Active", "yes", "horizontal")],
        },
        {
          kind: "radios",
          groups: [includeRadio("include", "Include", "all", "horizontal")],
        },
        {
          kind: "entryList",
          key: "entries",
          label,
          dictionary: slug,
          includeKey: "include",
          rowTools: true,
        },
      ],
    },
  ];
  if (opts.facilities) items.push({ kind: "facilities" });
  items.push({ kind: "radios", groups: [formatRadio] });
  return {
    layout: "compact",
    items,
    columns: {
      Summary: [
        { key: "mnemonic", label: "Mnemonic", width: 2 },
        { key: "name", label: "Name", width: 5 },
        { key: "active", label: "Active", kind: "yesno", width: 1 },
      ],
      Detail: [
        { key: "mnemonic", label: "Mnemonic", width: 2 },
        { key: "name", label: "Name", width: 5 },
        { key: "active", label: "Active", kind: "yesno", width: 1.4 },
        opts.facilities
          ? { key: "facilities", label: "Facility", kind: "list", width: 7 }
          : { key: "source", label: "Source", width: 2 },
      ],
    },
  };
}

/**
 * Report criteria with Include and Active side by side above the entry-list panel (Patient List
 * Format, Product Line); printed columns as `compactReport`.
 */
export function pairedReport(label: string, slug: string, opts: { facilities: boolean }): ReportDef {
  const items: ReportItem[] = [
    {
      kind: "radios",
      groups: [includeRadio("include", "Include", "all"), yesNoAllRadio("active", "Active", "yes")],
    },
    {
      kind: "panel",
      items: [
        {
          kind: "entryList",
          key: "entries",
          label,
          dictionary: slug,
          includeKey: "include",
          rowTools: true,
        },
      ],
    },
  ];
  if (opts.facilities) items.push({ kind: "facilities" });
  items.push({ kind: "radios", groups: [formatRadio] });
  return { ...compactReport(label, slug, opts), items };
}

/** A customer-maintained dictionary with the standard record block. */
export function standardDefinition(
  def: Pick<DictionaryDefinition, "slug" | "title" | "history"> &
    Partial<
      Pick<
        DictionaryDefinition,
        | "himDept"
        | "hideTabStrip"
        | "reportViewLabel"
        | "formWidth"
        | "keyBoxWidth"
        | "keyInputWidth"
        | "grids"
        | "lookup"
        | "tabs"
        | "panels"
        | "report"
        | "summaryAction"
        | "extraActions"
        | "reportNeedsEntry"
      >
    > & {
      reportLabel: string;
      facilities?: boolean;
      groups?: FieldGroupDef[];
    },
): DictionaryDefinition {
  return {
    slug: def.slug,
    title: def.title,
    himDept: def.himDept,
    reportViewLabel: def.reportViewLabel,
    formWidth: def.formWidth,
    keyBoxWidth: def.keyBoxWidth,
    keyInputWidth: def.keyInputWidth,
    tabs: def.tabs ?? [{ id: "main", label: "Main" }],
    hideTabStrip: def.hideTabStrip,
    groups: def.groups ?? [standardGroup],
    grids: def.grids,
    panels: def.panels,
    lookup: def.lookup ?? standardLookup,
    history: def.history,
    report: def.report ?? compactReport(def.reportLabel, def.slug, { facilities: Boolean(def.facilities) }),
    summaryAction: def.summaryAction,
    extraActions: def.extraActions,
    reportNeedsEntry: def.reportNeedsEntry,
  };
}

/** Fields of a block an Edit-mode save writes (a list checklist writes its list attribute). */
function groupFields(group: FieldGroupDef): FieldDef[] {
  const fields = group.listAttribute
    ? [
        {
          key: group.listAttribute,
          label: group.title ?? group.listAttribute,
          kind: "list" as const,
          editable: true,
        },
      ]
    : [...group.fields];
  if (group.titleKey)
    fields.push({
      key: group.titleKey,
      label: group.title ?? "",
      kind: "yesno",
      editable: true,
    });
  return fields;
}

/** Every value an Edit-mode save can write: block fields of every tab plus editable rich-text sections. */
export function editableFields(def: DictionaryDefinition): FieldDef[] {
  const fields = def.groups.flatMap(groupFields);
  def.grids?.forEach((g) => {
    if (g.editable)
      fields.push({
        key: g.attribute,
        label: g.title ?? g.columns[0]?.label ?? g.attribute,
        kind: "rows",
        editable: true,
      });
  });
  def.tabs.forEach((t) => {
    if (t.richText?.editable) fields.push({ key: t.richText.attribute, label: t.label, editable: true });
    t.form?.groups.forEach((g) => fields.push(...groupFields(g)));
    t.subTabs?.forEach((sub) => sub.form.groups.forEach((g) => fields.push(...groupFields(g))));
    if (t.capacity === "weekly")
      fields.push({
        key: "capacities",
        label: "Daily Coding Capacity",
        kind: "rows",
        editable: true,
      });
  });
  return fields;
}
