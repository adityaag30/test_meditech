"use client";

import { LookupModal, type LookupColumn, type LookupSort } from "@/components/common/LookupModal";
import { dictionaryKeys, type EntrySummary } from "@/lib/dictionaries/api";
import type { CodeName } from "./types";

/** A lookup row: entry fields as display strings (plus requested attribute columns). */
export type CodeRow = Record<string, string> & { mnemonic: string; name: string };

export interface CodeLookupProps {
  open: boolean;
  onClose: () => void;
  /** Lookup dictionary slug (`/api/dictionaries/{slug}/entries`). */
  slug: string;
  title: string;
  columns: LookupColumn<CodeRow>[] | ((sort: LookupSort) => LookupColumn<CodeRow>[]);
  onConfirm: (rows: CodeName[]) => void;
  multiple?: boolean;
  sortOptions?: LookupSort[];
  sortLabels?: Partial<Record<LookupSort, string>>;
  defaultSort?: LookupSort;
  statusFilter?: boolean;
  /** Category filter keys ("Message / Task / Both"): `value` "" lists every category. */
  categories?: { options: Array<{ value: string; label: string }>; default: string };
  /** Attribute keys shown as columns (`created_by`, `identifier`). */
  attrs?: string[];
  initialSearch?: string;
  initialSelected?: CodeName[];
  hideOk?: boolean;
  showUnselectAll?: boolean;
}

function toRow(e: EntrySummary): CodeRow {
  const extra = Object.fromEntries(Object.entries(e.extra ?? {}).map(([k, v]) => [k, v ?? ""]));
  return {
    ...extra,
    mnemonic: e.mnemonic,
    name: e.name,
    active: e.active ? "Yes" : "No",
    category: e.category,
    source: e.source,
  };
}

/** "… Lookup" over a dictionary's entries, returning mnemonic + name of the picked rows. */
export function CodeLookup({
  open,
  onClose,
  slug,
  title,
  columns,
  onConfirm,
  multiple = false,
  sortOptions = ["identifier", "mnemonic", "name"],
  sortLabels,
  defaultSort = "name",
  statusFilter = false,
  categories,
  attrs,
  initialSearch,
  initialSelected,
  hideOk = false,
  showUnselectAll = true,
}: CodeLookupProps) {
  if (!open) return null;
  return (
    <LookupModal<CodeRow, EntrySummary>
      open
      title={title}
      onClose={onClose}
      multiple={multiple}
      sortOptions={sortOptions}
      sortLabels={sortLabels}
      defaultSort={defaultSort}
      statusFilter={statusFilter}
      hideOk={hideOk}
      showUnselectAll={showUnselectAll}
      initialSearch={initialSearch}
      initialSelected={initialSelected?.map((c) => ({ mnemonic: c.mnemonic, name: c.name }))}
      filterGroups={categories ? [{ id: "category", options: categories.options, default: categories.default }] : []}
      buildKey={({ search, sort, status, cursor, filters }) =>
        dictionaryKeys.entries(slug, {
          search,
          sort,
          status: statusFilter ? status : undefined,
          cursor,
          category: filters.category || undefined,
          attrs: attrs?.join(","),
        })
      }
      transform={toRow}
      columns={columns}
      getId={(r) => r.mnemonic}
      onConfirm={(rows) => {
        onConfirm(rows.map((r) => ({ mnemonic: r.mnemonic, name: r.name })));
        onClose();
      }}
    />
  );
}
