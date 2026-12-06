"use client";

import { Fragment, useId, useState, type CSSProperties, type ReactNode } from "react";
import { FieldGrid, FieldText, type FieldRow } from "@/components/common/FieldGrid";
import type { AttributeValue, EntryDetail } from "@/lib/dictionaries/api";
import { displayValue, fieldValue } from "@/lib/dictionaries/format";
import type { FieldDef, FieldGroupDef, PanelDef, RecordGridDef } from "@/lib/dictionaries/types";
import { CheckBlock, CheckList } from "./CheckBlocks";
import { GridEditor } from "./GridEditor";
import { RecordGrid } from "./RecordGrid";
import styles from "./Dictionary.module.css";
import panelStyles from "./Panels.module.css";

export interface FormValues {
  /** Record shown; omitted on the empty screen. */
  entry?: EntryDetail;
  editing: boolean;
  draft: Record<string, AttributeValue>;
  onDraftChange: (key: string, value: AttributeValue) => void;
}

export interface FormBodyProps extends FormValues {
  groups: FieldGroupDef[];
  grids?: RecordGridDef[];
  /** Framed panels (key, blocks and grids in product order); replaces the plain sequence. */
  panels?: PanelDef[];
  /** Renders the `key` panel item (`framed`: inside a panel frame). */
  renderKey?: (framed: boolean) => ReactNode;
  /** Accessible name of a panel whose first item is the key. */
  keyLabel?: string;
}

/** Rows of a list attribute: a string per row, or one string per column. */
function toRows(value: AttributeValue | undefined): string[][] {
  if (!Array.isArray(value)) return [];
  return value.map((row) => (Array.isArray(row) ? row : [row]));
}

/**
 * Rows of a grid: a list attribute, or the entry's facilities (`facilities`: name, Active) — an
 * entry's facility rows are the facilities it is active for.
 */
function gridValue(entry: EntryDetail | undefined, grid: RecordGridDef): AttributeValue | undefined {
  if (!entry) return undefined;
  if (grid.attribute === "facilities") return entry.facilities.map((f) => [f.name, "Yes"]);
  return entry.attributes[grid.attribute];
}

/** Accessible name of a panel: its first caption (block title, grid header or key label). */
function panelLabel(panel: PanelDef, groups: FieldGroupDef[], keyLabel: string): string {
  const first = panel.items[0];
  if (first === "key") return keyLabel;
  const group = groups.find((g) => g.id === first);
  return group?.title ?? group?.fields[0]?.label ?? first.replace(/^grid:/, "");
}

