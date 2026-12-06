"use client";

import { useEffect, useId, useState, type RefObject } from "react";
import useSWR from "swr";
import { FieldGrid, FieldText } from "@/components/common/FieldGrid";
import { LookupField } from "@/components/common/LookupField";
import { LookupModal } from "@/components/common/LookupModal";
import { dictionaryKeys, type EffectiveDate, type EntryDetail, type Page } from "@/lib/dictionaries/api";
import type { DatedValuesDef } from "@/lib/dictionaries/types";
import { fetcher } from "@/lib/fetcher";
import { formatCompactDate, formatDateOnly } from "@/lib/formatDate";
import styles from "./DatedValues.module.css";
import boxStyles from "./Dictionary.module.css";

interface DateRow {
  id: string;
  effective_date: string;
}

export interface DatedValuesProps {
  slug: string;
  def: DatedValuesDef;
  version: string | null;
  entry?: EntryDetail;
  /** Qualifier (ABS financial class) mnemonic and name, when the dictionary has one. */
  qualifier: { mnemonic: string; name: string } | null;
  dateRef: RefObject<HTMLInputElement | null>;
  wide: boolean;
}

function rowsOf(entry: EntryDetail | undefined, def: DatedValuesDef, qualifier: string | null): string[][] {
  const raw = entry?.attributes[def.attribute];
  if (!Array.isArray(raw)) return [];
  const rows = raw.filter((r): r is string[] => Array.isArray(r));
  if (def.qualifierColumn === undefined || !qualifier) return def.qualifierColumn === undefined ? rows : [];
  return rows.filter((r) => (r[def.qualifierColumn ?? 0] ?? "").toUpperCase() === qualifier.toUpperCase());
}

const toCompact = (iso: string) => iso.replaceAll("-", "");

/** Effective Date box plus the values in effect on that date (DRG Cost Weight and LOS, DRG Reimbursement Rate). */
export function DatedValues({ slug, def, version, entry, qualifier, dateRef, wide }: DatedValuesProps) {
  const dateId = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [lookupOpen, setLookupOpen] = useState(false);
  const rows = rowsOf(entry, def, qualifier?.mnemonic ?? null);
  const canPick = Boolean(entry && (def.qualifierColumn === undefined || qualifier));
  const datesKey = canPick && entry ? dictionaryKeys.effectiveDates(slug, entry.mnemonic, version, qualifier?.mnemonic ?? null) : null;
  const { data: dates } = useSWR<Page<EffectiveDate> | undefined>(datesKey, fetcher<Page<EffectiveDate>>);

  useEffect(() => {
    setPicked(null);
    setText("");
  }, [entry?.id, qualifier?.mnemonic]);

  const choose = (iso: string) => {
    setPicked(toCompact(iso));
    setText(formatDateOnly(iso));
  };
  const submitText = () => {
    const match = dates?.items.find((d) => formatDateOnly(d.effective_date) === text.trim());
    if (match) choose(match.effective_date);
  };

  const current = picked ? rows.filter((r) => r[def.dateColumn] === picked) : [];
  const latestDate = rows.reduce<string | null>((max, r) => (!max || r[def.dateColumn] > max ? r[def.dateColumn] : max), null);
  const latest = latestDate ? rows.filter((r) => r[def.dateColumn] === latestDate) : [];
  const title = def.dateLookupTitle.replace("{qualifier}", qualifier?.name ?? "");

  return (
    <>
      <div
        className={`${boxStyles.box} ${boxStyles.keyBox} ${wide ? boxStyles.wideBox : styles.dateBox} ${
          def.joinKey ? styles.joined : ""
        }`}
      >
        <label htmlFor={dateId} className={boxStyles.boxLabel}>
          {def.required ? <span aria-hidden="true">* </span> : null}
          Effective Date
        </label>
        <LookupField
          ref={dateRef}
          id={dateId}
          lookupLabel="Look up Effective Date"
          value={text}
          readOnly={!canPick}
          onChange={(e) => setText(e.target.value)}
          onLookup={() => setLookupOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitText();
            }
          }}
        />
      </div>

      {def.layout === "compare" ? (
        <div className={styles.compare}>
          <ValueTable heading="Values for DRG Data" def={def} row={current[0]} />
          <ValueTable heading="View Latest Data" def={def} row={latest[0]} />
        </div>
      ) : (
        <RateValues entry={entry} def={def} row={current[0]} picked={picked} />
      )}

      <LookupModal<DateRow, EffectiveDate>
        open={lookupOpen}
        title={title}
        onClose={() => setLookupOpen(false)}
        sortOptions={[]}
        width={def.layout === "compare" ? 1100 : 940}
        buildKey={() => datesKey}
        transform={(d) => ({ id: d.effective_date, effective_date: formatDateOnly(d.effective_date) })}
        columns={[{ key: "effective_date", label: def.dateHeader, width: "110px" }]}
        getId={(r) => r.id}
        onConfirm={(picks) => {
          setLookupOpen(false);
          if (picks[0]) choose(picks[0].id);
        }}
      />
    </>
  );
}

