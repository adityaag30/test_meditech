"use client";

import { fromText, type EditRow } from "./types";
import styles from "./CompileSelectedAccounts.module.css";

export interface CriteriaGridProps {
  section: "sort" | "data";
  rows: EditRow[];
  /** Blank rows drawn under the filled ones (the grid's visible height). */
  minRows: number;
  /** Editable: rows are buttons that select (and on an empty row, add) a data field. */
  editable?: boolean;
  current?: number | null;
  onSelect?: (index: number) => void;
  onAdd?: () => void;
  onEditValues?: (index: number) => void;
}

/** "Sort Field" or "Data Field" grid: field, operator, values (blue header, light rows). */
export function CriteriaGrid({ section, rows, minRows, editable = false, current, onSelect, onAdd, onEditValues }: CriteriaGridProps) {
  const sort = section === "sort";
  const required = editable ? "*" : "";
  const blanks = Math.max(0, minRows - rows.length);
  const caption = sort ? "Sort Field" : "Data Field";
  return (
    <div className={styles.gridWrap}>
      <table className={styles.grid} aria-label={caption}>
        <colgroup>
          <col className={styles.seqCol} />
          <col style={{ width: sort ? "31%" : "30%" }} />
          {sort ? null : <col style={{ width: "72px" }} />}
          <col style={{ width: sort ? "18.5%" : "22%" }} />
          <col style={{ width: sort ? "18%" : "16.5%" }} />
          <col style={{ width: sort ? "18%" : "16.5%" }} />
          {/* Thru Exact keeps its full caption (fixed); the last column takes what is left. */}
          {sort ? <col style={{ width: "96px" }} /> : <col />}
          {sort ? <col /> : null}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">
              <span className={styles.srOnly}>Row</span>
            </th>
            <th scope="col" className={styles.left}>
              {caption}
              {required}
            </th>
            {sort ? null : <th scope="col">Indexed</th>}
            <th scope="col">Operator</th>
            <th scope="col" className={styles.left}>
              From Value
            </th>
            <th scope="col" className={styles.left}>
              Thru Value
            </th>
            <th scope="col">Thru Exact</th>
            {sort ? <th scope="col">Type</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={`${r.field_key}-${i}`} className={current === i ? styles.current : undefined} aria-selected={editable ? current === i : undefined}>
              <td className={styles.num}>{sort ? i + 1 : ""}</td>
              <td>
                {editable ? (
                  <button type="button" className={styles.cellButton} onClick={() => onSelect?.(i)}>
                    {r.label}
                  </button>
                ) : (
                  r.label
                )}
              </td>
              {sort ? null : <td>{r.indexed ? "Y" : ""}</td>}
              <td>
                {editable && !sort ? (
                  <button
                    type="button"
                    className={styles.cellButton}
                    aria-label={`Operator of ${r.label}: ${r.operator || "none"}`}
                    onClick={() => onEditValues?.(i)}
                  >
                    {r.operator}
                  </button>
                ) : (
                  r.operator
                )}
              </td>
              <td>{fromText(r)}</td>
              <td>{r.thru_value}</td>
              <td>{r.operator && r.thru_exact ? "Y" : ""}</td>
              {sort ? <td>{r.type}</td> : null}
            </tr>
          ))}
          {Array.from({ length: blanks }, (_, i) => (
            <tr key={`blank-${i}`}>
              <td />
              <td>
                {editable && i === 0 ? (
                  <button type="button" className={styles.cellButton} aria-label={`Add a ${caption.toLowerCase()}`} onClick={onAdd}>
                    {" "}
                  </button>
                ) : null}
              </td>
              {sort ? null : <td />}
              <td />
              <td />
              <td />
              <td />
              {sort ? <td /> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
