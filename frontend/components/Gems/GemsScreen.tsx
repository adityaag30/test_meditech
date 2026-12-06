"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useSWRMutation from "swr/mutation";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { PrintDestinationModal } from "@/components/common/PrintDestinationModal";
import { RadioBox } from "@/components/common/RoutineFields";
import routine from "@/components/GrouperRoutines/Routine.module.css";
import { errorText, grouperKeys, type GemFileType, type ReportRun } from "@/components/GrouperRoutines/api";
import { mutationFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { BLANK_REPORT, GemsReport, reportErrors, type ReportState } from "./GemsReport";
import { GemsView } from "./GemsView";
import { FILE_TYPES } from "./lookups";
import styles from "./Gems.module.css";

const MAIN_MENU = "/test";
type Mode = "view" | "report" | "overrides";

/** General Equivalency Mappings (GEMs): view a code's ICD-9 / ICD-10 mapping or print a GEMs report. */
export function GemsScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const [mode, setMode] = useState<Mode>("view");
  const [fileType, setFileType] = useState<GemFileType>("dx_9_10");
  const [report, setReport] = useState<ReportState>(BLANK_REPORT);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [printOpen, setPrintOpen] = useState(false);
  const run = useSWRMutation(grouperKeys.gemReports(), mutationFetcher<ReportRun>);

  const changeFileType = (next: GemFileType) => {
    setFileType(next);
    setReport(BLANK_REPORT);
  };

  const ok = () => {
    const errs = reportErrors(report);
    if (errs) setErrors(errs);
    else setPrintOpen(true);
  };

  return (
    <AppScreen
      title={
        <>
          <b>General Equivalency Mappings (GEMs)</b> (EF2 TEST - TEST)&nbsp;&nbsp; HIM Dept: <b>SEFHIM</b>
        </>
      }
      titleBar={{ closeHref: MAIN_MENU, userInitials: user?.initials }}
      hideContext
      actionsLabel="GEMs modes"
      actionsAlign="center"
      actions={[
        { id: "view", label: "View", selected: mode === "view", onSelect: () => setMode("view") },
        { id: "report", label: "Report", selected: mode === "report", onSelect: () => setMode("report") },
        { id: "overrides", label: "GEMs Overrides", selected: mode === "overrides", onSelect: () => setMode("overrides") },
      ]}
      panelWidth={150}
      footer={{
        start: <Button disabled>Change Code</Button>,
        end:
          mode !== "report" ? (
            <Button onClick={() => router.push(MAIN_MENU)}>Cancel</Button>
          ) : (
            <Button disabled={run.isMutating} onClick={ok}>
              OK
            </Button>
          ),
      }}
    >
      <div className={`${routine.workspace} ${styles.workspace}`}>
        <RadioBox
          className={styles.fileType}
          legend={
            <>
              <span className={styles.heading}>
                {mode === "view" ? "View GEMs" : mode === "report" ? "GEMs Report" : "GEMs Override"}
              </span>
              <span className={styles.subHeading}>Select File Type</span>
            </>
          }
          name="gem-file-type"
          value={fileType}
          onChange={changeFileType}
          options={FILE_TYPES}
        />
        {mode !== "report" ? (
          <GemsView key={`${mode}-${fileType}`} fileType={fileType} />
        ) : (
          <GemsReport fileType={fileType} state={report} onChange={(patch) => setReport((r) => ({ ...r, ...patch }))} />
        )}
      </div>
      <PrintDestinationModal
        open={printOpen}
        busy={run.isMutating}
        onClose={() => setPrintOpen(false)}
        onConfirm={async ({ destination, copies }) => {
          try {
            await run.trigger({
              file_type: fileType,
              from_version: report.version?.from_version ?? "",
              include: report.include,
              codes: report.include === "selected" ? report.codes.map((c) => c.code) : [],
              from_mnemonic: report.include === "range" ? report.fromMnemonic.trim() : null,
              thru_mnemonic: report.include === "range" ? report.thruMnemonic.trim() : null,
              active: report.active,
              include_override: report.override === "yes",
              destination,
              copies,
            });
            setPrintOpen(false);
            setReport(BLANK_REPORT);
          } catch (err) {
            setPrintOpen(false);
            setErrors([errorText(err)]);
          }
        }}
      />
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
    </AppScreen>
  );
}
