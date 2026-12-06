"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import useSWRMutation from "swr/mutation";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { FacilityLookup } from "@/components/common/FacilityLookup";
import { PrintDestinationModal, type PrintDestinationChoice } from "@/components/common/PrintDestinationModal";
import { requireDefinition } from "@/lib/dictionaries";
import { dictionaryKeys, dictionaryRoutes, type ReportRun } from "@/lib/dictionaries/api";
import type { LookupSort } from "@/components/common/LookupModal";
import type { ReportItem } from "@/lib/dictionaries/types";
import { mutationFetcher } from "@/lib/fetcher";
import { DictionaryChrome } from "./DictionaryChrome";
import { EntryLookup } from "./EntryLookup";
import { errorLines } from "./errors";
import { VersionLookup } from "./VersionLookup";
import { CheckGroup, EntryListBox, RadioGroup, RangeFields } from "./ReportFields";
import { DateRangeFields, DateTimeRangeFields, KeyFieldRow } from "./ReportKeyFields";
import { useDictionary } from "./useDictionary";
import { useReportCriteria } from "./useReportCriteria";
import styles from "./Report.module.css";

type LookupState =
  | { kind: "list"; key: string; dictionary: string; label: string; category?: string; sort?: LookupSort }
  | { kind: "range"; key: string; field: "from" | "thru"; dictionary: string; label: string; category?: string; sort?: LookupSort }
  | { kind: "facility" }
  | { kind: "version" }
  | { kind: "date"; field: "from" | "thru" }
  | { kind: "dateTime"; field: "from" | "thru" }
  | { kind: "qualifier" }
  | null;

/**
 * Report criteria screen of any dictionary (`audit`: the Audit criteria of a dictionary that has them);
 * OK → Print Destination → preview.
 */
