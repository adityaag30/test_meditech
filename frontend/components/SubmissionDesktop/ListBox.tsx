"use client";

import { useId, type ReactNode } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { dictionaryKeys, type EntryDetail, type EntrySummary, type Page, type StaffUser } from "@/lib/dictionaries/api";
import styles from "./SubmissionDesktop.module.css";

export interface ListBoxProps {
  title: string;
  values: Array<{ value: string; label: ReactNode }>;
  onRemove: (value: string) => void;
  /** Control that adds values (opens the lookup / dropdown), drawn in the first empty row. */
  addControl: ReactNode;
}

/** Titled criteria list (three visible rows, scrolls) as on the Patient List Criteria form. */
export function ListBox({ title, values, onRemove, addControl }: ListBoxProps) {
  const id = useId();
  return (
    <section className={styles.listBox} aria-labelledby={`${id}-t`}>
      <h3 id={`${id}-t`} className={styles.listTitle}>
        {title}
      </h3>
      <ul className={styles.listRows}>
        {values.map((v) => (
          <li key={v.value} className={styles.listRow}>
            <span className={styles.listText}>{v.label}</span>
            <button type="button" className={styles.remove} aria-label={`Remove ${v.value} from ${title}`} onClick={() => onRemove(v.value)}>
              ×
            </button>
          </li>
        ))}
        <li className={styles.listRow}>{addControl}</li>
        {values.length < 2 ? <li className={styles.listRow} aria-hidden="true" /> : null}
        {values.length < 1 ? <li className={styles.listRow} aria-hidden="true" /> : null}
      </ul>
    </section>
  );
}

/** Mnemonic → name of a small dictionary (≤ 100 entries), for labelling saved criteria values. */
export function useDictionaryNames(slug: string): Map<string, string> {
  const { data } = useSWR<Page<EntrySummary> | undefined>(
    dictionaryKeys.entries(slug, { limit: 100, sort: "mnemonic", status: "both" }),
    fetcher<Page<EntrySummary>>,
  );
  return new Map((data?.items ?? []).map((e) => [e.mnemonic, e.name]));
}

/** Name of a staff member by mnemonic (saved Attending Provider / Assigned User values). */
export function StaffName({ mnemonic }: { mnemonic: string }) {
  const { data } = useSWR<Page<StaffUser> | undefined>(dictionaryKeys.staff({ search: mnemonic, sort: "mnemonic" }), fetcher<Page<StaffUser>>);
  return <>{data?.items.find((u) => u.mnemonic === mnemonic)?.name ?? mnemonic}</>;
}

/** Name of an MIS provider by mnemonic (saved Attending Provider values). */
export function ProviderName({ mnemonic }: { mnemonic: string }) {
  const { data } = useSWR<EntryDetail | undefined>(dictionaryKeys.entry("mis-provider", mnemonic, null), fetcher<EntryDetail>);
  return <>{data?.name ?? mnemonic}</>;
}
