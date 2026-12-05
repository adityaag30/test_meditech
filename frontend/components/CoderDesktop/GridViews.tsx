"use client";

import { useId, type ReactNode } from "react";
import useSWR from "swr";
import { RecordGrid } from "@/components/Dictionary/RecordGrid";
import { fetcher } from "@/lib/fetcher";
import { recordLocatorKeys, shortDate, type RecordStatus } from "@/lib/recordLocator";
import type { GridColumnDef } from "@/lib/dictionaries/types";
import styles from "./CoderDesktop.module.css";

interface TitledGridProps {
  title: string;
  columns: GridColumnDef[];
  rows?: string[][];
  visibleRows?: number;
  size: "narrow" | "medium" | "wide";
  /** Small button beside the title (Summary "Edit" / "Review"). */
  action?: ReactNode;
}

/** A titled grid of the coder desktop's sub-screens (Summary, Record Inquiry, History). */
export function TitledGrid({ title, columns, rows = [], visibleRows = 1, size, action }: TitledGridProps) {
  const id = useId();
  return (
    <section className={`${styles.titledGrid} ${styles[size]}`} aria-labelledby={id}>
      <h3 id={id} className={styles.gridTitle}>
        {title}
        {action}
      </h3>
      <RecordGrid grid={{ attribute: title, columns, rows: visibleRows, gap: 0 }} value={rows} />
    </section>
  );
}

export const col = (label: string, width: number): GridColumnDef => ({ label, width });

/** Record Inquiry: where the patient's paper record portions are, sign-outs, requests, deficiencies. */
export function RecordInquiryView({ mrn }: { mrn?: string }) {
  const { data: status } = useSWR<RecordStatus | undefined>(mrn ? recordLocatorKeys.status(mrn) : null, fetcher<RecordStatus>);
  const perm = status?.permanent_locations ?? [];
  const out = status?.signed_out ?? [];
  const pending = status?.pending_requests ?? [];
  return (
    <div className={`${styles.view} ${styles.stack}`}>
      <TitledGrid
        title="Permanent Record Locations"
        size="medium"
        columns={[col("Portion", 270), col("From Date", 55), col("Thru Date", 55), col("Location", 210), col("Comment", 200)]}
        rows={perm.map((p) => [p.portion, shortDate(p.from_date), shortDate(p.thru_date), p.location, p.comment])}
        visibleRows={Math.max(1, perm.length)}
      />
      <TitledGrid
        title="Signed Out Portions"
        size="wide"
        columns={[col("Portion", 270), col("Signed Out To", 320), col("Date Out", 55), col("Comment", 300)]}
        rows={out.map((o) => [o.portion, o.signed_out_to, shortDate(o.date_out), o.comment])}
        visibleRows={Math.max(1, out.length)}
      />
      <TitledGrid
        title="Pending Requests"
        size="wide"
        columns={[col("Portion", 220), col("Requested By", 215), col("Reason", 210), col("Date Needed", 70), col("Comment", 200)]}
        rows={pending.map((r) => [r.portion, r.requester, r.reason, shortDate(r.date_needed), r.comment])}
        visibleRows={Math.max(1, pending.length)}
      />
      <TitledGrid
        title="Incomplete Records"
        size="narrow"
        columns={[col("Account Num", 215), col("Type", 28), col("Record Available", 90), col("Days Inc", 47), col("Days Del", 47)]}
      />
    </div>
  );
}
