"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { Modal } from "@/components/common/Modal";
import { formatDateOnly } from "@/lib/formatDate";
import { CodeLookup } from "./CodeLookup";
import { Fields, LookupInput, TextInput } from "./ParamFields";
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
  const [copyFrom, setCopyFrom] = useState(0);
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

  return (
    <>
      <div className={styles.row}>
        <ParamGrid
          label="Effective Date"
          columns={[{ label: "Effective Date" }]}
          rows={dates.map((d) => [formatDateOnly(d.effective_date)])}
          visibleRows={4}
          width={150}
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
        <div style={{ flex: "0 1 460px", minWidth: 0 }}>
          {override ? (
            <Fields
              editing={editing && Boolean(current)}
              width={460}
              fields={[
                {
                  id: "fin-class",
                  label: "Abs Financial Class - Primary",
                  text: (current?.fin_classes ?? []).map((c) => finNames[c] ?? c).join(", "),
                  control: (id) => (
                    <LookupInput
                      id={id}
                      text={(current?.fin_classes ?? []).map((c) => finNames[c] ?? c).join(", ")}
                      lookupLabel="Abs Financial Class - Primary lookup"
                      onLookup={() => setDialog("fin")}
                    />
                  ),
                },
              ]}
            />
          ) : null}
          <ParamGrid
            label="Groupers"
            columns={[
              { label: "Num", width: "60px", center: true },
              { label: "Grouper" },
              { label: "Payer", width: "90px" },
            ]}
            rows={(current?.groupers ?? []).map((_, i) => [cell(i, "num", "Num"), cell(i, "grouper", "Grouper"), cell(i, "payer", "Payer")])}
            visibleRows={4}
            width={460}
            selected={row}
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
          {editing && dates.length > 1 && current ? (
            <Button onClick={() => setDialog("copy")}>Copy From Effective Date</Button>
          ) : null}
        </div>
      </div>
      {current && !override ? (
        <Fields
          editing={editing}
          width={620}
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
      ) : null}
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
        width={320}
        footerEnd={
          <>
            <Button onClick={() => setDialog(null)}>Cancel</Button>
            <Button
              onClick={() => {
                const src = dates[copyFrom];
                if (src && current) {
                  setCurrent({
                    groupers: src.groupers.map((g) => ({ ...g })),
                    field_map_type: src.field_map_type,
                    disch_disp_map: src.disch_disp_map,
                  });
                }
                setDialog(null);
              }}
            >
              OK
            </Button>
          </>
        }
      >
        <ParamGrid
          label="Effective Date"
          columns={[{ label: "Effective Date" }]}
          rows={dates.map((d) => [formatDateOnly(d.effective_date)])}
          visibleRows={6}
          width={240}
          selected={copyFrom}
          onSelect={setCopyFrom}
        />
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
          if (!rows[0]) return;
          addNames("financial-class", rows);
          setCurrent({ fin_classes: [rows[0].mnemonic] });
        }}
      />
    </>
  );
}
