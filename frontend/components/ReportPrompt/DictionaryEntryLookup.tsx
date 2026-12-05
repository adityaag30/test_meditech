"use client";

import { LookupModal } from "@/components/common/LookupModal";
import { dictionaryKeys, type EntrySummary } from "@/lib/dictionaries/api";

interface EntryRow {
  id: string;
  mnemonic: string;
  name: string;
}

export interface DictionaryEntryLookupProps {
  /** Lookup dictionary: scan-station, application-database or scheduled-report. */
  slug: string;
  title: string;
  onClose: () => void;
  onConfirm: (mnemonics: string[]) => void;
  multiple?: boolean;
  initialSearch?: string;
  initialSelected?: string[];
}

/** Search / Active-Inactive-Both lookup over one of the report prompts' lookup dictionaries. */
export function DictionaryEntryLookup({
  slug,
  title,
  onClose,
  onConfirm,
  multiple = false,
  initialSearch,
  initialSelected = [],
}: DictionaryEntryLookupProps) {
  return (
    <LookupModal<EntryRow, EntrySummary>
      open
      title={title}
      onClose={onClose}
      multiple={multiple}
      statusFilter
      defaultSort="mnemonic"
      initialSearch={initialSearch}
      initialSelected={initialSelected.map((m) => ({ id: m, mnemonic: m, name: "" }))}
      buildKey={({ search, sort, status, cursor }) =>
        dictionaryKeys.entries(slug, { search, sort: sort === "name" ? "name" : "mnemonic", status, cursor, limit: 20 })
      }
      transform={(e) => ({ id: e.mnemonic, mnemonic: e.mnemonic, name: e.name })}
      columns={[
        { key: "mnemonic", label: "Mnemonic", width: "180px" },
        { key: "name", label: "Name", width: "minmax(0, 1fr)" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => onConfirm(rows.map((r) => r.mnemonic))}
    />
  );
}
