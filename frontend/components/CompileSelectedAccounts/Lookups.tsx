"use client";

import { LookupModal } from "@/components/common/LookupModal";
import { formatDateTime } from "@/lib/formatDate";
import { selectionKeys, type DataFieldDef, type SelectionFileRow } from "./types";

interface DataFieldRow {
  id: string;
  label: string;
  indexed: string;
  def: DataFieldDef;
}

export interface DataFieldLookupProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onConfirm: (field: DataFieldDef) => void;
}

/** Data Field Lookup: the fields a sort / data row can use, with their Indexed flag. */
export function DataFieldLookup({ open, title, onClose, onConfirm }: DataFieldLookupProps) {
  return (
    <LookupModal<DataFieldRow, DataFieldDef>
      open={open}
      title={title}
      onClose={onClose}
      sortOptions={["name"]}
      defaultSort="name"
      buildKey={({ search }) => selectionKeys.dataFields(search)}
      transform={(f) => ({ id: f.key, label: f.label, indexed: f.indexed ? "Y" : "", def: f })}
      columns={[
        { key: "label", label: "Data Field", width: "minmax(0, 1fr)" },
        { key: "indexed", label: "Indexed", width: "80px" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => {
        if (rows[0]) onConfirm(rows[0].def);
      }}
    />
  );
}

interface FileRow {
  id: string;
  file_number: string;
  title: string;
  status: string;
  count: string;
  completed: string;
}

export interface FileNumberLookupProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (fileNumber: number) => void;
}

/** File Number lookup: existing selection files, highest number first. */
export function FileNumberLookup({ open, onClose, onConfirm }: FileNumberLookupProps) {
  return (
    <LookupModal<FileRow, SelectionFileRow>
      open={open}
      title="Selection File Lookup"
      onClose={onClose}
      sortOptions={["identifier"]}
      sortLabels={{ identifier: "File Number" }}
      defaultSort="identifier"
      buildKey={({ cursor }) => selectionKeys.files(cursor)}
      transform={(f) => ({
        id: String(f.file_number),
        file_number: String(f.file_number),
        title: f.title,
        status: f.compile_status,
        count: f.accessible_count === null ? "" : String(f.accessible_count),
        completed: f.compile_completed_at ? formatDateTime(f.compile_completed_at) : "",
      })}
      columns={[
        { key: "file_number", label: "File Number", width: "110px" },
        { key: "title", label: "Title", width: "minmax(0, 1fr)" },
        { key: "status", label: "Compile Status", width: "130px" },
        { key: "count", label: "Count", width: "70px" },
        { key: "completed", label: "Compile Completed", width: "150px" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => {
        if (rows[0]) onConfirm(Number(rows[0].file_number));
      }}
    />
  );
}
