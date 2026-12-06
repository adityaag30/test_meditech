"use client";

import { useState, type CSSProperties } from "react";
import { CodeLookup } from "./CodeLookup";
import { Fields, LookupInput, OptionSelect, Panel, textField, yesNoField, type ParamField } from "./ParamFields";
import { ParamGrid } from "./ParamGrid";
import type { ParamTabProps } from "./tabProps";
import type { DispositionCategory, LosMethod, QueryParameters, SortOrder } from "./types";
import styles from "./Parameters.module.css";

/** Main: Main Provider Options and the PRE status setting. */
export function MainTab({ value, editing, onChange }: ParamTabProps) {
  const main = value.main;
  const set = (patch: Partial<typeof main>) => onChange({ main: { ...main, ...patch } });
  const attending: ParamField = {
    id: "attending",
    label: "Attending Provider Display Duration",
    text: main.attending_provider_display_duration,
    control: (id) => (
      <OptionSelect
        id={id}
        value={main.attending_provider_display_duration}
        options={[
          ["", ""],
          ["Yes", "Yes"],
        ]}
        onChange={(v) => set({ attending_provider_display_duration: v })}
        focusOnMount
      />
    ),
  };
  return (
    <div className={styles.column} style={{ "--form-left": editing ? "33vw" : "26vw" } as CSSProperties}>
      <Panel caption="Main Provider Options" width={editing ? 520 : 850}>
        <Fields
          editing={editing}
          leftLabels
          fields={[attending, textField("auto", "Auto Calculate Main Provider", main.auto_calculate_main_provider)]}
        />
      </Panel>
      <Fields
        editing={editing}
        leftLabels
        boxed
        width={editing ? 630 : 870}
        fields={[
          yesNoField("suppress", "Suppress PRE Status Accounts from Name Lookup", main.suppress_pre_status, (v) =>
            set({ suppress_pre_status: v }),
          ),
        ]}
      />
    </div>
  );
}

const CATEGORIES: DispositionCategory[] = ["EXP", "HOME", "XFER", "OTH"];

/** Stat Reports: report age ranges, discharge disposition categories, rank and LOS options. */
export function StatReportsTab({ value, editing, onChange }: ParamTabProps) {
  const [ageRow, setAgeRow] = useState<number | null>(0);
  const [dispRow, setDispRow] = useState<number | null>(0);
  const main = value.main;
  const ages = value.age_ranges;
  const setAge = (i: number, patch: Partial<(typeof ages)[number]>) =>
    onChange({ age_ranges: ages.map((a, k) => (k === i ? { ...a, ...patch } : a)) });
  const ageCell = (i: number, key: "lower_age_limit" | "name", label: string, max: number) =>
    editing ? (
      <input
        className={styles.cellInput}
        aria-label={`${label}, row ${i + 1}`}
        value={ages[i][key]}
        maxLength={max}
        onFocus={() => setAgeRow(i)}
        onChange={(e) => setAge(i, { [key]: e.target.value })}
      />
    ) : (
      ages[i][key]
    );
  return (
    <div className={styles.column} style={{ "--form-left": "24vw" } as CSSProperties}>
      <ParamGrid
        title="Statistical Report Age Ranges"
        columns={[
          { label: "Lower Age Limit", width: "28%", required: true },
          { label: "Name", required: true },
        ]}
        rows={ages.map((_, i) => [ageCell(i, "lower_age_limit", "Lower Age Limit", 10), ageCell(i, "name", "Name", 10)])}
        visibleRows={5}
        width={680}
        selected={ageRow}
        onSelect={editing ? undefined : setAgeRow}
        tools={
          editing
            ? {
                onAdd: () => {
                  onChange({ age_ranges: [...ages, { lower_age_limit: "", name: "" }] });
                  setAgeRow(ages.length);
                },
                onRemove:
                  ageRow !== null && ageRow < ages.length
                    ? () => {
                        onChange({ age_ranges: ages.filter((_, k) => k !== ageRow) });
                        setAgeRow(null);
                      }
                    : undefined,
              }
            : undefined
        }
      />
      <Fields
        editing={editing}
        leftLabels
        boxed
        width={690}
        fields={[
          {
            id: "age-for-reports",
            label: "Age Range for Reports",
            required: true,
            text: main.age_range_for_reports,
            control: (id) => (
              <OptionSelect
                id={id}
                value={main.age_range_for_reports}
                options={[
                  ["Lower Age Limit", "Lower Age Limit"],
                  ["Name", "Name"],
                ]}
                onChange={(v) => onChange({ main: { ...main, age_range_for_reports: v } })}
              />
            ),
          },
        ]}
      />
      <ParamGrid
        title="Statistical Discharge Disposition Categories"
        columns={[{ label: "Discharge Disposition" }, ...CATEGORIES.map((c) => ({ label: c, width: "90px", center: true }))]}
        rows={value.disch_dispositions.map((d, i) => [
          d.disposition,
          ...CATEGORIES.map((c) => (
            <input
              key={c}
              type="radio"
              className={styles.radio}
              name={`disposition-${i}`}
              aria-label={`${c}, ${d.disposition}`}
              checked={d.category === c}
              aria-readonly={!editing || undefined}
              onChange={() =>
                editing &&
                onChange({
                  disch_dispositions: value.disch_dispositions.map((x, k) => (k === i ? { ...x, category: c } : x)),
                })
              }
            />
          )),
        ])}
        visibleRows={10}
        width={955}
        selected={dispRow}
        onSelect={setDispRow}
      />
      <Fields
        editing={editing}
        leftLabels
        boxed
        width={765}
        fields={[
          {
            id: "rank",
            label: "Default Sort Order for Rank List",
            text: { A: "Ascending", D: "Descending", "": "" }[main.rank_sort_order],
            control: (id) => (
              <OptionSelect<SortOrder>
                id={id}
                value={main.rank_sort_order}
                options={[
                  ["A", "Ascending"],
                  ["D", "Descending"],
                ]}
                onChange={(v) => onChange({ main: { ...main, rank_sort_order: v } })}
              />
            ),
          },
          {
            id: "los",
            label: "Standard LOS",
            text: main.standard_los,
            control: (id) => (
              <OptionSelect<LosMethod>
                id={id}
                value={main.standard_los}
                options={[
                  ["Arithmetic", "Arithmetic"],
                  ["Geometric", "Geometric"],
                ]}
                onChange={(v) => onChange({ main: { ...main, standard_los: v } })}
              />
            ),
          },
        ]}
      />
    </div>
  );
}

