"use client";

import { useState } from "react";
import type { LookupColumn, LookupSort } from "@/components/common/LookupModal";
import { CodeLookup, type CodeRow } from "./CodeLookup";
import { ParamGrid } from "./ParamGrid";
import type { FacilityItem } from "./types";

/** "Facility" list of the facility-specific tabs; picking a row shows that facility's settings. */
export function FacilityList({
  facilities,
  selected,
  onSelect,
  editing,
  width = 540,
}: {
  facilities: FacilityItem[];
  selected: string;
  onSelect: (mnemonic: string) => void;
  editing: boolean;
  width?: number;
}) {
  const index = facilities.findIndex((f) => f.mnemonic === selected);
  return (
    <ParamGrid
      label="Facility"
      columns={[{ label: "Facility" }]}
      rows={facilities.map((f) => [f.name])}
      selected={index >= 0 ? index : null}
      onSelect={(i) => onSelect(facilities[i].mnemonic)}
      width={width}
      // The facility set itself is maintained elsewhere; the list tools stay greyed.
      tools={editing ? {} : undefined}
    />
  );
}

export interface CodeListLookup {
  slug: string;
  title: string;
  columns: LookupColumn<CodeRow>[] | ((sort: LookupSort) => LookupColumn<CodeRow>[]);
  sortOptions?: LookupSort[];
  statusFilter?: boolean;
  categories?: { options: Array<{ value: string; label: string }>; default: string };
  attrs?: string[];
}

/** One-column list of dictionary codes (Include Registration Types, Task Type …), added through a lookup. */
export function CodeListGrid({
  title,
  codes,
  names,
  editing,
  onChange,
  onError,
  lookup,
  visibleRows = 5,
  width = 540,
}: {
  title: string;
  codes: string[];
  /** Mnemonic → name of the lookup dictionary. */
  names: Record<string, string>;
  editing: boolean;
  onChange: (codes: string[], picked: Array<{ mnemonic: string; name: string }>) => void;
  onError: (lines: string[]) => void;
  lookup: CodeListLookup;
  visibleRows?: number;
  width?: number;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <ParamGrid
        label={title}
        columns={[{ label: title }]}
        rows={codes.map((c) => [names[c] ?? c])}
        visibleRows={visibleRows}
        width={width}
        selected={selected}
        onSelect={setSelected}
        tools={
          editing
            ? {
                onAdd: () => setOpen(true),
                onRemove:
                  selected !== null && selected < codes.length
                    ? () => {
                        onChange(
                          codes.filter((_, i) => i !== selected),
                          [],
                        );
                        setSelected(null);
                      }
                    : undefined,
              }
            : undefined
        }
      />
      <CodeLookup
        open={open}
        onClose={() => setOpen(false)}
        slug={lookup.slug}
        title={lookup.title}
        columns={lookup.columns}
        sortOptions={lookup.sortOptions}
        statusFilter={lookup.statusFilter}
        categories={lookup.categories}
        attrs={lookup.attrs}
        multiple
        onConfirm={(rows) => {
          const dup = rows.find((r) => codes.includes(r.mnemonic));
          if (dup) {
            onError([`Duplicate Entry: ${dup.name}`]);
            return;
          }
          onChange(
            [...codes, ...rows.map((r) => r.mnemonic)],
            rows,
          );
        }}
      />
    </>
  );
}