/** Field blocks and grids of a form, framed in panels or in sequence. */
export function FormBody(props: FormBodyProps) {
  const { entry, editing, groups, grids, panels } = props;
  // Picked row of each master grid (linked grids list the rows of the picked master value).
  const [picks, setPicks] = useState<Record<string, number>>({});

  const isMasterOf = (attribute: string) =>
    Boolean(grids?.some((g) => g.linkedTo?.attribute === attribute) || groups.some((g) => g.pickedFrom === attribute));
  const pickedRow = (attribute: string): string[] | undefined => {
    const master = grids?.find((g) => g.attribute === attribute);
    return master ? toRows(gridValue(entry, master))[picks[attribute] ?? 0] : undefined;
  };

  const renderGrid = (grid: RecordGridDef) => {
    if (grid.editable && editing && entry) {
      return (
        <GridEditor
          key={grid.attribute}
          grid={grid}
          rows={toRows(props.draft[grid.attribute])}
          onChange={(rows) => props.onDraftChange(grid.attribute, rows)}
        />
      );
    }
    const isMaster = isMasterOf(grid.attribute);
    let value = gridValue(entry, grid);
    if (grid.linkedTo) {
      const link = grid.linkedTo;
      const master = grids?.find((g) => g.attribute === link.attribute);
      const pickedValue = master ? pickedRow(master.attribute)?.[0] : undefined;
      value = toRows(value).filter((row) => row[link.column] === pickedValue);
    }
    return (
      <RecordGrid
        key={grid.attribute}
        grid={grid}
        value={value}
        editing={editing}
        picked={isMaster ? (picks[grid.attribute] ?? (toRows(value).length ? 0 : null)) : undefined}
        onPick={isMaster ? (i) => setPicks((p) => ({ ...p, [grid.attribute]: i })) : undefined}
      />
    );
  };

  const renderItem = (item: string, framed: boolean) => {
    if (item === "key") return <Fragment key="key">{props.renderKey?.(framed)}</Fragment>;
    const grid = item.startsWith("grid:") ? grids?.find((g) => `grid:${g.attribute}` === item) : undefined;
    if (grid) return renderGrid(grid);
    const group = groups.find((g) => g.id === item);
    return group ? renderBlock(group) : null;
  };
  const renderBlock = (group: FieldGroupDef) => (
    <FieldBlock
      key={group.id}
      group={group}
      {...props}
      pickedRow={group.pickedFrom ? (pickedRow(group.pickedFrom) ?? []) : undefined}
    />
  );

  if (!panels) {
    return (
      <>
        {groups.map(renderBlock)}
        {grids?.map(renderGrid)}
      </>
    );
  }
  return (
    <>
      {panels.map((panel) =>
        panel.unframed ? (
          <div
            key={panel.items.join(",")}
            className={panel.row ? panelStyles.itemRow : panelStyles.items}
            style={panel.maxWidth ? { maxWidth: `${panel.maxWidth}px` } : undefined}
          >
            {panel.items.map((item) => renderItem(item, false))}
          </div>
        ) : panel.row && panel.boxed ? (
          <div
            key={panel.items.join(",")}
            className={panelStyles.itemRow}
            style={panel.maxWidth ? { maxWidth: `${panel.maxWidth}px` } : undefined}
          >
            {panel.items.map((item, i) => (
              <section
                key={item}
                className={panelStyles.panel}
                style={panel.weights?.[i] ? { flex: `${panel.weights[i]} 1 300px` } : undefined}
                aria-label={panelLabel({ items: [item] }, groups, props.keyLabel ?? "")}
              >
                {renderItem(item, true)}
              </section>
            ))}
          </div>
        ) : panel.editOnly && !editing ? (
          panel.items.map((item) => renderItem(item, false))
        ) : (
          <section
            key={panel.items.join(",")}
            className={panelStyles.panel}
            style={panel.maxWidth ? { maxWidth: `${panel.maxWidth}px` } : undefined}
            aria-label={panelLabel(panel, groups, props.keyLabel ?? "")}
          >
            {panel.items.map((item) => renderItem(item, true))}
          </section>
        ),
      )}
    </>
  );
}

