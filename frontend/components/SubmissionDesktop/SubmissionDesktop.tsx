"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import type { ActionItem } from "@/components/ActionPanel";
import { AppScreen } from "@/components/AppScreen";
import type { BottomBarProps } from "@/components/BottomBar";
import { accountHref } from "@/components/CoderDesktop";
import { AccountLookup } from "@/components/CoderDesktop/AccountLookup";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import {
  COMPILE_ROUTE,
  CompileHeader,
  FileNumberLookup,
  SelectionFileSummary,
  selectionKeys,
  type SelectionFileDetail,
} from "@/components/CompileSelectedAccounts";
import { SessionClock } from "@/components/SessionClock";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { AccountList } from "./AccountList";
import { CriteriaForm } from "./CriteriaForm";
import { HomeLists } from "./HomeLists";
import {
  submissionKeys,
  viewHref,
  type ListKey,
  type PatientListCriteria,
  type PatientListCriteriaSave,
  type SubmissionView,
} from "./types";
import styles from "./SubmissionDesktop.module.css";

const LIST_KEYS: ListKey[] = ["patient-list", "recently-accessed", "selection-file"];
const HEADINGS: Record<ListKey, string> = {
  "patient-list": "Patient List Criteria",
  "recently-accessed": "Recently Accessed",
  "selection-file": "Selection File",
};

const strip = (saved: PatientListCriteria): PatientListCriteriaSave => {
  const rest: Partial<PatientListCriteria> = { ...saved };
  delete rest.compiled_at;
  delete rest.account_count;
  return rest as PatientListCriteriaSave;
};