type QueryKey = keyof QueryParameters;

const QUERY_SECTIONS: Array<[string, Array<[QueryKey, string]>]> = [
  [
    "Newborn Data",
    [
      ["apgar_1_min", "Apgar 1 Min"],
      ["apgar_5_min", "Apgar 5 Min"],
      ["ventilator_days", "Ventilator Days"],
      ["weight", "Weight"],
      ["gestational_age", "Gestational Age"],
    ],
  ],
  [
    "Maternity Data",
    [
      ["length_of_labor", "Length of Labor"],
      ["delivery_date", "Delivery Date"],
      ["delivery_time", "Delivery Time"],
      ["delivery_method", "Delivery Method"],
    ],
  ],
  [
    "Expired Data",
    [
      ["within_48_hours", "Within 48 Hours"],
      ["in_or_post_op", "In OR or Post OP"],
      ["autopsy", "Autopsy"],
      ["coroner", "Coroner"],
    ],
  ],
];

/** Queries: customer-defined queries other applications answer, read into the abstract. */
export function QueriesTab({ value, editing, onChange, names, addNames }: ParamTabProps) {
  const [lookup, setLookup] = useState<{ key: QueryKey; search: string } | null>(null);
  const queryNames = names["abs-query"] ?? {};
  const text = (code: string) => (code ? `${queryNames[code] ?? ""} [${code}]` : "");
  return (
    <div className={[styles.column, styles.centered].join(" ")}>
      <h2 className={styles.title}>Queries Read From Other Applications</h2>
      {QUERY_SECTIONS.map(([caption, rows]) => (
        <Panel key={caption} caption={caption} width={1045}>
          <Fields
            editing={editing}
            labelWidth="166px"
            fields={rows.map(([key, label]) => ({
              id: key,
              label,
              text: text(value.queries[key]),
              control: (id) => (
                <LookupInput
                  id={id}
                  text={text(value.queries[key])}
                  lookupLabel={`${label} lookup`}
                  onLookup={(search) => setLookup({ key, search })}
                />
              ),
            }))}
          />
        </Panel>
      ))}
      <CodeLookup
        open={lookup !== null}
        onClose={() => setLookup(null)}
        slug="abs-query"
        title="Query Lookup"
        hideOk
        showUnselectAll={false}
        initialSearch={lookup?.search}
        sortOptions={["identifier", "mnemonic", "name", "any_word"]}
        sortLabels={{ name: "Text" }}
        attrs={["identifier"]}
        columns={(sort) =>
          sort === "identifier"
            ? [
                { key: "identifier", label: "Identifier", width: "minmax(0, 1fr)" },
                { key: "mnemonic", label: "Mnemonic", width: "140px" },
                { key: "name", label: "Text", width: "minmax(0, 2fr)" },
              ]
            : [
                { key: "name", label: "Text", width: "minmax(0, 2fr)" },
                { key: "mnemonic", label: "Mnemonic", width: "160px" },
              ]
        }
        onConfirm={(rows) => {
          const row = rows[0];
          if (!lookup || !row) return;
          addNames("abs-query", rows);
          onChange({ queries: { ...value.queries, [lookup.key]: row.mnemonic } });
        }}
      />
    </div>
  );
}