export function DictionaryReportScreen({
  slug,
  version: requested,
  audit = false,
}: {
  slug: string;
  version?: string;
  audit?: boolean;
}) {
  const def = requireDefinition(slug);
  const router = useRouter();
  const { info, version, versionInfo, versions } = useDictionary(slug, requested ?? null);
  const items = (audit ? def.audit?.items : undefined) ?? def.report.items;
  // The report's Version opens empty (focused) until one is picked (`?version=`).
  const versionChosen = Boolean(requested);
  const form = useReportCriteria(items, def.qualifier?.label, versionChosen);
  const [lookup, setLookup] = useState<LookupState>(null);
  const [dialog, setDialog] = useState<string[] | null>(null);
  const [printing, setPrinting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  // Arrival focus: the empty "* Version" takes it itself; otherwise the first group's chosen option.
  useEffect(() => {
    if (document.activeElement && document.activeElement !== document.body) return;
    formRef.current?.querySelector<HTMLInputElement>('input[type="radio"]:checked')?.focus();
  }, []);
  const { trigger: runReport, isMutating } = useSWRMutation(dictionaryKeys.reports(slug), mutationFetcher<ReportRun>);

  const onOk = () => {
    const missing = form.missing();
    if (missing.length) setDialog(missing);
    else setPrinting(true);
  };

  const onPrint = async ({ destination, copies }: PrintDestinationChoice) => {
    const { criteria, format } = form.build();
    try {
      const run = await runReport({ version, criteria, report_format: format, destination, copies });
      setPrinting(false);
      if (run) router.push(dictionaryRoutes.preview(slug, run.id));
    } catch (err) {
      setPrinting(false);
      setDialog(errorLines(err));
    }
  };

  const lookupTitle = (dictionary: string, label: string) => {
    if (dictionary === "code-edit") return "Abstracting Code Edit Lookup";
    const base = dictionary === slug && info ? info.lookup_title : `${label} Lookup`;
    return `${base}${dictionary === slug && info?.versioned && version ? ` - ${version}` : ""}`;
  };
  const changeVersion = (text: string) => {
    const wanted = text.toUpperCase().replace(/^VERSION\s+/, "");
    const match = versions.find((v) => v.mnemonic.toUpperCase() === wanted);
    if (match) router.replace(dictionaryRoutes.report(slug, match.mnemonic));
    else setDialog([`${text || "Version"} is not a valid version.`]);
  };

  const render = (item: ReportItem, i: number): ReactNode => {
    switch (item.kind) {
      case "version":
        if (item.editable)
          return (
            <KeyFieldRow
              key={i}
              label="Version"
              value={versionChosen ? (versionInfo?.name ?? "") : ""}
              autoFocusEmpty
              onSubmit={changeVersion}
              onLookup={() => setLookup({ kind: "version" })}
            />
          );
        return (
          <div key={i} className={styles.versionRow}>
            <span className={styles.versionLabel} id={`${slug}-report-version`}>
              Version
            </span>
            <span className={styles.versionValue} aria-labelledby={`${slug}-report-version`}>
              {versionInfo?.name ?? ""}
            </span>
          </div>
        );
      case "dates":
        return (
          <DateRangeFields
            key={i}
            from={form.dates.from}
            thru={form.dates.thru}
            fromRequired={item.fromRequired ?? true}
            onChange={form.setDate}
            onLookup={(field) => setLookup({ kind: "date", field })}
          />
        );
      case "dateTimes":
        return (
          <DateTimeRangeFields
            key={i}
            from={form.dateTimes.from}
            thru={form.dateTimes.thru}
            onChange={form.setDateTime}
            onLookup={(field) => setLookup({ kind: "dateTime", field })}
          />
        );
      case "checks":
        return (
          <CheckGroup
            key={i}
            label={`${info?.title ?? def.title} audit transactions`}
            boxes={item.boxes}
            values={form.values}
            onChange={form.setValue}
          />
        );
      case "qualifier":
        return def.qualifier ? (
          <KeyFieldRow
            key={i}
            label={def.qualifier.label}
            value={form.qualifier ? form.nameOf(form.qualifier) : ""}
            onSubmit={(text) => form.setQualifier(text)}
            onLookup={() => setLookup({ kind: "qualifier" })}
          />
        ) : null;
      case "radios":
        return (
          <div key={i} className={styles.radioRow}>
            {item.groups.map((g) => (
              <RadioGroup key={g.key} def={g} value={form.values[g.key] ?? g.default} onChange={(v) => form.setValue(g.key, v)} />
            ))}
          </div>
        );
      case "entryList": {
        const range = form.ranges[item.key] ?? { from: "", thru: "" };
        return (
          <div key={i} className={def.report.layout === "wide" ? styles.listSection : styles.listInline}>
            <EntryListBox
              label={item.label}
              items={(form.lists[item.key] ?? []).map((m) => ({ key: m, label: item.showNames ? form.nameOf(m) : m }))}
              onAdd={(m) => form.addToList(item.key, [m])}
              onRemove={(m) => form.removeFromList(item.key, m)}
              onLookup={() =>
                setLookup({ kind: "list", key: item.key, dictionary: item.dictionary, label: item.label, category: item.category, sort: item.sort })
              }
              rowTools={Boolean(item.rowTools)}
              wide={item.wideList}
              width={item.listWidth}
            />
            <RangeFields
              inputWidth={item.rangeInputWidth}
              label={item.label}
              required={form.values[item.includeKey] === "range"}
              from={range.from}
              thru={range.thru}
              onChange={(field, value) => form.setRange(item.key, field, value)}
              onLookup={(field) =>
                setLookup({ kind: "range", key: item.key, field, dictionary: item.dictionary, label: item.label, category: item.category, sort: item.sort })
              }
            />
          </div>
        );
      }
      case "facilities":
        return (
          <div key={i} className={styles.facilitySection}>
            <EntryListBox
              label="Facility"
              wide
              items={form.facilities.map((f) => ({ key: f.mnemonic, label: f.name }))}
              onAdd={(m) => setLookup(m ? { kind: "facility" } : null)}
              onRemove={(m) => form.setFacilities(form.facilities.filter((f) => f.mnemonic !== m))}
              onLookup={() => setLookup({ kind: "facility" })}
              rowTools
            />
          </div>
        );
      case "panel":
        return (
          <div key={i} className={styles.panel}>
            {item.items.map(render)}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <DictionaryChrome
      def={def}
      info={info}
      mode={audit ? "audit" : "report"}
      version={version}
      footer={{
        start: info?.versioned ? (
          <Button disabled={!versionChosen} onClick={() => setLookup({ kind: "version" })}>
            Change Version
          </Button>
        ) : null,
        end: (
          <Button onClick={onOk} disabled={isMutating}>
            OK
          </Button>
        ),
      }}
    >
      <form
        ref={formRef}
        className={`${styles.criteria} ${audit ? styles.audit : def.report.layout === "wide" ? styles.wide : styles.compact}`}
        aria-label={`${info?.title ?? def.title} ${audit ? "audit" : "report"} criteria`}
        onSubmit={(e) => {
          e.preventDefault();
          onOk();
        }}
      >
        {items.map(render)}
      </form>

      {lookup?.kind === "list" || lookup?.kind === "range" ? (
        <EntryLookup
          open
          slug={lookup.dictionary}
          title={lookupTitle(lookup.dictionary, lookup.label)}
          version={lookup.dictionary === slug ? version : null}
          multiple={lookup.kind === "list"}
          category={lookup.category}
          defaultSort={lookup.sort}
          onClose={() => setLookup(null)}
          onConfirm={(rows) => {
            if (lookup.kind === "list") form.addToList(lookup.key, rows.map((r) => r.mnemonic), rows);
            else if (rows[0]) form.setRange(lookup.key, lookup.field, rows[0].mnemonic);
            setLookup(null);
          }}
        />
      ) : null}
      <FacilityLookup
        open={lookup?.kind === "facility"}
        initialSelected={form.facilities}
        onClose={() => setLookup(null)}
        onConfirm={(rows) => {
          form.setFacilities(rows);
          setLookup(null);
        }}
      />
      <VersionLookup
        open={lookup?.kind === "version"}
        slug={slug}
        info={info}
        onClose={() => setLookup(null)}
        onConfirm={(m) => {
          setLookup(null);
          router.replace(dictionaryRoutes.report(slug, m));
        }}
      />
      {def.qualifier ? (
        <EntryLookup
          open={lookup?.kind === "qualifier"}
          slug={def.qualifier.dictionary}
          title={`${def.qualifier.label} Lookup`}
          version={null}
          onClose={() => setLookup(null)}
          onConfirm={(rows) => {
            if (rows[0]) form.setQualifier(rows[0].mnemonic, rows[0].name);
            setLookup(null);
          }}
        />
      ) : null}
      <DateModal
        open={lookup?.kind === "date"}
        value={lookup?.kind === "date" ? form.dates[lookup.field] || null : null}
        onClose={() => setLookup(null)}
        onConfirm={(d) => {
          if (lookup?.kind === "date") form.setDate(lookup.field, d);
          setLookup(null);
        }}
      />
      <DateModal
        withTime
        open={lookup?.kind === "dateTime"}
        value={lookup?.kind === "dateTime" ? form.dateTimes[lookup.field] || null : null}
        onClose={() => setLookup(null)}
        onConfirm={(d) => {
          if (lookup?.kind === "dateTime") form.setDateTime(lookup.field, d);
          setLookup(null);
        }}
      />
      <PrintDestinationModal open={printing} busy={isMutating} onClose={() => setPrinting(false)} onConfirm={onPrint} />
      <ErrorDialog open={dialog !== null} lines={dialog ?? []} onClose={() => setDialog(null)} />
    </DictionaryChrome>
  );
}
