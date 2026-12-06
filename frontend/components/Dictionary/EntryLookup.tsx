"use client";

import { LookupModal, type LookupColumn as GridColumn, type LookupSort } from "@/components/common/LookupModal";
import { dictionaryKeys, type EntrySummary } from "@/lib/dictionaries/api";
import { getLookup } from "@/lib/dictionaries";
import type { LookupColumnDef, LookupDef } from "@/lib/dictionaries/types";
import { standardLookup } from "@/lib/dictionaries/common";
import { formatDateOnly } from "@/lib/formatDate";

export interface EntryRow {
  id: string;
  mnemonic: string;
  name: string;
  active: string;
  source: string;
  category: string;
  /** Attribute columns, keyed `attr:<key>`. */
  [column: `attr:${string}`]: string;
}

const LABELS = {
  mnemonic: "Mnemonic",
  active: "Active",
  name: "Name",
  source: "Source",
  category: "Category",
} as const;
const WIDTHS = {
  mnemonic: "96px",
  active: "58px",
  name: "420px",
  source: "76px",
  category: "48px",
} as const;

function attrKeys(lookup: LookupDef): string[] {
  const all = [...lookup.columns, ...(lookup.multiColumns ?? []), ...(lookup.nameColumns ?? [])];
  return Array.from(new Set(all.flatMap((c) => (typeof c === "string" ? [] : [c.attr]))));
}

function gridColumn(c: LookupColumnDef, lookup: LookupDef, byName: boolean): GridColumn<EntryRow> {
  if (typeof c === "string") {
    const label = c === "category" && lookup.categoryLabel ? lookup.categoryLabel : LABELS[c];
    const widths = (byName && lookup.nameColumnWidths) || lookup.columnWidths;
    return { key: c, label, width: widths?.[c] ?? WIDTHS[c] };
  }
  return { key: `attr:${c.attr}`, label: c.label, width: c.width ?? "minmax(0, 1fr)" };
}

export interface EntryLookupProps {
  open: boolean;
  /** Dictionary whose entries are listed. */
  slug: string;
  /** Dialog title, e.g. "ICD Diagnosis Lookup - 41". */
  title: string;
  version: string | null;
  multiple?: boolean;
  /** Only entries of this category (e.g. code edits of type `HCPCS`); hides the category keys. */
  category?: string;
  /** Sort key the lookup opens on, when the caller's list differs from the dictionary's default. */
  defaultSort?: LookupSort;
  /** Layout changes for this caller (the Field Map Type Lookup over a Field Map record lists Name | Mnemonic). */
  override?: Partial<LookupDef>;
  /** Text the Search field opens with (e.g. the value typed in the field being looked up). */
  initialSearch?: string;
  onClose: () => void;
  onConfirm: (rows: EntryRow[]) => void;
}

/** "<Dictionary> Lookup" over a dictionary's entries (keyset-paged, prefix search). */
export function EntryLookup({
  open,
  slug,
  title,
  version,
  multiple = false,
  category,
  defaultSort,
  override,
  initialSearch,
  onClose,
  onConfirm,
}: EntryLookupProps) {
  const lookup: LookupDef = { ...(getLookup(slug) ?? standardLookup), ...override };
  const dimmedAttr = lookup.dimmedAttr;
  const keys = Array.from(new Set([...attrKeys(lookup), ...(dimmedAttr ? [dimmedAttr] : [])]));
  const dateKeys = new Set(
    [...lookup.columns, ...(lookup.multiColumns ?? []), ...(lookup.nameColumns ?? [])].flatMap((c) =>
      typeof c !== "string" && c.kind === "date" ? [c.attr] : [],
    ),
  );
  const columnsFor = (sort: LookupSort) => {
    const cols = (sort === "name" && lookup.nameColumns) || (multiple && lookup.multiColumns) || lookup.columns;
    return cols.map((c) => gridColumn(c, lookup, sort === "name"));
  };
  const categoryKeys = !category && lookup.categoryFilter ? lookup.categoryFilter : null;
  const statusFilter = lookup.statusFilter && !(multiple && lookup.multiHidesStatus);
  return (
    <LookupModal<EntryRow, EntrySummary>
      open={open}
      title={title}
      onClose={onClose}
      multiple={multiple}
      sortOptions={lookup.sortOptions}
      sortLabels={lookup.sortLabels}
      unavailableSorts={lookup.unavailableSorts}
      defaultSort={defaultSort ?? lookup.defaultSort}
      statusFilter={statusFilter}
      defaultStatus={lookup.defaultStatus}
      selectedItemsLabel={lookup.selectedItemsLabel}
      filterGroups={categoryKeys ? [{ id: "category", ...categoryKeys }] : []}
      disabledOptions={lookup.disabledOptions}
      rowIcon={lookup.rowIcon}
      showUnselectAll={!lookup.selectedItemsLabel}
      width={lookup.width}
      height={lookup.height}
      searchLabel={lookup.searchLabel}
      hidePanel={lookup.hidePanel}
      inactiveButtons={lookup.inactiveButtons}
      initialSearch={initialSearch}
      buildKey={({ search, sort, status, cursor, filters }) =>
        lookup.searchRequired && !search
          ? null
          : dictionaryKeys.entries(slug, {
              version,
              search,
              sort,
              status: statusFilter ? status : lookup.defaultStatus,
              category: category ?? (filters.category && filters.category !== "all" ? filters.category : null),
              cursor,
              limit: 20,
              attrs: keys.join(","),
            })
      }
      transform={(e) => {
        const row: EntryRow = {
          id: String(e.id),
          mnemonic: e.mnemonic,
          name: e.name,
          active: e.active ? "Yes" : "No",
          source: e.source,
          category: e.category,
        };
        keys.forEach((k) => {
          const v = e.extra?.[k] ?? "";
          row[`attr:${k}`] = dateKeys.has(k) && v ? formatDateOnly(v) : v;
        });
        return row;
      }}
      columns={columnsFor}
      rowDimmed={dimmedAttr ? (r) => r[`attr:${dimmedAttr}`] === "True" : undefined}
      getId={(r) => r.id}
      onConfirm={onConfirm}
    />
  );
}
