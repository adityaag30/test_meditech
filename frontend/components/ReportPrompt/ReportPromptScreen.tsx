"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import useSWR, { useSWRConfig } from "swr";
import { TitleBar } from "@/components/TitleBar";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { PrintDestinationModal, type PrintDestinationChoice } from "@/components/common/PrintDestinationModal";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { mainMenuKeys, type SessionContext } from "@/lib/mainMenu";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { CHART_GRID_ROWS, ChartDocumentGrid } from "./ChartDocumentGrid";
import { PatientFields } from "./PatientFields";
import { firstField, PromptField } from "./PromptField";
import { REPORTS, reportFields, type Block } from "./reports";
import { RestrictList } from "./RestrictList";
import { ScheduleDialog } from "./ScheduleDialog";
import { WindowIcons } from "./WindowIcons";
import {
  reportPromptKeys,
  type ChartDocumentRow,
  type ReportCriteria,
  type ReportPromptKey,
  type ReportPromptRunOut,
} from "./types";
import styles from "./ReportPrompt.module.css";

const MAIN_MENU = "/test";
const EMPTY_ROW: ChartDocumentRow = { database: "", from_date: "", thru_date: "" };

type Dialog =
  | { kind: "error"; lines: string[] }
  | { kind: "warning" }
  | { kind: "print" }
  | { kind: "schedule" }
  | { kind: "message" }
  | null;

function missingMessage(count: number): string {
  return count === 1 ? "1 required field is missing!" : `${count} required fields are missing!`;
}