function FieldBlock({
  group,
  entry,
  editing,
  draft,
  onDraftChange,
  pickedRow,
}: FormValues & { group: FieldGroupDef; pickedRow?: string[] }) {
  const baseId = useId();
  const style = {
    maxWidth: `${group.labelWidth + group.valueWidth}px`,
    ...(group.gap !== undefined ? { marginTop: `${group.gap}px` } : {}),
    ...(group.indent ? { paddingLeft: `min(${group.indent}px, 3vw)`, boxSizing: "border-box" as const } : {}),
  } as CSSProperties;
  if (group.variant === "checks") return <CheckBlock group={group} entry={entry} style={style} />;
  const fields = group.fields.filter((f) => !(f.emptyOnly && entry));
  if (group.variant === "checklist") {
    // View lists a list checklist as a one-column grid; a columned checklist keeps its boxes.
    if (group.listAttribute && !editing && !group.columns) {
      const list = entry ? toRows(entry.attributes[group.listAttribute]) : [];
      return (
        <RecordGrid
          grid={{
            attribute: group.listAttribute,
            columns: [{ label: group.title ?? "", width: 1 }],
            rows: Math.max(1, list.length),
            maxWidth: group.labelWidth + group.valueWidth,
            currentFirst: true,
            gap: group.gap ?? 0,
          }}
          value={list}
        />
      );
    }
    return (
      <CheckList
        group={{ ...group, fields }}
        entry={entry}
        editing={editing}
        draft={draft}
        onDraftChange={onDraftChange}
        style={style}
      />
    );
  }
  const radioField = group.variant === "radios" ? fields[0] : undefined;
  if (radioField && editing && entry) {
    return (
      <fieldset className={styles.radioGroup} style={style}>
        <legend className={styles.radioLegend}>{group.title ?? radioField.label}</legend>
        <RadioSet
          name={`${baseId}-${radioField.key}`}
          field={radioField}
          value={draft[radioField.key]}
          onChange={(v) => onDraftChange(radioField.key, v)}
        />
      </fieldset>
    );
  }
  const plain = group.plain === true || (group.plain === "edit" && editing);
  const rows: FieldRow[] = fields.map((field) => {
    const id = `${baseId}-${field.key}`;
    const canEdit = Boolean(entry && editing && field.editable && !pickedRow);
    const shown = pickedRow
      ? (pickedRow[field.cell ?? 0] ?? "")
      : entry
        ? displayValue(fieldValue(entry, field.key), field.kind)
        : "";
    return {
      id: field.key,
      label: field.label,
      required: field.required === "always" ? editing : Boolean(field.required && editing && !entry),
      htmlFor: canEdit && !field.radios ? id : undefined,
      value: canEdit ? (
        <FieldEditor id={id} field={field} value={draft[field.key]} onChange={(v) => onDraftChange(field.key, v)} />
      ) : field.wrap ? (
        <span className={styles.wrapText}>{shown}</span>
      ) : (
        <FieldText>{shown}</FieldText>
      ),
    };
  });
  const wraps = group.fields.some((f) => f.wrap);
  return (
    <div className={`${styles.block} ${wraps ? styles.wrapBlock : ""}`} style={style}>
      {group.title && group.variant !== "radios" ? (
        <p className={styles.blockTitle} id={`${baseId}-title`}>
          {group.title}
        </p>
      ) : null}
      <FieldGrid
        rows={rows}
        variant={plain ? "plain" : "blue"}
        className={plain ? panelStyles.plainGrid : undefined}
        mode={editing ? "edit" : "view"}
        labelWidth={`minmax(max-content, ${group.labelWidth}fr)`}
        valueWidth={`minmax(80px, ${group.valueWidth}fr)`}
      />
    </div>
  );
}

/** Values a radio field offers: its options, or Yes / No for a yes/no field. */
function radioOptions(field: FieldDef): Array<{ label: string; value: AttributeValue }> {
  if (field.options) return field.options.map((o) => ({ label: o, value: o }));
  return [
    { label: "Yes", value: true },
    { label: "No", value: false },
  ];
}

function RadioSet({
  name,
  field,
  value,
  onChange,
}: {
  name: string;
  field: FieldDef;
  value: AttributeValue | undefined;
  onChange: (value: AttributeValue) => void;
}) {
  return (
    <span
      role="radiogroup"
      aria-label={field.label}
      className={`${styles.radioSet} ${field.radios === "vertical" ? styles.radioSetVertical : ""}`}
    >
      {radioOptions(field).map((o) => (
        <label key={o.label} className={styles.radioCellItem}>
          <input
            type="radio"
            name={name}
            className={styles.checkInput}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          {o.label}
        </label>
      ))}
    </span>
  );
}

function FieldEditor({
  id,
  field,
  value,
  onChange,
}: {
  id: string;
  field: FieldDef;
  value: AttributeValue | undefined;
  onChange: (value: AttributeValue) => void;
}) {
  if (field.radios) return <RadioSet name={id} field={field} value={value} onChange={onChange} />;
  if (field.kind === "yesno") {
    return (
      <select
        id={id}
        className={styles.editSelect}
        value={value === true ? "Y" : value === false ? "N" : ""}
        onChange={(e) => onChange(e.target.value === "" ? null : e.target.value === "Y")}
      >
        <option value="" />
        <option value="Y">Yes</option>
        <option value="N">No</option>
      </select>
    );
  }
  return (
    <input
      id={id}
      className={styles.editInput}
      value={typeof value === "string" ? value : ""}
      maxLength={255}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
