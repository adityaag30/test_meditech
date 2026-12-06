"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { LookupField } from "@/components/common/LookupField";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { errorText, grouperKeys, type GrouperLoad, type LoadCreate, type LoadInfo } from "./api";
import { WebVersionsModal } from "./WebVersionsModal";
import styles from "./LoadDrgUpdate.module.css";
import routine from "./Routine.module.css";

type StepKey = "download_programs" | "load_programs" | "download_instructions" | "load_gems";

const STEPS: Array<{ key: StepKey; label: string }> = [
  { key: "download_programs", label: "Download Grouper programs and files" },
  { key: "load_programs", label: "Load Grouper programs and files" },
  { key: "download_instructions", label: "Download instructions" },
  { key: "load_gems", label: "Load GEMs if available" },
];

const MAIN_MENU = "/test";

/** Load ABS DRG Update File: pick a WEB grouper version and the update steps, then Load. */
export function LoadDrgUpdateScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const versionId = useId();
  const { mutate } = useSWRConfig();
  const { data: info } = useSWR<LoadInfo | undefined>(grouperKeys.loadInfo(), fetcher<LoadInfo>);
  const { trigger, isMutating } = useSWRMutation(grouperKeys.loads(), mutationFetcher<GrouperLoad>);
  const [version, setVersion] = useState("");
  const [steps, setSteps] = useState<Record<StepKey, boolean>>({
    download_programs: true,
    load_programs: true,
    download_instructions: true,
    load_gems: false,
  });
  const [webOpen, setWebOpen] = useState(false);
  const versionRef = useRef<HTMLInputElement>(null);
  // Include Version is the active (green) field when the routine opens.
  useEffect(() => {
    versionRef.current?.focus();
  }, []);
  const [warning, setWarning] = useState(false);
  const [error, setError] = useState<string[] | null>(null);

  const load = async () => {
    setWarning(false);
    const body: LoadCreate = { version: version.trim(), ...steps };
    try {
      await trigger({ ...body });
      await mutate(grouperKeys.versionLoads(body.version));
      router.push(MAIN_MENU);
    } catch (err) {
      setError([errorText(err)]);
    }
  };

  const onLoad = () => {
    if (!STEPS.some((s) => steps[s.key])) {
      setError(["Select at least one Grouper Update step."]);
      return;
    }
    setWarning(true);
  };

  return (
    <AppScreen
      title={
        <>
          <b>Load ABS DRG Update File</b> (EF2 TEST - TEST)&nbsp;&nbsp; HIM Dept: <b>SEFHIM</b>
        </>
      }
      titleBar={{ closeHref: MAIN_MENU, userInitials: user?.initials }}
      hideContext
      actionsLabel="Load ABS DRG Update File actions"
      footer={{
        end: (
          <>
            <Button disabled={isMutating} onClick={() => router.push(MAIN_MENU)}>
              Cancel
            </Button>
            <Button disabled={isMutating || !version.trim()} onClick={onLoad}>
              Load
            </Button>
          </>
        ),
      }}
    >
      <div className={routine.workspace}>
        <div className={styles.column}>
          <p className={styles.intro}>
            This routine will download the Abstracting/Case Mix DRG Grouper Version Update files, and accompanying
            documentation. These files and software changes are necessary to comply with the government regulations
            and timetables for the MS-DRG Grouper Version updates.
          </p>
          <dl className={styles.info}>
            {(
              [
                ["From Universe", info?.from_universe],
                ["From HCIS Database", info?.from_hcis_database],
                ["Earliest Version", info?.earliest_version],
                ["Latest Version", info?.latest_version],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className={styles.infoRow}>
                <dt className={routine.blueLabel}>{label}</dt>
                <dd className={styles.infoValue}>{value ?? ""}</dd>
              </div>
            ))}
          </dl>
          <div className={`${routine.frame} ${styles.versionFrame}`}>
            <label htmlFor={versionId} className={routine.label}>
              Include Version
            </label>
            <LookupField
              ref={versionRef}
              id={versionId}
              className={styles.versionField}
              value={version}
              maxLength={8}
              lookupLabel="Look up Include Version"
              onLookup={() => setWebOpen(true)}
              onChange={(e) => setVersion(e.target.value)}
            />
          </div>
          <fieldset className={`${styles.steps} scroll-rail`}>
            <legend className={styles.stepsTitle}>Grouper Update</legend>
            {STEPS.map((s) => (
              <label key={s.key} className={styles.step}>
                <input
                  type="checkbox"
                  checked={steps[s.key]}
                  onChange={(e) => setSteps((prev) => ({ ...prev, [s.key]: e.target.checked }))}
                />
                <span>{s.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <WebVersionsModal
        open={webOpen}
        onClose={() => setWebOpen(false)}
        onPick={(mnemonic) => {
          setVersion(mnemonic);
          setWebOpen(false);
        }}
      />
      <ErrorDialog
        open={warning}
        title="Warning"
        icon="warning"
        width={650}
        defaultNo
        onYes={() => void load()}
        onClose={() => setWarning(false)}
        lines={["All steps must be completed in the TEST system first, and then in the LIVE system.", "Proceed?"]}
      />
      <ErrorDialog open={error !== null} onClose={() => setError(null)} lines={error ?? []} />
    </AppScreen>
  );
}
