/**
 * ABS Coder Capacity: one record per coder (a staff member). Main holds the weekly Daily Coding
 * Capacity per effective date; Override lists a From / Thru Date range day by day. Widths are CSS px
 * at 1920 (s3 frames × 1.05).
 */
import { compactReport, standardLookup } from "./common";
import type { DictionaryDefinition } from "./types";

export const coderCapacity: DictionaryDefinition = {
  slug: "coder-capacity",
  title: "ABS Coder Capacity Dictionary",
  tabs: [
    { id: "main", label: "Main", capacity: "weekly" },
    { id: "override", label: "Override", capacity: "override" },
  ],
  formWidth: 682,
  keyInputWidth: 533,
  personKey: { newPrompt: "New Coder?" },
  panels: [{ items: ["key", "identity"] }],
  groups: [
    {
      id: "identity",
      plain: true,
      gap: 12,
      labelWidth: 106,
      valueWidth: 533,
      fields: [
        { key: "mnemonic", label: "Mnemonic" },
        { key: "active", label: "Active", kind: "yesno" },
        { key: "name", label: "Name" },
      ],
    },
  ],
  extraActions: [{ id: "recalculate", label: "Recalculate", href: "/test/recalculate-capacity" }],
  lookup: { ...standardLookup, defaultSort: "name", defaultStatus: "active" },
  history: {
    records: ["Main", "Override"],
    columns: [
      { key: "mnemonic", label: "Mnemonic" },
      { key: "active", label: "Active", kind: "yesno" },
      { key: "name", label: "Name" },
      { key: "capacities", label: "Daily Coding Capacity", kind: "rows" },
      { key: "overrides", label: "Override Capacity", kind: "rows" },
    ],
  },
  report: compactReport("Coder", "coder-capacity", { facilities: false }),
};
