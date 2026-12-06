"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { GridScrollFrame } from "@/components/CoderDesktop";
import { fetcher } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/formatDate";
import { submissionKeys, viewHref, type WorklistEntry, type WorklistHome } from "./types";
import styles from "./SubmissionDesktop.module.css";

/** Where each Home list opens; lists without a screen here are drawn as plain text. */
function listHref(entry: WorklistEntry): string | null {
  if (entry.key === "patient-list") return entry.account_count === null ? viewHref("criteria") : viewHref("list", { list: "patient-list" });
  if (entry.key === "recently-accessed") return viewHref("list", { list: "recently-accessed" });
  if (entry.key === "selection-file") return viewHref("selection-file");
  return null;
}

/** Home: General / Daily / My Saved Worklists with Last Accessed/Saved and account counts. */
export function HomeLists() {
  const { data, error } = useSWR<WorklistHome | undefined>(submissionKeys.worklists(), fetcher<WorklistHome>);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const groups = data?.groups ?? [];
  const toggle = (name: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  return (
    <div className={styles.homeWrap}>
      <GridScrollFrame maxHeight="min(70vh, 640px)">
        <table className={styles.homeTable} aria-label="Worklists">
          <colgroup>
            <col style={{ width: 40 }} />
            <col style={{ width: "36%" }} />
            <col style={{ width: "17%" }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <button type="button" className={styles.allButton} aria-label="Collapse all" onClick={() => setCollapsed(new Set(groups.map((g) => g.name)))}>
                  −
                </button>
                <button type="button" className={styles.allButton} aria-label="Expand all" onClick={() => setCollapsed(new Set())}>
                  +
                </button>
              </th>
              <th scope="col">List</th>
              <th scope="col">Last Accessed/Saved</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => {
              const open = !collapsed.has(g.name);
              return [
                <tr key={g.name} className={styles.groupRow}>
                  <td>
                    <button
                      type="button"
                      className={styles.toggle}
                      aria-expanded={open}
                      aria-label={`${open ? "Collapse" : "Expand"} ${g.name}`}
                      onClick={() => toggle(g.name)}
                    >
                      {open ? "−" : "+"}
                    </button>
                  </td>
                  <th scope="row">{g.name}</th>
                  <td />
                  <td />
                </tr>,
                ...(open
                  ? g.lists.map((l) => {
                      const href = listHref(l);
                      return (
                        <tr key={`${g.name}/${l.key}`}>
                          <td />
                          <th scope="row">
                            {href ? (
                              <Link href={href} className={styles.rowLink}>
                                {l.label}
                              </Link>
                            ) : (
                              <span className={styles.rowMuted}>{l.label}</span>
                            )}
                          </th>
                          <td>{l.last_accessed_at ? formatDateTime(l.last_accessed_at) : ""}</td>
                          <td>{l.account_count === null ? "" : `${l.account_count.toLocaleString("en-US")} Accounts`}</td>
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
