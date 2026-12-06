"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { LookupField } from "@/components/common/LookupField";
import { PrintDestinationModal } from "@/components/common/PrintDestinationModal";
import { EntryLookup } from "@/components/Dictionary/EntryLookup";
import { VersionLookup } from "@/components/Dictionary/VersionLookup";
import routine from "@/components/GrouperRoutines/Routine.module.css";
import { errorText, grouperKeys, type CcCheck, type LoadInfo, type ReportRun } from "@/components/GrouperRoutines/api";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import styles from "./CcExclusion.module.css";

const MAIN_MENU = "/test";
type Field = "prin" | "sec" | "from" | "thru";

/** View Complication/Comorbidity Exclusion: is a secondary diagnosis a CC for a principal diagnosis? */
export function CcExclusionScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const { data: info } = useSWR<LoadInfo | undefined>(grouperKeys.loadInfo(), fetcher<LoadInfo>);
  const [chosenVersion, setChosenVersion] = useState<string | null>(null);
  const version = chosenVersion ?? info?.latest_version ?? null;
  const [mode, setMode] = useState<"view" | "report">("view");
  const [codes, setCodes] = useState<Record<Field, string>>({ prin: "", sec: "", from: "", thru: "" });
  const [committed, setCommitted] = useState({ prin: "", sec: "" });
  const [lookup, setLookup] = useState<Field | "version" | null>(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [printOpen, setPrintOpen] = useState(false);
  const { data: check, error: checkError } = useSWR<CcCheck | undefined>(
    version && committed.prin
      ? grouperKeys.ccCheck({ version, prin_dx: committed.prin, sec_dx: committed.sec || null })
      : null,
    fetcher<CcCheck>,
  );
  const report = useSWRMutation(grouperKeys.ccReports(), mutationFetcher<ReportRun>);
  const fromRef = useRef<HTMLInputElement>(null);
  // The report form opens with "* From Principal Dx" active (green).
  useEffect(() => {
    if (mode === "report") fromRef.current?.focus();
  }, [mode]);

  const setCode = (field: Field, value: string) => setCodes((c) => ({ ...c, [field]: value.toUpperCase() }));
  const commit = (field: "prin" | "sec", value = codes[field]) => {
    setCommitted((c) => (field === "prin" ? { prin: value.trim(), sec: c.sec } : { ...c, sec: value.trim() }));
  };
  const field = (id: Field, label: string) => (
    <LookupField
      ref={id === "from" ? fromRef : undefined}
      id={`cc-${id}`}
      className={styles.code}
      value={codes[id]}
      maxLength={16}
      lookupLabel={`ICD Diagnosis Lookup - ${version ?? ""}`}
      onLookup={() => setLookup(id)}
      onChange={(e) => setCode(id, e.target.value)}
      onBlur={id === "prin" || id === "sec" ? () => commit(id) : undefined}
      onKeyUp={(e) => {
        if (e.key === "Enter" && (id === "prin" || id === "sec")) commit(id);
      }}
      aria-label={label}
    />
  );

  const runReport = () => {
    const from = codes.from.trim();
    const thru = codes.thru.trim();
    const missing = [!from && "From Principal Dx", !thru && "Thru Principal Dx"].filter(Boolean) as string[];
    if (missing.length) {
      setErrors([`${missing.length} field${missing.length === 1 ? " needs" : "s need"} to be filled in.`, ...missing]);
      return;
    }
    if (thru < from) {
      setErrors(["Cannot be less than From Prin Dx."]);
      return;
    }
    setPrintOpen(true);
  };

  const notFound = checkError ? errorText(checkError) : null;

  return (
    <AppScreen
      title={
        <>
          <b>View Complication/Comorbidity Exclusion</b> (EF2 TEST - TEST)&nbsp;&nbsp; HIM Dept: <b>SEFHIM</b>
        </>
      }
      titleBar={{ closeHref: MAIN_MENU, userInitials: user?.initials }}
      hideContext
      hidePanel
      footer={{
        start: (
          <Button disabled={mode !== "view"} onClick={() => setLookup("version")}>
            Change Version
          </Button>
        ),
        center: (
          <Button disabled={!version || report.isMutating} onClick={() => (mode === "view" ? setMode("report") : runReport())}>
            Report
          </Button>
        ),
        end: (
          <Button onClick={() => (mode === "report" ? setMode("view") : router.push(MAIN_MENU))}>Cancel</Button>
        ),
      }}
    >
      <div className={`${routine.workspace} ${styles.workspace}`}>
        {mode === "view" ? (
          <div className={styles.view}>
            <div className={`${routine.frame} ${styles.versionBox}`}>
              <label htmlFor="cc-version" className={routine.label}>
                Version
              </label>
              <LookupField
                id="cc-version"
                className={styles.version}
                value={version ?? ""}
                readOnly
                lookupLabel="Grouper Version Lookup"
                onLookup={() => setLookup("version")}
                onClick={() => setLookup("version")}
              />
            </div>
            <div className={`${routine.frame} ${routine.rows} ${styles.dx}`}>
              <label htmlFor="cc-prin" className={routine.label}>
                Prin DX
              </label>
              {field("prin", "Prin DX")}
              <span className={routine.label}>Prin DX Name</span>
              <span className={`${routine.text} ${routine.readonly}`}>{check?.prin_dx_name ?? ""}</span>
              <span className={styles.spacer} aria-hidden="true" />
              <label htmlFor="cc-sec" className={routine.label}>
                Sec DX
              </label>
              {field("sec", "Sec DX")}
              <span className={routine.label}>Sec DX Name</span>
              <span className={`${routine.text} ${routine.readonly}`}>{check?.sec_dx_name ?? ""}</span>
            </div>
            {notFound ? (
              <p className={styles.error} role="alert">
                {notFound}
              </p>
            ) : null}
            <div className={`${routine.frame} ${routine.rows} ${styles.result}`} aria-live="polite">
              <span className={routine.label}>Prin DX Exclusion Group</span>
              <span className={`${routine.text} ${routine.readonly}`}>{check?.prin_dx_exclusion_group ?? ""}</span>
              <span className={routine.label}>Sec DX Exclusion Index</span>
              <span className={`${routine.text} ${routine.readonly}`}>{check?.sec_dx_exclusion_index ?? ""}</span>
            </div>
            <div className={`${routine.frame} ${routine.rows} ${styles.result}`} aria-live="polite">
              <span className={routine.label}>Complication/Comorbidity</span>
              <span className={`${routine.text} ${routine.readonly}`}>{check?.complication_comorbidity ?? ""}</span>
            </div>
          </div>
        ) : (
          <div className={styles.reportForm}>
            <div className={`${routine.frame} ${routine.rows} ${styles.reportVersion}`}>
              <span className={routine.label}>Version</span>
              <span className={`${routine.text} ${routine.readonly}`}>{version ?? ""}</span>
            </div>
            <div className={`${routine.frame} ${routine.rows}`}>
              <label htmlFor="cc-from" className={`${routine.label} ${routine.required}`}>
                From Principal Dx
              </label>
              {field("from", "From Principal Dx")}
              <label htmlFor="cc-thru" className={`${routine.label} ${routine.required}`}>
                Thru Principal Dx
              </label>
              {field("thru", "Thru Principal Dx")}
            </div>
          </div>
        )}
      </div>

      <VersionLookup
        open={lookup === "version"}
        onClose={() => setLookup(null)}
        onConfirm={(_mnemonic, v) => {
          setChosenVersion(v.mnemonic);
          setLookup(null);
        }}
      />
      <EntryLookup
        open={lookup !== null && lookup !== "version"}
        slug="icd-diagnosis"
        title={`ICD Diagnosis Lookup - ${version ?? ""}`}
        version={version}
        onClose={() => setLookup(null)}
        onConfirm={(rows) => {
          const row = rows[0];
          if (row && lookup && lookup !== "version") {
            setCode(lookup, row.mnemonic);
            if (lookup === "prin" || lookup === "sec") commit(lookup, row.mnemonic);
          }
          setLookup(null);
        }}
      />
      <PrintDestinationModal
        open={printOpen}
        busy={report.isMutating}
        onClose={() => setPrintOpen(false)}
        onConfirm={async ({ destination, copies }) => {
          try {
            await report.trigger({
              version,
              from_prin_dx: codes.from.trim(),
              thru_prin_dx: codes.thru.trim(),
              destination,
              copies,
            });
            setPrintOpen(false);
            setMode("view");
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
