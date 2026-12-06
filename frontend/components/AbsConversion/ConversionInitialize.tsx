"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { PickField, RadioBox } from "@/components/common/RoutineFields";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { formatStamp } from "./HomeView";
import { conversionKeys, type ConversionRunDetail, type InitializeMode, type InitializeRequest } from "./types";
import { VolumeLookup } from "./VolumeLookup";
import styles from "./AbsConversion.module.css";

const DESKTOP = "/test/abs-conversion-desktop";

/** ABS Conversion Initialize: roll back the accounts a conversion volume created or edited. */
export function ConversionInitialize() {
  const id = useId();
  const router = useRouter();
  const user = useCurrentUser();
  const { mutate } = useSWRConfig();
  const [mode, setMode] = useState<InitializeMode>("single_volume");
  const [volume, setVolume] = useState<number | null>(null);
  const [mutexes, setMutexes] = useState("No");
  const [active, setActive] = useState<"volume" | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [running, setRunning] = useState(false);
  const { data: run } = useSWR<ConversionRunDetail | undefined>(
    volume ? conversionKeys.run(volume) : null,
    fetcher<ConversionRunDetail>,
  );

  const post = (body: InitializeRequest) =>
    mutationFetcher<ConversionRunDetail>(conversionKeys.initialize(), { arg: { ...body } });

  const pickMode = async (next: InitializeMode) => {
    if (next === "single_volume") {
      setMode(next);
      return;
    }
    // All Databases / All Volumes are checked by the server; outside a conversion system it refuses.
    try {
      await post({ mode: next, volume: null, disable_mutexes: /^y/i.test(mutexes.trim()) });
      setMode(next);
    } catch (err) {
      setErrors(errorLines(err));
    }
  };

  const onOk = async () => {
    if (mode === "single_volume" && !volume) {
      setErrors(["A field needs to be filled in.", "Initialize By Volume on ABS Conversion Initialize"]);
      return;
    }
    setRunning(true);
    try {
      await post({ mode, volume, disable_mutexes: /^y/i.test(mutexes.trim()) });
      await mutate((key) => typeof key === "string" && key.includes("/api/abs-conversion/"));
      router.push(DESKTOP);
    } catch (err) {
      setErrors(errorLines(err));
    } finally {
      setRunning(false);
    }
  };

  const count = (n: number | null | undefined) => (n === null || n === undefined ? "" : n.toLocaleString("en-US"));
  return (
    <AppScreen
      title={
        <>
          <b>ABS Conversion Initialize</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ closeHref: DESKTOP, returnHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{}}
      actions={[
        // The desktop's views stay listed, greyed, while the routine runs.
        { id: "home", label: "Home", disabled: true },
        { id: "summary", label: "Summary", disabled: true, groupStart: true },
        { id: "load-file", label: "Load File", disabled: true },
        { id: "errors", label: "Errors", disabled: true, groupStart: true },
        { id: "validation", label: "Validation", disabled: true },
        { id: "view-abstract", label: "View Abstract", disabled: true },
        { id: "initialize", label: "Initialize", href: "/test/abs-conversion-initialize", selected: true, groupStart: true },
        { id: "parameters", label: "Parameters", disabled: true, groupStart: true },
        { id: "specification", label: "Specification", disabled: true },
        { id: "single-mode", label: "Single Mode", disabled: true, groupStart: true },
      ]}
      actionsLabel="ABS Conversion Initialize views"
      panelWidth={137}
      footer={{
        center: <Button disabled>Failure Report</Button>,
        end: (
          <>
            <Button onClick={() => router.push(DESKTOP)}>Cancel</Button>
            <Button onClick={onOk} disabled={running}>
              OK
            </Button>
          </>
        ),
      }}
    >
      <div className={styles.initialize}>
        <div className={`${styles.panel} ${styles.initRow}`}>
          <span className={styles.formLabel} id={`${id}-mode`}>
            <span aria-hidden="true">* </span>Initialize Mode
          </span>
          <RadioBox
            ariaLabel="Initialize Mode"
            inline
            name={`${id}-mode-radio`}
            value={mode}
            onChange={(v) => void pickMode(v)}
            options={[
              { value: "all_databases", label: "All Databases" },
              { value: "single_volume", label: "Single Volume" },
              { value: "all_volumes", label: "All Volumes" },
            ]}
            className={styles.inlineRadios}
          />
        </div>
        <div className={`${styles.panel} ${styles.initRow} ${styles.initField}`}>
          <PickField
            label="Initialize By Volume"
            name="Initialize By Volume"
            required
            value={volume ? String(volume) : ""}
            active={active === "volume"}
            onFocus={() => setActive("volume")}
            onPick={() => setLookupOpen(true)}
          />
        </div>
        <div className={`${styles.panel} ${styles.initRow} ${styles.initField}`}>
          <label className={styles.formLabel} htmlFor={`${id}-mutexes`}>
            <span aria-hidden="true">* </span>Disable Mutexes
          </label>
          <input
            id={`${id}-mutexes`}
            className={styles.select}
            value={mutexes}
            maxLength={3}
            autoComplete="off"
            onChange={(e) => setMutexes(e.target.value)}
            onBlur={() => setMutexes(/^y/i.test(mutexes.trim()) ? "Yes" : "No")}
          />
        </div>
        <div className={styles.warning} role="note">
          <p className={styles.warningTitle}>WARNING!</p>
          <p>
            All accounts created or edited via the load for Volume {volume ?? ""} will be deleted or rolled back to their
            pre-conversion run state, provided that there have not been any edits to the account since the
            conversion run. If an account has been edited since the conversion load it will not be deleted or rolled
            back and will be noted on the Initialization Failure report.
          </p>
        </div>
        <table className={`${styles.table} ${styles.readGrid}`}>
          <colgroup>
            <col style={{ width: "39.7%" }} />
            <col style={{ width: "37.5%" }} />
            <col style={{ width: "10.9%" }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Read Started</th>
              <th scope="col">Read Completed</th>
              <th scope="col">ABS Objects</th>
              <th scope="col">Records Read</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{formatStamp(run?.start_time ?? null)}</td>
              <td>{formatStamp(run?.end_time ?? null)}</td>
              <td className={styles.num}>{count(run?.abs_objects)}</td>
              <td className={styles.num}>{count(run?.records_read)}</td>
            </tr>
          </tbody>
        </table>
        <table className={`${styles.table} ${styles.volumeGrid}`}>
          <tbody>
            <tr>
              <th scope="row">Volume Comment</th>
              <td>{run?.comment ?? ""}</td>
            </tr>
            <tr>
              <th scope="row">File Path</th>
              <td>{run?.file_path ?? ""}</td>
            </tr>
            <tr>
              <th scope="row">File Name</th>
              <td>{run?.file_name ?? ""}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <VolumeLookup
        open={lookupOpen}
        onClose={() => setLookupOpen(false)}
        onConfirm={(v) => {
          setVolume(v);
          setLookupOpen(false);
        }}
      />
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} width={628} />
    </AppScreen>
  );
}
