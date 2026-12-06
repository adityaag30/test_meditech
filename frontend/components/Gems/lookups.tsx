"use client";

import { LookupModal } from "@/components/common/LookupModal";
import { grouperKeys, type GemCode, type GemFileType, type GemVersion } from "@/components/GrouperRoutines/api";
import { formatDateOnly } from "@/lib/formatDate";

export const FILE_TYPES: Array<{ value: GemFileType; label: string }> = [
  { value: "dx_9_10", label: "ICD-9 to ICD-10 Diagnosis" },
  { value: "dx_10_9", label: "ICD-10 to ICD-9 Diagnosis" },
  { value: "pcs_9_10", label: "ICD-9 to ICD-10 Procedures" },
  { value: "pcs_10_9", label: "ICD-10 to ICD-9 Procedures" },
];

/** Source code label of a file type: "ICD-9 Dx", "ICD-10 Proc", ... */
export function sourceLabel(fileType: GemFileType): string {
  const icd = fileType.endsWith("9_10") ? "ICD-9" : "ICD-10";
  return `${icd} ${fileType.startsWith("dx") ? "Dx" : "Proc"}`;
}

/** Target code label of a file type. */
export function targetLabel(fileType: GemFileType): string {
  const icd = fileType.endsWith("9_10") ? "ICD-10" : "ICD-9";
  return `${icd} ${fileType.startsWith("dx") ? "Dx" : "Proc"}`;
}

interface VersionRow extends GemVersion {
  id: string;
  effective: string;
}

export function GemVersionLookup({
  open,
  fileType,
  onClose,
  onConfirm,
}: {
  open: boolean;
  fileType: GemFileType;
  onClose: () => void;
  onConfirm: (v: GemVersion) => void;
}) {
  return (
    <LookupModal<VersionRow, GemVersion>
      open={open}
      title="GEMs Grouper Versions"
      onClose={onClose}
      hidePanel
      hideSearch
      width={850}
      height={640}
      buildKey={() => grouperKeys.gemVersions(fileType)}
      transform={(v) => ({ ...v, id: v.from_version, effective: formatDateOnly(v.effective_date) })}
      columns={[
        { key: "from_version", label: "Mnemonic", width: "92px" },
        { key: "name", label: "Name", width: "140px" },
        { key: "effective", label: "Effective Date", width: "132px" },
        { key: "to_version", label: "To Version", width: "100px" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => rows[0] && onConfirm(rows[0])}
    />
  );
}

interface CodeRow extends GemCode {
  id: string;
}

export function GemCodeLookup({
  open,
  fileType,
  version,
  multiple = false,
  onClose,
  onConfirm,
}: {
  open: boolean;
  fileType: GemFileType;
  version: string;
  multiple?: boolean;
  onClose: () => void;
  onConfirm: (codes: GemCode[]) => void;
}) {
  const label = sourceLabel(fileType);
  return (
    <LookupModal<CodeRow, GemCode>
      open={open}
      title={`${label} Code Lookup`}
      onClose={onClose}
      multiple={multiple}
      hidePanel
      buildKey={({ search, cursor }) =>
        grouperKeys.gemCodes({ file_type: fileType, from_version: version, search, cursor })
      }
      transform={(c) => ({ ...c, id: c.code })}
      columns={[
        { key: "code", label: "Mnemonic", width: "110px" },
        { key: "name", label: "Name", width: "minmax(0, 1fr)" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => onConfirm(rows.map(({ code, name }) => ({ code, name })))}
    />
  );
}
