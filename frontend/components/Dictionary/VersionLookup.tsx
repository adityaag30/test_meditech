"use client";

import { LookupModal } from "@/components/common/LookupModal";
import { dictionaryKeys, type DictionaryInfo, type GrouperVersion } from "@/lib/dictionaries/api";
import { formatDateOnly } from "@/lib/formatDate";

interface VersionRow {
  id: string;
  mnemonic: string;
  name: string;
  effective_date: string;
  code_set: string;
  source: GrouperVersion;
}

export interface VersionLookupProps {
  open: boolean;
  /** Versioned dictionary whose versions are listed; omit for the Grouper Version Lookup of the grouper versions. */
  slug?: string;
  info?: DictionaryInfo;
  onClose: () => void;
  onConfirm: (mnemonic: string, version: GrouperVersion) => void;
}

/**
 * Version field lookup / Change Version: the Grouper Version Lookup (Mnemonic, Name, Effective
 * Date, Code Set), or a version dictionary's lookup (e.g. HCPCS/CPT Version Lookup: Mnemonic, Name).
 * Without a `slug` it lists the grouper versions themselves (Change Version of the grouper screens).
 */
export function VersionLookup({ open, slug, info, onClose, onConfirm }: VersionLookupProps) {
  const short = Boolean(info?.version_dictionary);
  return (
    <LookupModal<VersionRow, GrouperVersion>
      open={open}
      title={info?.version_lookup_title ?? "Grouper Version Lookup"}
      onClose={onClose}
      defaultSort="mnemonic"
      buildKey={({ search, sort }) => {
        const params = { search, sort: sort === "name" || sort === "identifier" ? sort : "mnemonic" };
        return slug ? dictionaryKeys.versions(slug, params) : dictionaryKeys.grouperVersions(params);
      }}
      transform={(v) => ({
        id: String(v.id),
        mnemonic: v.mnemonic,
        name: v.name,
        effective_date: formatDateOnly(v.effective_date),
        code_set: v.code_set,
        source: v,
      })}
      columns={
        short
          ? [
              { key: "mnemonic", label: "Mnemonic", width: "82px" },
              { key: "name", label: "Name", width: "minmax(180px, max-content)" },
            ]
          : [
              { key: "mnemonic", label: "Mnemonic", width: "92px" },
              { key: "name", label: "Name", width: "124px" },
              { key: "effective_date", label: "Effective Date", width: "132px" },
              { key: "code_set", label: "Code Set", width: "86px" },
            ]
      }
      getId={(r) => r.id}
      onConfirm={(rows) => rows[0] && onConfirm(rows[0].mnemonic, rows[0].source)}
    />
  );
}
