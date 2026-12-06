"use client";

import { LookupModal, type LookupColumn, type LookupSort } from "@/components/common/LookupModal";
import { dictionaryKeys, type Facility } from "@/lib/dictionaries/api";

interface FacilityRow {
  id: string;
  mnemonic: string;
  name: string;
  him_dept: string;
  acct_prefix: string;
}

export interface FacilityLookupProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (facilities: FacilityRow[]) => void;
  initialSelected?: FacilityRow[];
  /** "Facility Lookup": single select with Facility / Name columns (report prompts). */
  single?: boolean;
  /**
   * MIS Facility Lookup picking one facility (Enter/Edit Test Patient Data): Identifier key first,
   * an Identifier column (the facility name) before Mnemonic / Name / HIM Dept / Acct # Prefix.
   */
  selectOne?: boolean;
  /** Lists inpatient hospitals only (the abstracting routines' facility lists). */
  hospitalsOnly?: boolean;
  /** Initially selected sort key; Mnemonic by default (Identifier with `selectOne`). */
  defaultSort?: Extract<LookupSort, "identifier" | "mnemonic" | "name">;
}

const DETAIL_COLUMNS: LookupColumn<FacilityRow>[] = [
  { key: "him_dept", label: "HIM Dept", width: "88px" },
  { key: "acct_prefix", label: "Acct # Prefix", width: "112px" },
];

function columnsFor(single: boolean, selectOne: boolean, sort: LookupSort): LookupColumn<FacilityRow>[] {
  if (single) {
    return [
      { key: "mnemonic", label: "Facility", width: "132px" },
      { key: "name", label: "Name", width: "minmax(0, 1fr)" },
    ];
  }
  const mnemonic: LookupColumn<FacilityRow> = { key: "mnemonic", label: "Mnemonic", width: selectOne ? "92px" : "132px" };
  const name: LookupColumn<FacilityRow> = { key: "name", label: "Name", width: selectOne ? "210px" : "372px" };
  if (selectOne) return [{ key: "name", label: "Identifier", width: "220px" }, mnemonic, name, ...DETAIL_COLUMNS];
  // The product leads with the column of the sort key: Name first under Name.
  return sort === "name" ? [name, mnemonic, ...DETAIL_COLUMNS] : [mnemonic, name, ...DETAIL_COLUMNS];
}

/** MIS Facility Lookup: multi-select over the MIS Facility dictionary (shared by every screen). */
export function FacilityLookup({
  open,
  onClose,
  onConfirm,
  initialSelected,
  single = false,
  selectOne = false,
  hospitalsOnly = false,
  defaultSort,
}: FacilityLookupProps) {
  return (
    <LookupModal<FacilityRow, Facility>
      open={open}
      title={single ? "Facility Lookup" : "MIS Facility Lookup"}
      onClose={onClose}
      multiple={!single && !selectOne}
      defaultSort={defaultSort ?? (selectOne ? "identifier" : "mnemonic")}
      initialSelected={initialSelected}
      buildKey={({ search, sort }) =>
        dictionaryKeys.facilities({
          search,
          sort: sort === "name" || sort === "identifier" ? sort : "mnemonic",
          hospitals: hospitalsOnly ? "true" : undefined,
        })
      }
      transform={(f: Facility) => ({
        id: String(f.id),
        mnemonic: f.mnemonic,
        name: f.name,
        him_dept: f.him_dept,
        acct_prefix: f.acct_prefix,
      })}
      columns={(sort) => columnsFor(single, selectOne, sort)}
      getId={(r) => r.id}
      onConfirm={onConfirm}
    />
  );
}

export type { FacilityRow };