function ValueTable({ heading, def, row }: { heading: string; def: DatedValuesDef; row: string[] | undefined }) {
  const headingId = useId();
  return (
    <section className={styles.valueTable} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {heading}
      </h2>
      <FieldGrid
        className={styles.grid}
        labelWidth="minmax(0, 1.4fr)"
        valueWidth="minmax(0, 1fr)"
        rows={[
          { id: "date", label: "Effective Date", value: <FieldText>{row ? formatCompactDate(row[def.dateColumn]) : ""}</FieldText> },
          ...def.values.map((v) => ({
            id: `c${v.column}`,
            label: v.label,
            value: <FieldText>{row?.[v.column] ?? ""}</FieldText>,
          })),
        ]}
      />
    </section>
  );
}

function RateValues({
  entry,
  def,
  row,
  picked,
}: {
  entry?: EntryDetail;
  def: DatedValuesDef;
  row: string[] | undefined;
  picked: string | null;
}) {
  const raw = entry?.attributes.facility_rates;
  const facilities = (Array.isArray(raw) ? raw.filter((r): r is string[] => Array.isArray(r)) : []).filter((r) => r[0] === picked);
  const [selected, setSelected] = useState(0);
  useEffect(() => setSelected(0), [picked]);
  const filler = Math.max(0, 3 - facilities.length);
  const rate = def.values[0];

  return (
    <div className={styles.rate}>
      <FieldGrid
        className={styles.rateBar}
        labelWidth="minmax(0, 352px)"
        valueWidth="minmax(0, 337px)"
        rows={[{ id: "standard", label: rate.label, value: <FieldText>{row?.[rate.column] ?? ""}</FieldText> }]}
      />
      <div className={styles.facilityGrid}>
        <table>
          <thead>
            <tr>
              <th scope="col">
                Facility <span aria-hidden="true">▾</span>
              </th>
              <th scope="col">Active</th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((f, i) => (
              <tr key={`${f[1]}-${i}`} className={i === selected ? styles.rowOn : undefined}>
                <td>
                  <button type="button" className={styles.cellButton} aria-pressed={i === selected} onClick={() => setSelected(i)}>
                    {f[1]}
                  </button>
                </td>
                <td>{f[2] === "Y" ? "Y" : "N"}</td>
              </tr>
            ))}
            {Array.from({ length: filler }, (_, i) => (
              <tr key={`empty-${i}`} aria-hidden="true">
                <td />
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FieldGrid
        className={styles.facilityRate}
        labelWidth="max-content"
        valueWidth="minmax(0, 337px)"
        rows={[
          {
            id: "facility-rate",
            label: "Facility Rate if different than standard",
            value: <FieldText>{facilities[selected]?.[3] ?? ""}</FieldText>,
          },
        ]}
      />
    </div>
  );
}
