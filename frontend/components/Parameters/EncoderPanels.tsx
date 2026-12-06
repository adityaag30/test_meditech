"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { Modal } from "@/components/common/Modal";
import { formatDateOnly } from "@/lib/formatDate";
import { CodeLookup } from "./CodeLookup";
import { Fields, LookupInput, Panel, TextInput } from "./ParamFields";
import { ParamGrid } from "./ParamGrid";
import type { CodeName, EncoderDate, GrouperRow } from "./types";
import styles from "./Parameters.module.css";

export interface DatedGroupersProps {
  dates: EncoderDate[];
  onChange: (dates: EncoderDate[]) => void;
  editing: boolean;
  /** Mnemonic → name of the field map types / financial classes. */
  names: Record<string, Record<string, string>>;
  addNames: (slug: string, rows: CodeName[]) => void;
  onError: (lines: string[]) => void;
  /** ABS Fin. Class Override: the date carries an "Abs Financial Class - Primary" field. */
  override?: boolean;
}

const emptyDate = (iso: string): EncoderDate => ({
  effective_date: iso,
  fin_classes: [],
  groupers: [],
  field_map_type: "",
  disch_disp_map: "",
});

/** Effective Date list beside its Num / Grouper / Payer grid, field map settings and Copy From Effective Date. */
export function DatedGroupers({ dates, onChange, editing, names, addNames, onError, override = false }: DatedGroupersProps) {
  const [index, setIndex] = useState(0);
  const [row, setRow] = useState<number | null>(null);
  const [dialog, setDialog] = useState<"date" | "copy" | "map" | "fin" | null>(null);
  const current = dates[index] ?? null;
  const setCurrent = (patch: Partial<EncoderDate>) =>
    onChange(dates.map((d, k) => (k === index ? { ...d, ...patch } : d)));
  const setGrouper = (i: number, patch: Partial<GrouperRow>) =>
    current && setCurrent({ groupers: current.groupers.map((g, k) => (k === i ? { ...g, ...patch } : g)) });
  const mapNames = names["field-map-type"] ?? {};
  const finNames = names["financial-class"] ?? {};

  const cell = (i: number, key: keyof GrouperRow, label: string) =>
    editing && current ? (
      <input
        className={styles.cellInput}
        aria-label={`${label}, row ${i + 1}`}
        value={current.groupers[i][key]}
        maxLength={key === "num" ? 3 : 20}
        onFocus={() => setRow(i)}
        onChange={(e) => setGrouper(i, { [key]: e.target.value })}
      />
    ) : (
      (current?.groupers[i][key] ?? "")
    );

  const finText = (c: string) => finNames[c] ?? c;
  const copyChoices = dates.map((d, k) => ({ d, k })).filter(({ k }) => k !== index);
  const fieldMap = current ? (
    <Fields
      editing={editing}
      leftLabels
      width={editing ? 800 : 415}
      fields={[
        {
          id: "field-map",
          label: "Default Field Map Type",
          text: mapNames[current.field_map_type] ?? current.field_map_type,
          control: (id) => (
            <LookupInput
              id={id}
              text={mapNames[current.field_map_type] ?? current.field_map_type}
              lookupLabel="Default Field Map Type lookup"
              onLookup={() => setDialog("map")}
            />
          ),
        },
        {
          id: "disch-map",
          label: "Input Packet Discharge Disp Map",
          text: current.disch_disp_map,
          control: (id) => (
            <TextInput id={id} value={current.disch_disp_map} maxLength={20} onChange={(v) => setCurrent({ disch_disp_map: v })} />
          ),
        },
      ]}
    />
  ) : null;
  const dateList = (
    <ParamGrid
      label="Effective Date"
      title={editing ? "Effective Date" : undefined}
      columns={[{ label: "Effective Date" }]}
      rows={dates.map((d) => [formatDateOnly(d.effective_date)])}
      visibleRows={3}
      width={editing ? 650 : 600}
      hideHeader={editing}
      selected={current ? index : null}
      onSelect={(i) => {
        setIndex(i);
        setRow(null);
      }}
      tools={
        editing
          ? {
              onAdd: () => setDialog("date"),
              onRemove: current
                ? () => {
                    onChange(dates.filter((_, k) => k !== index));
                    setIndex(0);
                  }
                : undefined,
            }
          : undefined
      }
    />
  );
  const grouperGrid = (
    <ParamGrid
      label="Groupers"
      columns={[
        { label: "Num", width: "7%" },
        { label: "Grouper" },
        { label: "Payer", width: "13%" },
      ]}
      rows={(current?.groupers ?? []).map((_, i) => [cell(i, "num", "Num"), cell(i, "grouper", "Grouper"), cell(i, "payer", "Payer")])}
      visibleRows={3}
      width={1400}
      selected={editing ? row : (row ?? (current?.groupers.length ? 0 : null))}
      onSelect={editing ? undefined : setRow}
      tools={
        editing && current
          ? {
              onAdd: () => setCurrent({ groupers: [...current.groupers, { num: String(current.groupers.length + 1), grouper: "", payer: "" }] }),
              onRemove:
                row !== null && row < current.groupers.length
                  ? () => {
                      setCurrent({ groupers: current.groupers.filter((_, k) => k !== row) });
                      setRow(null);
                    }
                  : undefined,
            }
          : undefined
      }
    />
  );

  return (
    <>
      <div className={`${styles.nest2} ${styles.nestFull}`}>
        {editing ? (
          <Panel width={720}>
            {dateList}
            {current && !override ? (
              <Fields
                editing
                leftLabels
                fields={[
                  {
                    id: "copy-from",
                    label: "Copy From Effective Date",
                    text: "",
                    control: (id) => (
                      <LookupInput id={id} text="" lookupLabel="Copy From Effective Date lookup" onLookup={() => setDialog("copy")} />
                    ),
                  },
                ]}
                valueWidth="minmax(150px, 270px)"
              />
            ) : null}
          </Panel>
        ) : (
          dateList
        )}
      </div>
      {override ? (
        <div className={styles.nest3}>
          <Panel plain={!editing} width={editing ? 320 : 290}>
            <ParamGrid
              title="Abs Financial Class - Primary"
              columns={[{ label: "Abs Financial Class - Primary" }]}
              hideHeader
              rows={(current?.fin_classes ?? []).map((c) => [finText(c)])}
              visibleRows={3}
              width={290}
              tools={
                editing && current
                  ? {
                      onAdd: () => setDialog("fin"),
                      onRemove: current.fin_classes.length
                        ? () => setCurrent({ fin_classes: current.fin_classes.slice(0, -1) })
                        : undefined,
                    }
                  : undefined
              }
            />
          </Panel>
        </div>
      ) : null}
      <div className={`${editing ? styles.nest4 : styles.nest3} ${styles.nestFull}`}>
        {editing ? (
          <Panel width={1280}>
            {grouperGrid}
            <div className={styles.nest1}>{fieldMap}</div>
          </Panel>
        ) : (
          <>
            {grouperGrid}
            {override ? null : <div className={styles.nest1} style={{ marginTop: 20 }}>{fieldMap}</div>}
          </>
        )}
      </div>
      <DateModal
        open={dialog === "date"}
        value={null}
        onClose={() => setDialog(null)}
        onConfirm={(iso) => {
          setDialog(null);
          if (dates.some((d) => d.effective_date === iso)) {
            onError([`Duplicate Entry: ${formatDateOnly(iso)}`]);
            return;
          }
          const next = [...dates, emptyDate(iso)].sort((a, b) => a.effective_date.localeCompare(b.effective_date));
          onChange(next);
          setIndex(next.findIndex((d) => d.effective_date === iso));
        }}
      />
      <Modal
        open={dialog === "copy"}
        title="Copy From Effective Date"
        onClose={() => setDialog(null)}
        width={850}
        height={620}
        footerStart={
          <>
            <Button disabled>Prior</Button>
            <Button disabled>Next</Button>
          </>
        }
        footerEnd={<Button onClick={() => setDialog(null)}>Cancel</Button>}
      >
        <div className={styles.copyList}>
          <ParamGrid
            label="Effective Date"
            columns={[{ label: "Effective Date" }]}
            rows={copyChoices.map(({ d }) => [formatDateOnly(d.effective_date)])}
            visibleRows={1}
            width={112}
            selected={copyChoices.length ? 0 : null}
            onSelect={(i) => {
              const src = copyChoices[i]?.d;
              if (src && current) {
                setCurrent({
                  groupers: src.groupers.map((g) => ({ ...g })),
                  field_map_type: src.field_map_type,
                  disch_disp_map: src.disch_disp_map,
                });
              }
              setDialog(null);
            }}
          />
        </div>
      </Modal>
      <CodeLookup
        open={dialog === "map"}
        onClose={() => setDialog(null)}
        slug="field-map-type"
        title="MIS Field Map Type Lookup"
        columns={[
          { key: "name", label: "Name", width: "minmax(0, 2fr)" },
          { key: "mnemonic", label: "Mnemonic", width: "minmax(0, 1fr)" },
        ]}
        showUnselectAll={false}
        onConfirm={(rows) => {
          if (!rows[0]) return;
          addNames("field-map-type", rows);
          setCurrent({ field_map_type: rows[0].mnemonic });
        }}
      />
      <CodeLookup
        open={dialog === "fin"}
        onClose={() => setDialog(null)}
        slug="financial-class"
        title="Financial Classes"
        hideOk
        showUnselectAll={false}
        columns={[
          { key: "name", label: "Name", width: "minmax(0, 2fr)" },
          { key: "mnemonic", label: "Mnemonic", width: "minmax(0, 1fr)" },
        ]}
        onConfirm={(rows) => {
          const pick = rows[0];
          if (!pick || !current) return;
          if (current.fin_classes.includes(pick.mnemonic)) {
            onError([`Duplicate Entry: ${pick.name}`]);
            return;
          }
          addNames("financial-class", rows);
          setCurrent({ fin_classes: [...current.fin_classes, pick.mnemonic] });
        }}
      />
    </>
  );
}
