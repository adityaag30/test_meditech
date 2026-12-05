"use client";

import { LookupModal, type LookupColumn } from "@/components/common/LookupModal";
import { dictionaryKeys, type EntrySummary } from "@/lib/dictionaries/api";
import { recordLocatorKeys, shortDate, type PortionOut } from "@/lib/recordLocator";

/** A dictionary entry picked in one of the desktop's lookups. */
export interface PickedEntry {
  id: number;
  mnemonic: string;
  name: string;
  category: string;
}

interface EntryLookupProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (entries: PickedEntry[]) => void;
  multiple?: boolean;
  initialSelected?: PickedEntry[];
  initialSearch?: string;
}

type EntryRow = PickedEntry;

function DictionaryEntryLookup({
  slug,
  title,
  columns,
  stripText,
  open,
  onClose,
  onConfirm,
  multiple = false,
  initialSelected,
  initialSearch,
  anyWord = false,
}: EntryLookupProps & { slug: string; title: string; columns: LookupColumn<EntryRow>[]; stripText?: string; anyWord?: boolean }) {
  if (!open) return null;
  return (
    <LookupModal<EntryRow, EntrySummary>
      open
      title={title}
      onClose={onClose}
      stripText={stripText}
      multiple={multiple}
      initialSelected={initialSelected}
      initialSearch={initialSearch}
      sortOptions={anyWord ? ["identifier", "mnemonic", "name", "any_word"] : ["identifier", "mnemonic", "name"]}
      defaultSort="name"
      buildKey={({ search, sort, cursor }) => dictionaryKeys.entries(slug, { search, sort, status: "active", cursor })}
      transform={(e) => ({ id: e.id, mnemonic: e.mnemonic, name: e.name, category: e.category })}
      columns={columns}
      getId={(r) => String(r.id)}
      onConfirm={(rows) => {
        onConfirm(rows);
        onClose();
      }}
    />
  );
}

const NAME_MNEMONIC: LookupColumn<EntryRow>[] = [
  { key: "name", label: "Name", width: "minmax(0, 180px)" },
  { key: "mnemonic", label: "Mnemonic", width: "86px" },
];

/** Location Lookup: department, inpatient and outpatient locations (`location` dictionary). */
export function LocationLookup(props: EntryLookupProps) {
  return (
    <DictionaryEntryLookup
      {...props}
      slug="location"
      title="Location Lookup"
      stripText="Types:  Department,  Inpatient,  Outpatient"
      anyWord
      columns={[
        { key: "name", label: "Name", width: "minmax(0, 232px)" },
        { key: "mnemonic", label: "Mnemonic", width: "88px" },
        { key: "category", label: "Type", width: "84px" },
      ]}
    />
  );
}

export function ReasonLookup(props: EntryLookupProps) {
  return <DictionaryEntryLookup {...props} slug="chart-request-reason" title="Chart Request Reason Lookup" columns={NAME_MNEMONIC} />;
}

export function RegTypeLookup(props: EntryLookupProps) {
  return (
    <DictionaryEntryLookup
      {...props}
      slug="registration-type"
      title="Registration Type Lookup"
      columns={[
        { key: "name", label: "Name", width: "minmax(0, 260px)" },
        { key: "mnemonic", label: "Mnemonic", width: "86px" },
      ]}
    />
  );
}

export function ServiceLookup(props: EntryLookupProps) {
  return <DictionaryEntryLookup {...props} slug="service" title="Service Lookup" columns={NAME_MNEMONIC} />;
}

interface PortionRow {
  id: string;
  label: string;
  visit: string;
  status: string;
  portionId: number;
}

/** "Portion Lookup for <MRN> <name>": the record portions of one patient. */
export function PortionLookup({
  open,
  mrn,
  name,
  onClose,
  onConfirm,
}: {
  open: boolean;
  mrn: string;
  name: string;
  onClose: () => void;
  onConfirm: (portion: { id: number; label: string }) => void;
}) {
  if (!open) return null;
  return (
    <LookupModal<PortionRow, PortionOut>
      open
      title={`Portion Lookup for ${mrn} ${name}`}
      onClose={onClose}
      hidePanel
      width={1740}
      height={736}
      searchLabel="Account"
      buildKey={({ search, cursor }) => recordLocatorKeys.portions(mrn, search, cursor)}
      transform={(p) => ({
        id: String(p.id),
        portionId: p.id,
        label: p.label,
        visit: shortDate(p.visit_date),
        status: p.signed_out ? "Signed Out" : "",
      })}
      columns={[
        { key: "label", label: "Portion", width: "minmax(0, 320px)" },
        { key: "visit", label: "Visit Date", width: "110px" },
        { key: "status", label: "Status", width: "120px" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => {
        if (rows[0]) onConfirm({ id: rows[0].portionId, label: rows[0].label });
      }}
    />
  );
}
