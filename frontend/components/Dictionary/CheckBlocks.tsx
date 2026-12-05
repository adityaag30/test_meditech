"use client";

import { useId, type CSSProperties } from "react";
import type { AttributeValue, EntryDetail } from "@/lib/dictionaries/api";
import { fieldValue } from "@/lib/dictionaries/format";
import type { FieldGroupDef } from "@/lib/dictionaries/types";
import styles from "./Dictionary.module.css";
import panelStyles from "./Panels.module.css";

/** Captioned box of yes/no fields drawn as read-only checkboxes side by side (HCPCS/CPT "Type"). */
export function CheckBlock({
  group,
  entry,
  style,
}: {
  group: FieldGroupDef;
  entry?: EntryDetail;
  style: CSSProperties;
}) {
  const baseId = useId();
  return (
    <fieldset className={styles.checkBlock} style={style}>
      {group.title ? <legend className={styles.checkLegend}>{group.title}</legend> : null}
      <div className={styles.checkRow}>
        {group.fields.map((field) => (
          <label key={field.key} className={styles.checkItem} htmlFor={`${baseId}-${field.key}`}>
            <input
              id={`${baseId}-${field.key}`}
              type="checkbox"
              className={styles.checkInput}
              checked={entry ? fieldValue(entry, field.key) === true : false}
              readOnly
              aria-readonly="true"
              onClick={(e) => e.preventDefault()}
            />
            {field.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface CheckListProps {
  group: FieldGroupDef;
  entry?: EntryDetail;
  editing: boolean;
  draft: Record<string, AttributeValue>;
  onDraftChange: (key: string, value: AttributeValue) => void;
  style: CSSProperties;
}

/** Captioned list of yes/no fields, one checkbox per row (Check "Check Level"); editable in Edit mode. */
export function CheckList({ group, entry, editing, draft, onDraftChange, style }: CheckListProps) {
  const baseId = useId();
  const canEdit = Boolean(entry && editing);
  const list = group.listAttribute;
  const stored = (key: string): AttributeValue | undefined =>
    canEdit ? draft[key] : entry ? fieldValue(entry, key) : undefined;
  const members = list ? (stored(list) ?? []) : [];
  const isChecked = (key: string, label: string) =>
    list ? Array.isArray(members) && members.some((m) => m === label) : stored(key) === true;
  const toggle = (key: string, label: string, on: boolean) => {
    if (!list) return onDraftChange(key, on);
    const current = (Array.isArray(members) ? members : []).filter((m): m is string => typeof m === "string");
    const order = group.fields.map((f) => f.label);
    const next = on ? [...current.filter((m) => m !== label), label] : current.filter((m) => m !== label);
    onDraftChange(list, next.sort((a, b) => order.indexOf(a) - order.indexOf(b)));
  };
  const box = (key: string, label: string, editable: boolean) => (
    <input
      id={`${baseId}-${key}`}
      type="checkbox"
      className={styles.checkInput}
      checked={key === group.titleKey ? stored(key) === true : isChecked(key, label)}
      readOnly={!editable}
      aria-readonly={editable ? undefined : "true"}
      onClick={editable ? undefined : (e) => e.preventDefault()}
      onChange={
        editable
          ? (e) => (key === group.titleKey ? onDraftChange(key, e.target.checked) : toggle(key, label, e.target.checked))
          : undefined
      }
    />
  );
  const items = group.fields.map((field) => (
    <label key={field.key} className={panelStyles.checkListItem} htmlFor={`${baseId}-${field.key}`}>
      {box(field.key, field.label, canEdit && Boolean(field.editable || list))}
      {field.label}
    </label>
  ));
  return (
    <fieldset className={panelStyles.checkList} style={style}>
      {group.title ? (
        <legend className={panelStyles.checkListLegend}>
          {group.titleKey ? (
            <label htmlFor={`${baseId}-${group.titleKey}`} className={panelStyles.checkListTitleItem}>
              {box(group.titleKey, group.title, canEdit)}
              {group.title}
            </label>
          ) : (
            group.title
          )}
        </legend>
      ) : null}
      {group.columns ? (
        <div className={panelStyles.checkColumns} style={{ "--check-columns": group.columns } as CSSProperties}>
          {items}
        </div>
      ) : (
        items
      )}
    </fieldset>
  );
}
