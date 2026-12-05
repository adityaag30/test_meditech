"use client";

import { Fragment, useState } from "react";
import useSWR from "swr";
import type { AccountDetail } from "@/lib/coderDesktop";
import { fetcher } from "@/lib/fetcher";
import { abstractKeys, type CheckList, type CheckRow } from "./types";
import styles from "./Abstract.module.css";

/** Check Abstract: the Warning/Rejection List, one collapsible group per screen. */
export function CheckAbstractView({ account }: { account: AccountDetail }) {
  const { data, error } = useSWR<CheckList | undefined>(abstractKeys.checks(account.account_number), fetcher<CheckList>);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const groups = new Map<string, CheckRow[]>();
  data?.items.forEach((c) => groups.set(c.screen, [...(groups.get(c.screen) ?? []), c]));
  const toggle = (screen: string) =>
    setClosed((s) => {
      const next = new Set(s);
      if (next.has(screen)) next.delete(screen);
      else next.add(screen);
      return next;
    });

  return (
    <div className={styles.view}>
      <div className={styles.checkList}>
        <p className={styles.gridCaption} id="warning-rejection-title">
          <span className={styles.flag} aria-hidden="true" />
          Warning/Rejection List
        </p>
        <div className={styles.gridScroll}>
          <table aria-labelledby="warning-rejection-title">
            <colgroup>
              <col style={{ width: "3%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "2%" }} />
              <col style={{ width: "7%" }} />
              <col style={{ width: "6%" }} />
              <col style={{ width: "5%" }} />
              <col style={{ width: "52%" }} />
              <col style={{ width: "7%" }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">
                  <span className={styles.srOnly}>Expand</span>
                </th>
                <th scope="col">Screen</th>
                <th scope="col">
                  <span className={styles.srOnly}>Details</span>
                </th>
                <th scope="col">Type</th>
                <th scope="col">Action</th>
                <th scope="col">Level</th>
                <th scope="col">Description</th>
                <th scope="col">Override</th>
              </tr>
            </thead>
            <tbody>
              {[...groups.entries()].map(([screen, rows]) => (
                <Fragment key={screen}>
                  <tr className={styles.groupRow}>
                    <td>
                      <button
                        type="button"
                        className={styles.expander}
                        aria-expanded={!closed.has(screen)}
                        aria-label={`${closed.has(screen) ? "Expand" : "Collapse"} ${screen}`}
                        onClick={() => toggle(screen)}
                      >
                        {closed.has(screen) ? "+" : "−"}
                      </button>
                    </td>
                    <th scope="rowgroup" colSpan={6} className={styles.groupName}>
                      {screen}
                    </th>
                    <td />
                  </tr>
                  {closed.has(screen)
                    ? null
                    : rows.map((c) => (
                        <tr key={c.description}>
                          <td />
                          <td />
                          <td>
                            <span className={styles.infoDot} aria-hidden="true">
                              i
                            </span>
                          </td>
                          <td>{c.check_type}</td>
                          <td>{c.action}</td>
                          <td>{c.level}</td>
                          <td>{c.description}</td>
                          <td className={styles.checkCell}>
                            {c.action === "Warning" ? (
                              <input type="checkbox" disabled aria-label={`Override: ${c.description}`} />
                            ) : null}
                          </td>
                        </tr>
                      ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className={styles.status} role="status">
        {error ? "The checks could not be run." : ""}
      </p>
    </div>
  );
}
