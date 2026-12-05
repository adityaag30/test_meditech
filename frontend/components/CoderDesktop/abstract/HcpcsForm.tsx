"use client";

import { useId, useState, type ReactNode } from "react";
import { DateModal } from "@/components/common/DateModal";
import { LookupField } from "@/components/common/LookupField";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import { AbstractLookup, type AbstractLookupKind } from "./AbstractLookups";
import { CodeGrid, type CodeGridColumn } from "./CodeGrid";
import { resolveName } from "./resolve";
import { useAbstractSession, type HcpcsRow } from "./session";
import type { CodedName } from "./types";
import styles from "./Abstract.module.css";

type ListKey = "modifiers" | "surgeons" | "anesthesia" | "anesthetists";
type Lookup = { kind: "code" } | { kind: "subcategory" } | { kind: "list"; list: ListKey; row: number };

const LIST_LOOKUP: Record<ListKey, AbstractLookupKind> = {
  modifiers: "modifier",
  surgeons: "provider",
  anesthesia: "anesthesia",
  anesthetists: "provider",
};

/** Body of Enter/Edit HCPCS/CPTs (and Edit Abstract → HCPCS/CPT): the code list and the current line. */
export function HcpcsForm() {
  const { draft, edit, abstract, account } = useAbstractSession();
  const ids = useId();
  const [row, setRow] = useState(0);
  const [lists, setLists] = useState<Record<ListKey, number>>({ modifiers: 0, surgeons: 0, anesthesia: 0, anesthetists: 0 });
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [dateOpen, setDateOpen] = useState(false);
  const [dateText, setDateText] = useState<string | null>(null);
  if (!draft) return null;
  const version = abstract?.hcpcs_version ?? "";
  const rows = draft.hcpcs;
  const line = rows[row];
  const blank = (): HcpcsRow => ({
    service_date: account.admit_at.slice(0, 10), code: "", name: "", asc_group: "", quantity: "1", subcategory: "",
    subcategory_name: "", asa_code: "", modifiers: [], surgeons: [], anesthesia: [], anesthetists: [],
  });
  const setLine = (change: (r: HcpcsRow) => HcpcsRow) =>
    edit((d) => {
      const next = [...d.hcpcs];
      next[row] = change(next[row] ?? blank());
      return { ...d, hcpcs: next };
    });

  const listColumns: CodeGridColumn<HcpcsRow>[] = [
    { label: "Date", width: 165, kind: "readonly", get: (r) => formatDateOnly(r.service_date) },
    { label: "HCPCS/CPT", width: 165, kind: "readonly", get: (r) => r.code },
    { label: "Name", width: 555, kind: "readonly", get: (r) => r.name },
    { label: "Principal Surgeon", width: 310, kind: "readonly", get: (r) => r.surgeons[0]?.name ?? "" },
    { label: "Src", width: 80, kind: "readonly", get: (r) => (r.code ? "ABS" : "") },
  ];

  const listGrid = (key: ListKey, label: string, withName: boolean) => {
    const items = line?.[key] ?? [];
    const columns: CodeGridColumn<CodedName>[] = withName
      ? [
          {
            label, width: 165, kind: "lookup", get: (c) => c.mnemonic,
            set: (c, v) => ({ mnemonic: String(v), name: "" }),
            onLookup: (i) => setLookup({ kind: "list", list: key, row: i }),
            onCommit: (i, v) => {
              void resolveName("hcpcs-cpt-modifier", v, null).then((name) =>
                setLine((r) => ({ ...r, [key]: r[key].map((c, j) => (j === i ? { ...c, name } : c)) })),
              );
            },
          },
          { label: "Name", width: 400, kind: "readonly", get: (c) => c.name },
        ]
      : [
          {
            label, width: 560, kind: "lookup", pickOnly: true, get: (c) => c.name,
            onLookup: (i) => setLookup({ kind: "list", list: key, row: i }),
          },
        ];
    return (
      <CodeGrid
        label={label}
        columns={columns}
        rows={items}
        onChange={(next) => setLine((r) => ({ ...r, [key]: next }))}
        blank={() => ({ mnemonic: "", name: "" })}
        visibleRows={3}
        current={lists[key]}
        onCurrent={(i) => setLists((l) => ({ ...l, [key]: i }))}
        tools="full"
        plainHeader
        className={styles.boxGrid}
      />
    );
  };

  const field = (id: string, label: string, control: ReactNode, required = false) => (
    <div className={styles.formRow}>
      <label htmlFor={`${ids}-${id}`}>
        {required ? <span aria-hidden="true">* </span> : null}
        {label}
      </label>
      {control}
    </div>
  );
  const readonly = (label: string, value: string) => (
    <div className={styles.formRow}>
      <span>{label}</span>
      <output className={styles.readonlyValue} aria-label={label}>{value}</output>
    </div>
  );

  return (
    <div className={styles.hcpcsForm}>
      <dl className={`${styles.labelBox} ${styles.versionBox}`}>
        <dt>HCPCS/CPT Version</dt>
        <dd>{version}</dd>
      </dl>
      <CodeGrid
        label="HCPCS/CPT Codes"
        title={`HCPCS/CPT Codes  (${rows.filter((r) => r.code).length} Total)`}
        columns={listColumns}
        rows={rows}
        onChange={(next) => edit((d) => ({ ...d, hcpcs: next }))}
        blank={blank}
        visibleRows={4}
        current={row}
        onCurrent={(i) => {
          setRow(i);
          setDateText(null);
        }}
        tools="full"
        numbered
        className={styles.codesGrid}
      />

      <fieldset className={styles.lineForm} aria-label="HCPCS/CPT line">
        {field(
          "date",
          "Date",
          <LookupField
            id={`${ids}-date`}
            lookupLabel="Pick Date"
            value={dateText ?? (line ? formatDateOnly(line.service_date) : formatDateOnly(blank().service_date))}
            maxLength={10}
            onChange={(e) => setDateText(e.target.value)}
            onBlur={() => {
              const iso = dateText ? parseShortDate(dateText) : null;
              if (iso) setLine((r) => ({ ...r, service_date: iso }));
              setDateText(null);
            }}
            onLookup={() => setDateOpen(true)}
          />,
          true,
        )}
        {field(
          "code",
          "HCPCS/CPT",
          <LookupField
            id={`${ids}-code`}
            lookupLabel="Look up HCPCS/CPT"
            value={line?.code ?? ""}
            maxLength={16}
            onChange={(e) => setLine((r) => ({ ...r, code: e.target.value.toUpperCase(), name: "" }))}
            onBlur={(e) => {
              const code = e.target.value;
              void resolveName("hcpcs-cpt", code, version).then((name) => setLine((r) => ({ ...r, name })));
            }}
            onLookup={() => setLookup({ kind: "code" })}
          />,
        )}
        {readonly("Name", line?.name ?? "")}
        {readonly("ASC Group", line?.asc_group ?? "")}
        {field(
          "subcategory",
          "Subcategory",
          <LookupField
            id={`${ids}-subcategory`}
            lookupLabel="Look up Charge Category"
            value={line?.subcategory ?? ""}
            maxLength={8}
            onChange={(e) => setLine((r) => ({ ...r, subcategory: e.target.value, subcategory_name: "" }))}
            onBlur={(e) => {
              const v = e.target.value;
              void resolveName("charge-category", v, null).then((n) => setLine((r) => ({ ...r, subcategory_name: n })));
            }}
            onLookup={() => setLookup({ kind: "subcategory" })}
          />,
        )}
        {readonly("Name", line?.subcategory_name ?? "")}
        {field(
          "qty",
          "Quantity",
          <input
            id={`${ids}-qty`}
            className={styles.textInput}
            inputMode="numeric"
            maxLength={3}
            value={line?.quantity ?? "1"}
            onChange={(e) => setLine((r) => ({ ...r, quantity: e.target.value.replace(/\D/g, "") }))}
          />,
        )}
        {field(
          "asa",
          "ASA Code",
          <input
            id={`${ids}-asa`}
            className={styles.textInput}
            maxLength={16}
            value={line?.asa_code ?? ""}
            onChange={(e) => setLine((r) => ({ ...r, asa_code: e.target.value.toUpperCase() }))}
          />,
        )}
      </fieldset>

      <div className={styles.lineGrids}>
        {listGrid("modifiers", "Modifier", true)}
        {listGrid("surgeons", "Surgeon (1st Surgeon is Principal Surgeon)", false)}
        {listGrid("anesthesia", "Anesthesia", false)}
        {listGrid("anesthetists", "Anesthetist", false)}
      </div>

      {lookup ? (
        <AbstractLookup
          kind={lookup.kind === "code" ? "hcpcs" : lookup.kind === "subcategory" ? "charge-category" : LIST_LOOKUP[lookup.list]}
          version={version}
          onClose={() => setLookup(null)}
          onConfirm={(picked) => {
            setLookup(null);
            if (picked.length === 0) return;
            if (lookup.kind === "code") {
              setLine((r) => ({ ...r, code: picked[0].mnemonic, name: picked[0].name }));
            } else if (lookup.kind === "subcategory") {
              setLine((r) => ({ ...r, subcategory: picked[0].mnemonic, subcategory_name: picked[0].name }));
            } else {
              const { list, row: at } = lookup;
              const chosen = picked.map((p) => ({ mnemonic: p.mnemonic, name: p.name }));
              setLine((r) => {
                const next = [...r[list]];
                next.splice(at, at < next.length ? 1 : 0, ...chosen);
                return { ...r, [list]: next };
              });
            }
          }}
        />
      ) : null}
      <DateModal
        open={dateOpen}
        value={line?.service_date ?? null}
        onClose={() => setDateOpen(false)}
        onConfirm={(iso) => {
          setDateOpen(false);
          setLine((r) => ({ ...r, service_date: iso }));
        }}
      />
    </div>
  );
}
