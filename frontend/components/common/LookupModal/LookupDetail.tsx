import { FieldGrid, FieldText } from "@/components/common/FieldGrid";
import styles from "./LookupModal.module.css";

export interface LookupDetailField {
  label: string;
  value: string;
}

/** Label / value blocks under a lookup's result list describing the highlighted row. */
export function LookupDetail({ blocks, label }: { blocks: LookupDetailField[][]; label: string }) {
  return (
    <section className={styles.detail} aria-label={label}>
      {blocks.map((fields, i) => (
        <FieldGrid
          key={fields[0]?.label ?? i}
          className={styles.detailBlock}
          labelWidth="max-content"
          rows={fields.map((f) => ({ id: f.label, label: f.label, value: <FieldText>{f.value}</FieldText> }))}
        />
      ))}
    </section>
  );
}
