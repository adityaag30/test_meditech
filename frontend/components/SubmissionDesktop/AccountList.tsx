"use client";

import Link from "next/link";
import useSWRInfinite from "swr/infinite";
import { accountHref } from "@/components/CoderDesktop";
import { fetcher } from "@/lib/fetcher";
import { parseUtc } from "@/lib/formatDate";
import { submissionKeys, type ListAccountPage, type ListKey } from "./types";
import styles from "./SubmissionDesktop.module.css";

const shortDate = (iso: string | null) =>
  iso ? parseUtc(iso).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "2-digit" }) : "";

/** A worklist's accounts (Name, Account, Reg DT, Dis DT, Loc, Patient Class, ABS Status), paged on demand. */
export function AccountList({ list, fileNumber }: { list: ListKey; fileNumber: number | null }) {
  const { data, error, size, setSize, isValidating } = useSWRInfinite<ListAccountPage | undefined>(
    (index, prev: ListAccountPage | undefined) => {
      if (index > 0 && !prev?.next_cursor) return null;
      return submissionKeys.accounts(list, fileNumber, index === 0 ? null : prev?.next_cursor ?? null);
    },
    fetcher<ListAccountPage>,
  );
  const rows = (data ?? []).flatMap((p) => p?.items ?? []);
  const total = data?.[0]?.total ?? 0;
  const more = Boolean(data?.[data.length - 1]?.next_cursor);

  return (
    <div className={styles.listWrap}>
      <div className={styles.listTabs} role="group" aria-label="Accounts shown">
        <button type="button" className={`${styles.listTab} ${styles.listTabOn}`} aria-pressed="true">
          All Accounts
        </button>
        <button type="button" className={styles.listTab} disabled>
          Viewed/Worked
        </button>
        <button type="button" className={styles.listTab} disabled>
          Selected
        </button>
      </div>
      <p className={styles.counts} aria-live="polite">
        0 of {total} Selected, 0 of {total} Viewed, 0 of {total} Worked
      </p>
      <div className={styles.accountScroll}>
        <table className={styles.table} aria-label="Accounts">
          <colgroup>
            <col style={{ width: "26%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "8%" }} />
            <col style={{ width: "22%" }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Account</th>
              <th scope="col">Reg DT</th>
              <th scope="col">Dis DT</th>
              <th scope="col">Loc</th>
              <th scope="col">Patient Class</th>
              <th scope="col">ABS Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.account_number}>
                <td>
                  <Link href={accountHref(a.account_number)} className={styles.rowLink}>
                    {a.name}
                  </Link>
                </td>
                <td>{a.account_number}</td>
                <td>{shortDate(a.reg_at)}</td>
                <td>{shortDate(a.discharge_at)}</td>
                <td>{a.location}</td>
                <td>{a.patient_class}</td>
                <td>{a.abs_status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {more ? (
        <button type="button" className={styles.more} disabled={isValidating} onClick={() => void setSize(size + 1)}>
          Next
        </button>
      ) : null}
      <p className={styles.status} aria-live="polite">
        {error ? "The accounts could not be loaded." : data && rows.length === 0 ? "No accounts are on this list." : ""}
      </p>
    </div>
  );
}