/** Submission Management Desktop: worklist Home, Patient List Criteria, worklists and Selection File. */
export function SubmissionDesktop() {
  const id = useId();
  const router = useRouter();
  const params = useSearchParams();
  const user = useCurrentUser();
  const { mutate } = useSWRConfig();
  const rawView = params.get("view");
  const view: SubmissionView = rawView === "criteria" || rawView === "list" || rawView === "selection-file" ? rawView : "home";
  const listParam = params.get("list");
  const list: ListKey = LIST_KEYS.includes(listParam as ListKey) ? (listParam as ListKey) : "patient-list";
  const fileParam = Number(params.get("file") ?? "");
  const fileNumber = Number.isInteger(fileParam) && fileParam > 0 ? fileParam : null;
  const [lookupOpen, setLookupOpen] = useState(false);
  const [fileLookupOpen, setFileLookupOpen] = useState(false);
  const [fileText, setFileText] = useState(fileNumber ? String(fileNumber) : "");
  const [errors, setErrors] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const { data: saved } = useSWR<PatientListCriteria | undefined>(submissionKeys.criteria(), fetcher<PatientListCriteria>);
  const [draft, setDraft] = useState<PatientListCriteriaSave | null>(null);
  const form = draft ?? (saved ? strip(saved) : null);
  const { data: file } = useSWR<SelectionFileDetail | undefined>(
    view === "selection-file" && fileNumber ? selectionKeys.file(fileNumber) : null,
    fetcher<SelectionFileDetail>,
  );

  const compile = async () => {
    if (!form) return;
    if (!form.from_reg_date && !form.from_discharge_date) {
      setErrors(["2 fields need to be filled in", "From Reg Date", "From Discharge Date on Criteria"]);
      return;
    }
    setBusy(true);
    try {
      const result = await mutationFetcher<PatientListCriteria>(submissionKeys.compile(), { arg: { ...form } });
      await mutate(submissionKeys.criteria(), result, { revalidate: false });
      await mutate((key) => typeof key === "string" && key.startsWith("/api/submission-desktop/") && key !== submissionKeys.criteria());
      await mutate((key) => Array.isArray(key) || (typeof key === "string" && key.startsWith("$inf$")), undefined, { revalidate: true });
      setDraft(null);
      router.push(viewHref("list", { list: "patient-list" }));
    } catch (err) {
      setErrors(errorLines(err));
    } finally {
      setBusy(false);
    }
  };

  const heading =
    view === "criteria" ? "Patient List Criteria" : view === "list" ? HEADINGS[list] : view === "selection-file" ? "Selection File" : null;
  const inWorklist = view !== "home";
  // Home dims the patient-level functions; inside a worklist every function is drawn enabled.
  const fn = (id: string, label: string, patient: boolean, groupStart?: boolean): ActionItem => ({
    id,
    label,
    groupStart,
    inactive: true,
    disabled: patient && !inWorklist,
  });
  const actions: ActionItem[] = [
    { id: "home", label: "Home", href: viewHref("home"), selected: view === "home" },
    fn("workload", "Workload", false),
    { id: "worklist", label: "Worklist", selected: inWorklist, href: viewHref("list", { list: "recently-accessed" }) },
    { id: "single-mode", label: "Single Mode", onSelect: () => setLookupOpen(true) },
    fn("summary", "Summary", false, true),
    fn("submission-file", "Submission File", false),
    fn("check-error-list", "Check Error List", false),
    fn("halt-submissions", "Halt Submissions", false),
    fn("purge-submissions", "Purge Submissions", false),
    fn("check-abstract", "Check Abstract", true, true),
    fn("edit-abstract", "Edit Abstract", true),
    fn("abs-inquiries", "ABS Inquiries", true),
    fn("batch-unfinalize", "Batch Unfinalize", true),
    fn("batch-finalize", "Batch Finalize", true),
    fn("reg-info", "Reg Info", true),
    fn("echart", "Echart", true, true),
    fn("emr", "EMR", true),
    fn("patient-accounting", "Patient Accounting", true),
    fn("reports", "Reports", false, true),
    fn("preferences", "Preferences", false, true),
  ];

  const listButtons = (
    <>
      <Button disabled={view === "list" || saved?.account_count === null} onClick={() => router.push(viewHref("list", { list: "patient-list" }))}>
        List
      </Button>
      <Button disabled={view === "criteria"} onClick={() => router.push(viewHref("criteria"))}>
        Criteria
      </Button>
    </>
  );
  let footer: BottomBarProps = {};
  if (view === "criteria") {
    footer = {
      center: (
        <>
          {listButtons}
          <Button onClick={() => void compile()} disabled={busy || !form}>
            Compile
          </Button>
          <Button disabled>Print List</Button>
        </>
      ),
    };
  } else if (view === "list") {
    footer = {
      center: (
        <>
          {listButtons}
          <Button disabled>Compile</Button>
          <Button onClick={() => void mutate((key) => Array.isArray(key) || (typeof key === "string" && key.startsWith("$inf$")))}>Refresh</Button>
          <Button disabled>Print List</Button>
        </>
      ),
      end: (
        <>
          <Button disabled>Add</Button>
          <Button disabled>Remove</Button>
          <Button disabled className={styles.twoLine}>
            Save Selected
            <br />
            to New List
          </Button>
          <Button aria-disabled="true" className={styles.twoLine}>
            Save All to
            <br />
            New List
          </Button>
        </>
      ),
    };
  } else if (view === "selection-file") {
    footer = {
      start: (
        <Button disabled className={styles.twoLine}>
          Halt Background
          <br />
          Selection Files
        </Button>
      ),
      center: (
        <>
          <Button disabled={!file} onClick={() => file && router.push(viewHref("list", { list: "selection-file", file: file.file_number }))}>
            List
          </Button>
          <Button disabled>Criteria</Button>
          <Button onClick={() => router.push(`${COMPILE_ROUTE}?mode=new`)}>New File</Button>
          <Button disabled={!file} onClick={() => file && router.push(`${COMPILE_ROUTE}?file=${file.file_number}&mode=edit`)}>
            Recompile
          </Button>
        </>
      ),
      end: (
        <Button disabled={!file} onClick={() => router.push(viewHref("selection-file"))}>
          Cancel
        </Button>
      ),
    };
  }

  const loadFile = (text: string) => {
    const n = Number(text);
    if (Number.isInteger(n) && n > 0) router.push(viewHref("selection-file", { file: n }));
  };

  return (
    <AppScreen
      title={
        <>
          <b>Submission Management Desktop</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ closeHref: "/test", returnHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{
        children: <p className={styles.heading}>{heading ?? <SessionClock variant="date" />}</p>,
      }}
      actions={actions}
      actionsLabel="Submission desktop functions"
      panelWidth={190}
      footer={footer}
    >
      {view === "home" ? <HomeLists /> : null}
      {view === "criteria" ? form ? <CriteriaForm form={form} onChange={setDraft} /> : null : null}
      {view === "list" ? <AccountList key={`${list}-${fileNumber ?? ""}`} list={list} fileNumber={fileNumber} /> : null}
      {view === "selection-file" ? (
        <div className={styles.selectionView}>
          <div className={styles.fileNumber}>
            <label htmlFor={`${id}-file`}>File Number</label>
            <span className={styles.pickWrap}>
              <input
                id={`${id}-file`}
                className={styles.input}
                inputMode="numeric"
                value={fileText}
                onChange={(e) => setFileText(e.target.value.replace(/\D/g, ""))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") loadFile(fileText);
                }}
                onBlur={() => fileText && fileText !== String(fileNumber ?? "") && loadFile(fileText)}
              />
              <button type="button" className={styles.pick} aria-label="Look up File Number" onClick={() => setFileLookupOpen(true)}>
                ▼
              </button>
            </span>
            <span>Count</span>
            <span className={styles.countValue}>{file?.accessible_count?.toLocaleString("en-US") ?? ""}</span>
          </div>
          <CompileHeader file={file} />
          {file ? <SelectionFileSummary file={file} /> : null}
        </div>
      ) : null}
      <AccountLookup
        open={lookupOpen}
        onClose={() => setLookupOpen(false)}
        onConfirm={(accountNumber) => {
          setLookupOpen(false);
          router.push(accountHref(accountNumber));
        }}
      />
      <FileNumberLookup
        open={fileLookupOpen}
        onClose={() => setFileLookupOpen(false)}
        onConfirm={(n) => {
          setFileLookupOpen(false);
          setFileText(String(n));
          loadFile(String(n));
        }}
      />
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
    </AppScreen>
  );
}
