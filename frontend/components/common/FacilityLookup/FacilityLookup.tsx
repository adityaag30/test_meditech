"use client";

import { LookupModal } from "@/components/common/LookupModal";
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
}

/** MIS Facility Lookup: multi-select over the MIS Facility dictionary (shared by every screen). */
export function FacilityLookup({ open, onClose, onConfirm, initialSelected, single = false }: FacilityLookupProps) {
  return (
    <LookupModal<FacilityRow, Facility>
      open={open}
      title={single ? "Facility Lookup" : "MIS Facility Lookup"}
      onClose={onClose}
      multiple={!single}
      defaultSort="mnemonic"
      initialSelected={initialSelected}
      buildKey={({ search, sort }) =>
        dictionaryKeys.facilities({
          search,
          sort: sort === "name" || sort === "identifier" ? sort : "mnemonic",
        })
      }
      transform={(f: Facility) => ({
        id: String(f.id),
        mnemonic: f.mnemonic,
        name: f.name,
        him_dept: f.him_dept,
        acct_prefix: f.acct_prefix,
      })}
      columns={
        single
          ? [
              { key: "mnemonic", label: "Facility", width: "132px" },
              { key: "name", label: "Name", width: "minmax(0, 1fr)" },
            ]
          : [
              { key: "mnemonic", label: "Mnemonic", width: "132px" },
              { key: "name", label: "Name", width: "372px" },
              { key: "him_dept", label: "HIM Dept", width: "88px" },
              { key: "acct_prefix", label: "Acct # Prefix", width: "112px" },
            ]
      }
      getId={(r) => r.id}
      onConfirm={onConfirm}
    />
  );
}

export type { FacilityRow };
