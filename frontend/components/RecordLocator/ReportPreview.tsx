"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import useSWR from "swr";
import useSWRInfinite from "swr/infinite";
import { LINES_PER_SHEET } from "@/components/DictionaryReportPreview/paginate";
import { fetcher } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/formatDate";
import { recordLocatorKeys, recordLocatorRoutes, type ReportLine, type ReportLinePage, type ReportRunOut } from "@/lib/recordLocator";
import sheetStyles from "@/components/DictionaryReportPreview/DictionaryReportPreview.module.css";
import styles from "./RecordLocator.module.css";

/** Text columns printed twice as wide as the dates and counts. */
const WIDE_COLUMNS = new Set(["Name", "Portion", "Comment", "User"]);

type Printed = { kind: "group"; text: string } | { kind: "row"; cells: string[] };

/** Lines grouped under their Location/User heading; a new group starts a sheet when the run asks for page breaks. */
function paginateLines(lines: ReportLine[], pageBreak: boolean): Printed[][] {
  const sheets: Printed[][] = [];
  let sheet: Printed[] = [];
  let group: string | null = null;
  const flush = () => {
    if (sheet.length) sheets.push(sheet);
    sheet = [];
  };
  lines.forEach((line) => {
    if (line.group !== group) {
      if (pageBreak && group !== null) flush();
      group = line.group;
      if (line.group) {
        if (sheet.length + 2 > LINES_PER_SHEET) flush();
        sheet.push({ kind: "group", text: line.group });
      }
    }
    if (sheet.length + 1 > LINES_PER_SHEET) flush();
    sheet.push({ kind: "row", cells: line.cells });
  });
  flush();
  return sheets;
}

/** Printed preview of a Record Locator report run, loaded page by page as the reader scrolls. */
export function RecordLocatorReportPreview({ runId }: { runId: number }) {
  const { data: run, error } = useSWR<ReportRunOut | undefined>(runId ? recordLocatorKeys.run(runId) : null, fetcher<ReportRunOut>);
  const { data, size, setSize, isValidating } = useSWRInfinite<ReportLinePage | undefined>(
    (index, previous: ReportLinePage | undefined) => {
      if (!run) return null;
      if (index === 0) return recordLocatorKeys.lines(runId, null);
      return previous?.next_cursor ? recordLocatorKeys.lines(runId, previous.next_cursor) : null;
    },
    fetcher<ReportLinePage>,
  );
  const lines = useMemo(() => (data ?? []).flatMap((p) => p?.items ?? []), [data]);
  const sheets = useMemo(() => paginateLines(lines, Boolean(run?.page_break)), [lines, run?.page_break]);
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

  const columns = run?.columns ?? [];
  const template = columns.map((c) => (WIDE_COLUMNS.has(c) ? "minmax(0, 2fr)" : "minmax(0, 1fr)")).join(" ");
  const empty = complete && !lines.length;
  const printed = sheets.length ? sheets : run && complete ? [[]] : [];
  const back = run?.report === "productivity" ? recordLocatorRoutes.productivityReport : recordLocatorRoutes.signedOutReport;
  const pageCount = complete ? String(sheets.length || 1) : `${sheets.length}+`;

  return (
    <div className={sheetStyles.viewer}>
      <header className={sheetStyles.toolbar}>
        <span className={sheetStyles.docTitle}>{run?.title ?? ""}</span>
        <span className={sheetStyles.pages} aria-live="polite">
          {printed.length ? `1 of ${pageCount}` : ""}
        </span>
        <Link className={sheetStyles.close} href={back}>
          Close
        </Link>
      </header>
      <main className={sheetStyles.document} aria-label={run?.title ?? "Report"} aria-busy={Boolean(run) && !complete}>
        {error ? <p className={sheetStyles.message}>This report is no longer available.</p> : null}
        {run
          ? printed.map((sheet, i) => (
              <article key={i} className={`${sheetStyles.sheet} ${styles.reportSheet}`} aria-label={`Page ${empty ? 0 : i + 1}`}>
                <div className={`${sheetStyles.sheetHeader} ${styles.reportSheetHeader}`}>
                  <span>{run.site}</span>
                  <h1 className={`${sheetStyles.sheetTitle} ${styles.reportSheetTitle}`}>
                    {run.title}
                    <br />
                    {run.subtitle}
                  </h1>
                  <span className={sheetStyles.sheetMeta}>
                    Page: {empty ? 0 : i + 1}
                    <br />
                    Date: {formatDateTime(run.run_at)}
                    <br />
                    {run.run_by}
                  </span>
                </div>
                {empty ? (
                  <p className={sheetStyles.none}>No records found</p>
                ) : (
                  <div className={`${sheetStyles.table} ${styles.reportTable}`} role="table" aria-label={`${run.title}, page ${i + 1}`}>
                    <div className={`${sheetStyles.band} ${styles.reportBand}`} role="row" style={{ gridTemplateColumns: template }}>
                      {columns.map((c) => (
                        <span key={c} role="columnheader">
                          {c}
                        </span>
                      ))}
                    </div>
                    {sheet.map((line, li) =>
                      line.kind === "group" ? (
                        <div key={li} role="row" className={styles.reportGroup}>
                          <span role="cell">{line.text}</span>
                        </div>
                      ) : (
                        <div key={li} className={sheetStyles.row} role="row" style={{ gridTemplateColumns: template }}>
                          {line.cells.map((cell, ci) => (
                            <span key={ci} role="cell">
                              {cell}
                            </span>
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                )}
              </article>
            ))
          : null}
        {run && !complete ? <div ref={sentinel} className={sheetStyles.sentinel} aria-hidden="true" /> : null}
      </main>
    </div>
  );
}
