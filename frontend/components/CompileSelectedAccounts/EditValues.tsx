"use client";

import { useId, useState } from "react";
import { EntryLookup } from "@/components/Dictionary/EntryLookup";
import { LIST_OPERATORS, OPERATORS, RANGE_OPERATORS, type DataFieldDef, type EditRow, type Operator } from "./types";
import styles from "./CompileSelectedAccounts.module.css";

const LOOKUP_TITLES: Record<string, string> = { "abs-financial-class": "ABS Financial Class Lookup" };

export function lookupTitle(slug: string): string {
  return LOOKUP_TITLES[slug] ?? `${slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")} Lookup`;
}

export interface EditValuesProps {
  row: EditRow;
  field: DataFieldDef | undefined;
  /** Called on every change; the builder keeps the edited row. */
  onChange: (row: EditRow) => void;
}

/** Edit Values: the Operator Choices of one data field row and its values (with the field's value lookup). */
export function EditValues({ row, field, onChange }: EditValuesProps) {
  const id = useId();
  const [lookupAt, setLookupAt] = useState<number | null>(null);
  const isList = LIST_OPERATORS.includes(row.operator);
  const isRange = RANGE_OPERATORS.includes(row.operator);
  const single = row.operator === "Equal To" || row.operator === "Not Equal To";
  const values = isList ? [...row.values, ""] : [];

  const setOperator = (op: Operator) => {
    const keepList = LIST_OPERATORS.includes(op);
    onChange({ ...row, operator: op, values: keepList ? row.values : [], thru_value: RANGE_OPERATORS.includes(op) ? row.thru_value : "" });
  };
  const setValue = (i: number, v: string) => {
    const next = [...row.values];
    if (i >= next.length) next.push(v);
    else next[i] = v;
    onChange({ ...row, values: next.filter((x) => x.trim() !== "") });
  };
  const removeValue = (i: number) => onChange({ ...row, values: row.values.filter((_, k) => k !== i) });

  return (
    <div className={styles.editValues}>
      <table className={styles.grid} aria-label="Data field being edited">
        <thead>
          <tr>
            <th scope="col" className={styles.left}>
              Data Field
            </th>
            <th scope="col" className={styles.left}>
              Complete
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{row.label}</td>
            <td>{row.operator ? "Y" : ""}</td>
          </tr>
        </tbody>
      </table>
      <fieldset className={styles.radioBox}>
        <legend>Operator Choices</legend>
        {OPERATORS.map((op) => (
          <label key={op} className={styles.radioLine}>
            <input type="radio" name={`${id}-op`} checked={row.operator === op} onChange={() => setOperator(op)} />
            {op}
          </label>
        ))}
      </fieldset>
      <div className={styles.valueList}>
        {single || isRange ? (
          <label className={styles.fieldRow}>
            <span className={styles.label}>{isRange ? "From Value" : "Value"}</span>
            <input
              className={styles.input}
              value={row.from_value}
              placeholder={field?.kind === "date" ? "YYYY-MM-DD" : undefined}
              onChange={(e) => onChange({ ...row, from_value: e.target.value })}
            />
          </label>
        ) : null}
        {isRange ? (
          <>
            <label className={styles.fieldRow}>
              <span className={styles.label}>Thru Value</span>
              <input
                className={styles.input}
                value={row.thru_value}
                placeholder={field?.kind === "date" ? "YYYY-MM-DD" : undefined}
                onChange={(e) => onChange({ ...row, thru_value: e.target.value })}
              />
            </label>
            <label className={styles.radioLine}>
              <input type="checkbox" className={styles.check} checked={row.thru_exact} onChange={(e) => onChange({ ...row, thru_exact: e.target.checked })} />
              Thru Exact
            </label>
          </>
        ) : null}
        {values.map((v, i) => (
          <div key={i} className={styles.valueRow}>
            <input
              className={styles.input}
              aria-label={`Value ${i + 1}`}
              value={v}
              onChange={(e) => setValue(i, e.target.value)}
            />
            {field?.lookup ? (
              <button type="button" className={styles.pick} aria-label={`Look up value ${i + 1}`} onClick={() => setLookupAt(i)}>
                ▼
              </button>
            ) : i < row.values.length ? (
              <button type="button" className={styles.tool} aria-label={`Remove value ${i + 1}`} onClick={() => removeValue(i)}>
                ×
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
      {field?.lookup ? (
        <EntryLookup
          open={lookupAt !== null}
          slug={field.lookup}
          title={lookupTitle(field.lookup)}
          version={null}
          onClose={() => setLookupAt(null)}
          onConfirm={(rows) => {
            const picked = rows[0];
            if (picked && lookupAt !== null) setValue(lookupAt, field.key === "financial_class" ? picked.name : picked.mnemonic);
            setLookupAt(null);
          }}
        />
      ) : null}
    </div>
  );
}