/** One Medical Records Management report prompt: criteria → OK → Print Destination → run recorded. */
export function ReportPromptScreen({ report }: { report: ReportPromptKey }) {
  const def = REPORTS[report];
  const router = useRouter();
  const user = useCurrentUser();
  const { mutate } = useSWRConfig();
  const { data: session } = useSWR<SessionContext | undefined>(mainMenuKeys.sessionContext(), fetcher<SessionContext>);
  const [values, setValues] = useState<Record<string, string>>(() => ({ ...def.defaults }));
  const [lists, setLists] = useState<Record<string, string[]>>({});
  const [rows, setRows] = useState<ChartDocumentRow[]>(() => Array.from({ length: CHART_GRID_ROWS }, () => EMPTY_ROW));
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // The prompt opens with its first field focused.
  useEffect(() => {
    firstField(formRef.current)?.focus();
  }, []);

  const setValue = (id: string, value: string) => setValues((v) => ({ ...v, [id]: value }));
  const showError = (message: string) => setDialog({ kind: "error", lines: [message] });
  const hasGrid = def.blocks.some((b) => b.type === "chart-grid");
  const completeRows = rows.filter((r) => r.database && r.from_date && r.thru_date);

  const criteria = (): ReportCriteria => {
    const out: ReportCriteria = {};
    for (const f of reportFields(def.blocks)) if (values[f.id]) out[f.id] = values[f.id];
    if (def.needsAccount) {
      if (values.med_rec_num) out.med_rec_num = values.med_rec_num;
      if (values.account_num) out.account_num = values.account_num;
    }
    for (const [id, list] of Object.entries(lists)) if (list.length) out[id] = list;
    if (hasGrid) out.rows = completeRows;
    return out;
  };

  const missingCount = reportFields(def.blocks).filter((f) => f.required && !values[f.id]).length;
  const okDisabled =
    busy || (def.needsAccount && !values.account_num) || (def.okNeedsRequired && missingCount > 0);

  const onOk = () => {
    const missing = missingCount;
    const gridMissing =
      hasGrid && !completeRows.length ? Object.values(rows[0]).filter((v) => !v).length : 0;
    if (missing + gridMissing) {
      setDialog({ kind: "error", lines: [missingMessage(missing + gridMissing)] });
      return;
    }
    const broad = completeRows.some((r) => r.database === "ALL" || (r.from_date === "BEGINNING" && r.thru_date === "END"));
    setDialog(hasGrid && broad ? { kind: "warning" } : { kind: "print" });
  };

  const run = async (choice: PrintDestinationChoice) => {
    setBusy(true);
    try {
      const out = await mutationFetcher<ReportPromptRunOut>(reportPromptKeys.runs(report), {
        arg: { criteria: criteria(), destination: choice.destination, copies: choice.copies },
      });
      await mutate((key) => typeof key === "string" && key.startsWith(reportPromptKeys.runs(report)));
      setDialog(out && out.records_found === 0 ? { kind: "message" } : null);
    } catch (err) {
      setDialog({ kind: "error", lines: errorLines(err) });
    } finally {
      setBusy(false);
    }
  };

  const renderBlock = (block: Block, key: string) => {
    switch (block.type) {
      case "patient":
        return (
          <PatientFields
            key={key}
            labelWidth={block.labelWidth}
            valueWidth={block.valueWidth}
            value={{
              med_rec_num: values.med_rec_num ?? "",
              name: values.name ?? "",
              account_num: values.account_num ?? "",
            }}
            onChange={(p) => setValues((v) => ({ ...v, ...p }))}
            onError={showError}
          />
        );
      case "group":
        return (
          <div
            key={key}
            className={styles.group}
            style={{ "--label-w": `${block.labelWidth}px`, "--value-w": `${block.valueWidth}px` } as CSSProperties}
          >
            {block.fields.map((f) => (
              <PromptField
                key={f.id}
                field={f}
                value={values[f.id] ?? ""}
                alignEnd={block.alignEnd}
                rowClassName={f.gapBefore ? styles.gapBefore : undefined}
                onChange={(v) => setValue(f.id, v)}
                onError={showError}
              />
            ))}
          </div>
        );
      case "list": {
        const source = block.source(values);
        return (
          <RestrictList
            key={`${key}-${source ?? "off"}`}
            label={block.label}
            width={block.width}
            source={source}
            values={source ? (lists[block.id] ?? []) : []}
            onChange={(next) => setLists((l) => ({ ...l, [block.id]: next }))}
          />
        );
      }
      case "row":
        return (
          <div key={key} className={styles.row}>
            {block.blocks.map((b, i) => renderBlock(b, `${key}-${i}`))}
          </div>
        );
      case "chart-grid":
        return <ChartDocumentGrid key={key} rows={rows} onChange={setRows} onError={showError} />;
    }
  };

  const facility = session?.facility?.mnemonic;

  return (
    <div className={styles.screen}>
      <TitleBar
        title={
          <>
            <b>{def.name}</b> (MCH EF2 TESTN - Test)
            {def.facilityInTitle && facility ? (
              <>
                &nbsp;&nbsp; Facility: <b>{facility}</b>
              </>
            ) : null}
          </>
        }
        closeHref={MAIN_MENU}
        userInitials={user?.initials}
      />
      <div className={styles.stage}>
        <div className={styles.window}>
          <div className={styles.band} />
          <main className={styles.body}>
            <form
              ref={formRef}
              className={styles.stack}
              aria-label={def.name}
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              {def.blocks.map((b, i) => renderBlock(b, String(i)))}
            </form>
          </main>
          <div className={styles.panel}>
            <WindowIcons />
          </div>
          <footer className={styles.footer} aria-label="Report actions">
            <Button onClick={() => router.push(MAIN_MENU)}>Cancel</Button>
            <Button disabled={okDisabled} onClick={onOk}>
              OK
            </Button>
          </footer>
        </div>
      </div>

      <ErrorDialog
        open={dialog?.kind === "error"}
        lines={dialog?.kind === "error" ? dialog.lines : []}
        buttonLabel="Close"
        onClose={() => setDialog(null)}
      />
      <ErrorDialog
        open={dialog?.kind === "warning"}
        title="Warning"
        icon="warning"
        width={880}
        lines={["Warning! Using ALL databases or BEGINNING->END date range can take a long time. Continue?"]}
        onYes={() => setDialog({ kind: "print" })}
        onClose={() => setDialog(null)}
      />
      <ErrorDialog
        open={dialog?.kind === "message"}
        title="Message"
        icon="info"
        buttonLabel="Close"
        lines={["No records found."]}
        onClose={() => setDialog(null)}
      />
      <PrintDestinationModal
        open={dialog?.kind === "print"}
        variant="report"
        busy={busy}
        onClose={() => setDialog(null)}
        onConfirm={(choice) => void run(choice)}
        onSchedule={def.schedule ? () => setDialog({ kind: "schedule" }) : undefined}
      />
      {def.schedule ? (
        <ScheduleDialog
          open={dialog?.kind === "schedule"}
          onClose={() => setDialog({ kind: "print" })}
          onDestination={() => setDialog({ kind: "print" })}
        />
      ) : null}
    </div>
  );
}
