"use client";

import { EntryLookup, type EntryRow } from "@/components/Dictionary/EntryLookup";
import type { LookupDef } from "@/lib/dictionaries/types";

/** The lookups the abstract screens open; each reads its dictionary's entries. */
export type AbstractLookupKind =
  | "icd"
  | "hcpcs"
  | "modifier"
  | "charge-category"
  | "anesthesia"
  | "provider"
  | "reason"
  | "project"
  | "special-study";

interface LookupSetup {
  slug: string;
  title: (version: string) => string;
  multiple: boolean;
  versioned: boolean;
  override?: Partial<LookupDef>;
}

const nameFirst: Partial<LookupDef> = {
  columns: ["name", "mnemonic"],
  multiColumns: ["name", "mnemonic"],
  columnWidths: { name: "minmax(0, 210px)", mnemonic: "96px" },
  sortOptions: ["identifier", "mnemonic", "name"],
  defaultSort: "name",
  statusFilter: false,
  rowIcon: false,
  width: 900,
  height: 690,
};

/** MIS Provider Lookup layout (Name / Mnemonic / Type / Service / On Staff, entry icons). */
export const PROVIDER_LOOKUP: Partial<LookupDef> = {
  columns: [
    "name",
    "mnemonic",
    { attr: "type", label: "Type", width: "minmax(0, 220px)" },
    { attr: "service", label: "Service", width: "minmax(0, 150px)" },
    { attr: "on_staff", label: "On Staff", width: "70px" },
  ],
  columnWidths: { name: "minmax(0, 220px)", mnemonic: "80px" },
  sortOptions: ["identifier", "mnemonic", "name", "phone"],
  unavailableSorts: ["phone"],
  defaultSort: "name",
  statusFilter: false,
  rowIcon: true,
  width: 1040,
  height: 760,
};

const SETUP: Record<AbstractLookupKind, LookupSetup> = {
  icd: { slug: "icd-diagnosis", title: (v) => `ICD Diagnosis Lookup - ${v}`, multiple: false, versioned: true },
  hcpcs: { slug: "hcpcs-cpt", title: () => "HCPCS/CPT Lookup", multiple: false, versioned: true },
  modifier: {
    slug: "hcpcs-cpt-modifier",
    title: () => "HCPCS/CPT Modifier Lookup",
    multiple: true,
    versioned: false,
    override: { multiColumns: ["mnemonic", "name", "category"], selectedItemsLabel: "Selected Items" },
  },
  "charge-category": {
    slug: "charge-category",
    title: () => "Charge Category Lookup",
    multiple: false,
    versioned: false,
    override: {
      columns: ["mnemonic", "name"],
      columnWidths: { mnemonic: "96px", name: "minmax(0, 190px)" },
      sortOptions: ["identifier", "name", "mnemonic"],
      sortLabels: { mnemonic: "Subcategory" },
      defaultSort: "mnemonic",
      statusFilter: false,
      width: 900,
      height: 670,
    },
  },
  anesthesia: { slug: "anesthesia-type", title: () => "Anesthesia Type Lookup", multiple: true, versioned: false, override: nameFirst },
  provider: { slug: "mis-provider", title: () => "MIS Provider Lookup", multiple: false, versioned: false, override: PROVIDER_LOOKUP },
  reason: {
    slug: "reason-for-visit",
    title: () => "Reason For Visit Lookup",
    multiple: false,
    versioned: false,
    override: { ...nameFirst, defaultSort: "identifier", columns: ["mnemonic", "name"] },
  },
  project: { slug: "project", title: () => "Project Lookup", multiple: true, versioned: false, override: { ...nameFirst, rowIcon: true, unavailableSorts: ["identifier", "mnemonic"] } },
  "special-study": { slug: "special-study", title: () => "Special Study Lookup", multiple: true, versioned: false, override: nameFirst },
};

export interface AbstractLookupProps {
  kind: AbstractLookupKind;
  /** Dictionary version (ICD Diagnosis: the DRG version; HCPCS/CPT: the HCPCS/CPT Version). */
  version?: string;
  initialSearch?: string;
  onClose: () => void;
  onConfirm: (rows: EntryRow[]) => void;
}

/** One of the abstract screens' lookups, mounted while open. */
export function AbstractLookup({ kind, version = "", initialSearch, onClose, onConfirm }: AbstractLookupProps) {
  const s = SETUP[kind];
  return (
    <EntryLookup
      open
      slug={s.slug}
      title={s.title(version)}
      version={s.versioned ? version : null}
      multiple={s.multiple}
      override={s.override}
      initialSearch={initialSearch}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
