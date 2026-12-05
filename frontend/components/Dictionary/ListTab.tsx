import type { EntryDetail } from "@/lib/dictionaries/api";
import styles from "./Dictionary.module.css";

const MIN_ROWS = 3;

/** Tab body that is a one-column grid of a list attribute (e.g. Code Edits). */
export function ListTab({ entry, attribute, header }: { entry?: EntryDetail; attribute: string; header: string }) {
  const raw = entry?.attributes[attribute];
  const values = Array.isArray(raw) ? raw.map((v) => (Array.isArray(v) ? v.join(" ") : v)) : [];
  const filler = Math.max(0, MIN_ROWS - values.length);
  return (
    <div className={styles.listTab}>
      <table className={styles.listTable}>
        <thead>
          <tr>
            <th scope="col">{header}</th>
          </tr>
        </thead>
        <tbody>
          {values.map((v, i) => (
            <tr key={v} className={i === 0 ? styles.listCurrent : undefined}>
              <td>{v}</td>
            </tr>
          ))}
          {Array.from({ length: filler }, (_, i) => (
            <tr key={`empty-${i}`} className={values.length === 0 && i === 0 ? styles.listCurrent : undefined}>
              <td>
                <span className="visually-hidden">{values.length === 0 && i === 0 ? "No entries" : ""}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
