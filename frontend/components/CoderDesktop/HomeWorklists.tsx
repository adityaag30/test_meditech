"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { coderDesktopKeys, type WorklistTree } from "@/lib/coderDesktop";
import { GridScrollFrame } from "./GridScrollFrame";
import styles from "./HomeWorklists.module.css";

export interface HomeWorklistsProps {
  /** Endpoint of the tree (another desktop's worklists); defaults to the coder desktop's. */
  treeKey?: string;
  /** Caption of the second column. */
  accessedLabel?: string;
  /** Highlight the first worklist instead of the first group until a row is picked. */
  selectFirstList?: boolean;
}

/** Home view: the worklist tree (groups with their worklists) and their last-accessed / status columns. */
export function HomeWorklists({
  treeKey = coderDesktopKeys.worklistTree(),
  accessedLabel = "Last Accessed/Saved",
  selectFirstList = false,
}: HomeWorklistsProps = {}) {
  const { data, error } = useSWR<WorklistTree | undefined>(treeKey, fetcher<WorklistTree>);
  const groups = data?.groups ?? [];
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const first = groups[0];
  const firstList = selectFirstList && first?.worklists[0] ? `${first.mnemonic}/${first.worklists[0].mnemonic}` : null;
  const current = selected ?? firstList ?? first?.mnemonic ?? null;

  const toggle = (mnemonic: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(mnemonic)) next.delete(mnemonic);
      else next.add(mnemonic);
      return next;
    });

  const rowClass = (id: string, group: boolean) =>
    [group ? styles.groupRow : styles.listRow, id === current ? styles.selected : ""].filter(Boolean).join(" ");

  return (
    <div className={styles.wrap}>
      <GridScrollFrame maxHeight="min(70vh, 640px)">
        <table className={styles.table} aria-label="Worklists">
          <colgroup>
            <col className={styles.toggleCol} />
            <col className={styles.listCol} />
            <col className={styles.accessCol} />
            <col className={styles.statusCol} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={styles.toolsCell}>
                <button
                  type="button"
                  className={styles.allButton}
                  aria-label="Collapse all"
                  onClick={() => setCollapsed(new Set(groups.map((g) => g.mnemonic)))}
                >
                  −
                </button>
                <button type="button" className={styles.allButton} aria-label="Expand all" onClick={() => setCollapsed(new Set())}>
                  +
                </button>
              </th>
              <th scope="col">List</th>
              <th scope="col">{accessedLabel}</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => {
              const open = !collapsed.has(g.mnemonic);
              return [
                <tr key={g.mnemonic} className={rowClass(g.mnemonic, true)} aria-selected={g.mnemonic === current}>
                  <td className={styles.toggleCell}>
                    <button
                      type="button"
                      className={styles.toggle}
                      aria-expanded={open}
                      aria-label={`${open ? "Collapse" : "Expand"} ${g.name}`}
                      onClick={() => toggle(g.mnemonic)}
                    >
                      {open ? "−" : "+"}
                    </button>
                  </td>
                  <th scope="row">
                    <button type="button" className={styles.rowButton} onClick={() => setSelected(g.mnemonic)}>
                      {g.name}
                    </button>
                  </th>
                  <td />
                  <td />
                </tr>,
                ...(open
                  ? g.worklists.map((w) => {
                      const id = `${g.mnemonic}/${w.mnemonic}`;
                      return (
                        <tr key={id} className={rowClass(id, false)} aria-selected={id === current}>
                          <td />
                          <th scope="row">
                            <button type="button" className={styles.rowButton} onClick={() => setSelected(id)}>
                              {w.name}
                            </button>
                          </th>
                          <td />
                          <td />
                        </tr>
                      );
                    })
                  : []),
              ];
            })}
          </tbody>
        </table>
      </GridScrollFrame>
      <p className={styles.status} aria-live="polite">
        {error ? "The worklists could not be loaded." : ""}
      </p>
    </div>
  );
}
