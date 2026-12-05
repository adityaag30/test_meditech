"use client";

import { useState } from "react";
import type { FacilityRow } from "@/components/common/FacilityLookup";
import type { IncludeMode, ReportCriteria, ReportFormat, YesNoAll } from "@/lib/dictionaries/api";
import type { ReportItem } from "@/lib/dictionaries/types";

export interface Range {
  from: string;
  thru: string;
}

function walk(items: ReportItem[], visit: (item: ReportItem) => void) {
  items.forEach((item) => {
    visit(item);
    if (item.kind === "panel") walk(item.items, visit);
  });
}

/** Criteria state of a report screen, built from the definition's items. */
export function useReportCriteria(items: ReportItem[], qualifierLabel = "", hasVersion = true) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    walk(items, (item) => {
      if (item.kind === "radios") item.groups.forEach((g) => (init[g.key] = g.default));
      if (item.kind === "checks") item.boxes.forEach((b) => (init[b.key] = b.default ? "yes" : "no"));
    });
    return init;
  });
  const [lists, setLists] = useState<Record<string, string[]>>({});
  const [ranges, setRanges] = useState<Record<string, Range>>({});
  const [facilities, setFacilities] = useState<FacilityRow[]>([]);
  /** Effective Date From / Thru as ISO dates. */
  const [dates, setDates] = useState<Range>({ from: "", thru: "" });
  /** Audit From / Thru Date/Time as local "YYYY-MM-DDTHH:MM". */
  const [dateTimes, setDateTimes] = useState<Range>({ from: "", thru: "" });
  const [qualifier, setQualifier] = useState("");
  /** Names of picked entries (lists that show names), keyed by upper-cased mnemonic. */
  const [names, setNames] = useState<Record<string, string>>({});

  const addToList = (key: string, mnemonics: string[], picked: Array<{ mnemonic: string; name: string }> = []) => {
    if (picked.length)
      setNames((n) => ({ ...n, ...Object.fromEntries(picked.map((p) => [p.mnemonic.toUpperCase(), p.name])) }));
    setLists((l) => {
      const current = l[key] ?? [];
      const next = [...current];
      mnemonics.forEach((m) => {
        if (!next.some((x) => x.toUpperCase() === m.toUpperCase())) next.push(m);
      });
      return { ...l, [key]: next };
    });
  };
  const removeFromList = (key: string, mnemonic: string) =>
    setLists((l) => ({ ...l, [key]: (l[key] ?? []).filter((m) => m !== mnemonic) }));
  const setRange = (key: string, field: keyof Range, value: string) =>
    setRanges((r) => ({ ...r, [key]: { ...(r[key] ?? { from: "", thru: "" }), [field]: value } }));

  /** Error-dialog lines for required fields left empty; empty when the criteria are complete. */
  const missing = (): string[] => {
    const lines: string[] = [];
    walk(items, (item) => {
      if (item.kind === "version" && item.editable && !hasVersion) lines.push("Version on Report");
      if (item.kind === "qualifier" && !qualifier.trim()) lines.push(`${qualifierLabel} on Report`);
      if (item.kind === "dates") {
        if (!dates.from) lines.push("Effective Date From on Report");
        if (!dates.thru) lines.push("Effective Date Thru on Report");
      }
      if (item.kind === "dateTimes") {
        if (!dateTimes.from) lines.push("From Date/Time on Report");
        if (!dateTimes.thru) lines.push("Thru Date/Time on Report");
      }
      if (item.kind !== "entryList") return;
      const include = values[item.includeKey];
      if (include === "selected" && !(lists[item.key] ?? []).some((m) => m.trim())) lines.push(`${item.label} on Report`);
      if (include !== "range") return;
      const r = ranges[item.key] ?? { from: "", thru: "" };
      if (!r.from.trim()) lines.push("From Mnemonic on Report");
      if (!r.thru.trim()) lines.push("Thru Mnemonic on Report");
    });
    if (!lines.length) return [];
    return [lines.length === 1 ? "A field needs to be filled in." : `${lines.length} fields need to be filled in.`, ...lines];
  };

  const build = (): { criteria: ReportCriteria; format: ReportFormat } => {
    const range = (key: string) => ranges[key] ?? { from: "", thru: "" };
    const criteria: ReportCriteria = {
      active: (values.active ?? "all") as YesNoAll,
      include: (values.include ?? "all") as IncludeMode,
      entries: lists.entries ?? [],
      from_mnemonic: range("entries").from.trim() || null,
      thru_mnemonic: range("entries").thru.trim() || null,
      facilities: facilities.map((f) => f.mnemonic),
      attribute_filters: {},
      list_filters: {},
      effective_from: dates.from || null,
      effective_thru: dates.thru || null,
      qualifier: qualifier.trim() || null,
    };
    let audited = false;
    walk(items, (item) => (audited ||= item.kind === "dateTimes"));
    if (audited && dateTimes.from && dateTimes.thru)
      criteria.audit = {
        from_at: new Date(dateTimes.from).toISOString(),
        thru_at: new Date(dateTimes.thru).toISOString(),
        actions: values.action === "yes",
        runs: values.run === "yes",
      };
    Object.entries(values).forEach(([key, value]) => {
      if (key.startsWith("attr:")) criteria.attribute_filters[key.slice(5)] = value;
      if (key.startsWith("list:")) {
        criteria.list_filters[key.slice(5)] = {
          include: value as IncludeMode,
          items: lists[key] ?? [],
          from_mnemonic: range(key).from.trim() || null,
          thru_mnemonic: range(key).thru.trim() || null,
        };
      }
    });
    return { criteria, format: (values.format ?? "Summary") as ReportFormat };
  };

  return {
    values,
    setValue: (key: string, value: string) => setValues((v) => ({ ...v, [key]: value })),
    lists,
    addToList,
    removeFromList,
    ranges,
    setRange,
    facilities,
    setFacilities,
    dates,
    setDate: (field: keyof Range, value: string) => setDates((d) => ({ ...d, [field]: value })),
    dateTimes,
    setDateTime: (field: keyof Range, value: string) => setDateTimes((d) => ({ ...d, [field]: value })),
    qualifier,
    setQualifier: (mnemonic: string, name?: string) => {
      if (name) setNames((n) => ({ ...n, [mnemonic.toUpperCase()]: name }));
      setQualifier(mnemonic);
    },
    nameOf: (mnemonic: string) => names[mnemonic.toUpperCase()] ?? mnemonic,
    missing,
    build,
  };
}
