"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import { requireDefinition } from "@/lib/dictionaries";
import { dictionaryKeys, dictionaryRoutes, type Page, type ReportRow, type ReportRun } from "@/lib/dictionaries/api";
import { fetcher } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/formatDate";
import { paginate, printRow } from "./paginate";
import styles from "./DictionaryReportPreview.module.css";

/** Document preview of a report run: printed sheets, loaded page by page as the reader scrolls. */
export function DictionaryReportPreview({ slug, runId }: { slug: string; runId: number }) {
  const def = requireDefinition(slug);
  const { data: run, error: runError } = useSWR<ReportRun | undefined>(dictionaryKeys.report(slug, runId), fetcher);
  const { data, size, setSize, isValidating } = useSWRInfinite<Page<ReportRow> | undefined>(
    (index, previous) => {
      if (!run) return null;
      if (index === 0) return dictionaryKeys.reportRows(slug, runId, null);
      return previous?.next_cursor ? dictionaryKeys.reportRows(slug, runId, previous.next_cursor) : null;
    },
    fetcher,
  );
  const format = run?.report_format;
  const columns = useMemo(() => (format ? def.report.columns[format] : []), [def, format]);
  const rows = useMemo(() => (data ?? []).flatMap((p) => p?.items ?? []), [data]);
  const sheets = useMemo(() => paginate(rows.map((r) => printRow(r, columns))), [rows, columns]);
  const complete = Boolean(data && data.length && !data[data.length - 1]?.next_cursor);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || complete) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !isValidating) void setSize(size + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [complete, isValidating, setSize, size]);

  const template = columns.map((_, i) => (i === columns.length - 1 ? "minmax(0, 1fr)" : "auto")).join(" ");
  const pageCount = complete ? String(sheets.length) : `${sheets.length}+`;
  const printedSheets = sheets.length ? sheets : run && complete ? [[]] : [];

  return (
    <div className={styles.viewer}>
      <header className={styles.toolbar}>
        <span className={styles.docTitle}>{run?.title ?? ""}</span>
        <span className={styles.pages} aria-live="polite">
          {sheets.length ? `1 of ${pageCount}` : ""}
        </span>
        <Link className={styles.close} href={dictionaryRoutes.report(slug, run?.version)}>
          Close
        </Link>
      </header>
      <main className={styles.document} aria-label={run?.title ?? "Report"} aria-busy={!complete}>
        {runError ? <p className={styles.message}>This report is no longer available.</p> : null}
        {run
          ? printedSheets.map((sheet, i) => (
              <article key={i} className={styles.sheet} aria-label={`Page ${i + 1}`}>
                <div className={styles.sheetHeader}>
                  <span>{run.site}</span>
                  <h1 className={styles.sheetTitle}>{run.title}</h1>
                  <span className={styles.sheetMeta}>
                    Page: {i + 1}
                    <br />
                    Date: {formatDateTime(run.run_at)}
                    <br />
                    {run.run_by}
                  </span>
                </div>
                <div
                  className={`${styles.table} ${format === "Detail" ? styles.detail : ""}`}
                  style={{ gridTemplateColumns: template }}
                  role="table"
                  aria-label={`${run.title}, page ${i + 1}`}
                >
                  <div className={styles.band} role="row">
                    {columns.map((c) => (
                      <span key={c.key} role="columnheader">
                        {c.label}
                      </span>
                    ))}
                  </div>
                  {sheet.map((row) => (
                    <div key={row.key} className={styles.row} role="row">
                      {row.cells.map((lines, ci) => (
                        <span key={columns[ci]?.key ?? ci} role="cell">
                          {lines.map((line, li) => (
                            <span key={li} className={styles.line}>
                              {line}
                            </span>
                          ))}
                        </span>
                      ))}
                    </div>
                  ))}
                  {complete && i === printedSheets.length - 1 && !rows.length ? (
                    <p className={styles.none}>No entries match the selected criteria.</p>
                  ) : null}
                </div>
              </article>
            ))
          : null}
        {!complete ? <div ref={sentinel} className={styles.sentinel} aria-hidden="true" /> : null}
      </main>
    </div>
  );
}
