"use client";

import { useState } from "react";
import { StatusGrid } from "@/components/GrouperRoutines/StatusGrid";
import type { SystemStatusMain } from "@/components/GrouperRoutines/api";
import { COMMON, Summary, col, dateOnly, dateTime, descriptionCell, flatten, toggled, type JobRow } from "./jobs";
import styles from "./SystemStatus.module.css";

export interface MainTabProps {
  data: SystemStatusMain | undefined;
}

/** Main tab: Midnight Run (with its jobs), Daily Charge Txn Compile, Scheduled Submission Files. */
export function MainTab({ data }: MainTabProps) {
  const [run, setRun] = useState(0);
  const [charge, setCharge] = useState(0);
  const [submission, setSubmission] = useState(0);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const runs: JobRow[] = (data?.midnight_runs ?? []).map((g) => ({ job: g.job, step: false, group: g }));
  const steps: JobRow[] = (data?.midnight_runs[run]?.children ?? []).map((c) => ({ job: c, step: true }));
  const charges: JobRow[] = (data?.daily_charges ?? []).map((j) => ({ job: j, step: false }));
  const submissions = flatten(data?.submissions ?? [], expanded);
  const sub = submissions[submission]?.job;
  const runColumns = [COMMON.status, COMMON.start, COMMON.end, COMMON.client, COMMON.updated];

  return (
    <div className={styles.panels}>
      <section className={styles.section} aria-label="Midnight Run">
        <StatusGrid
          label="Midnight Run"
          title="Midnight Run"
          columns={runColumns}
          rows={runs}
          getKey={(r) => String(r.job.id)}
          minRows={1}
          maxRows={3}
          selected={runs.length ? run : null}
          onSelect={setRun}
        />
        <StatusGrid
          label="Midnight Run jobs"
          className={styles.nested}
          columns={[
            col("desc", "Job Description", "40%", (r) => r.job.job_description),
            COMMON.status,
            COMMON.start,
            COMMON.end,
          ]}
          rows={steps}
          getKey={(r) => String(r.job.id)}
          minRows={3}
          maxRows={4}
        />
      </section>
      <section className={styles.section} aria-label="Daily Charge Txn Compile">
        <StatusGrid
          label="Daily Charge Txn Compile"
          title={
            <>
              Daily Charge Txn Compile&nbsp;&nbsp;Bus Unit: {data?.facility ?? ""}
            </>
          }
          columns={runColumns}
          rows={charges}
          getKey={(r) => String(r.job.id)}
          minRows={1}
          maxRows={3}
          selected={charges.length ? charge : null}
          onSelect={setCharge}
        />
        <Summary items={[["Charges Posted On", dateOnly(data?.charges_posted_on ?? null)]]} />
      </section>
      <section className={styles.section} aria-label="Scheduled Submission Files">
        <StatusGrid
          label="Scheduled Submission Files"
          title="Scheduled Submission Files"
          columns={[
            col("run", "Run Date", "10%", (r) => (r.step ? "" : dateOnly(r.job.stats_date))),
            col("desc", "Job Description", "26%", (r) =>
              descriptionCell(r, expanded, (id) => setExpanded((s) => toggled(s, id)), true),
            ),
            col("file", "File Num", "8%", (r) => r.job.file_num),
            COMMON.status,
            col("start", "Start Date/Time", "17%", (r) => dateTime(r.job.started_at)),
            col("end", "End Date/Time", "17%", (r) => dateTime(r.job.ended_at)),
          ]}
          rows={submissions}
          getKey={(r) => String(r.job.id)}
          minRows={1}
          maxRows={3}
          selected={submissions.length ? submission : null}
          onSelect={setSubmission}
        />
        <Summary
          items={[
            ["Schedule", sub?.schedule ?? ""],
            ["Type", sub?.file_type ?? ""],
            ["Client", sub?.client ?? ""],
          ]}
        />
      </section>
    </div>
  );
}
