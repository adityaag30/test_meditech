"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import useSWR from "swr";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { CapacityOverride } from "@/components/Dictionary/CapacityOverride";
import { errorLines } from "@/components/Dictionary/errors";
import { dictionaryKeys, type EntryDetail } from "@/lib/dictionaries/api";
import { fetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { STATISTICAL_DESKTOP, StatisticsBanner, statisticsActions, type StatisticsView } from "./statistics";
import styles from "./CoderCapacityRoutines.module.css";

export interface CoderCapacityScreenProps {
  /** Statistics view the routine was opened from (Turnaround or Other Productivity Statistics). */
  view: StatisticsView;
}

/**
 * ABS Coder Capacity routine: the signed-on coder's From / Thru Date range with each day's current
 * and override capacity. Reads and saves through the coder's ABS Coder Capacity record.
 */
export function CoderCapacityScreen({ view }: CoderCapacityScreenProps) {
  const router = useRouter();
  const user = useCurrentUser();
  const { data: entry, error: entryError } = useSWR<EntryDetail | undefined>(
    user ? dictionaryKeys.entry("coder-capacity", user.mnemonic, null) : null,
    fetcher<EntryDetail>,
  );
  const [save, setSave] = useState<(() => Promise<void>) | null>(null);
  const registerSave = useCallback((fn: (() => Promise<void>) | null) => setSave(() => fn), []);
  const [confirmExit, setConfirmExit] = useState(false);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);

  const leave = () => router.push(STATISTICAL_DESKTOP);
  const onSave = async () => {
    if (!save) return;
    setSaving(true);
    try {
      await save();
    } catch (err) {
      setErrors(errorLines(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppScreen
      title={
        <>
          <b>ABS Coder Capacity</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ onClose: () => (save ? setConfirmExit(true) : leave()), userInitials: user?.initials }}
      showClock={false}
      context={{ children: <StatisticsBanner view={view} /> }}
      actions={statisticsActions("coder-capacity", view)}
      actionsLabel="Statistical Desktop views"
      footer={{
        end: (
          <>
            <Button onClick={() => (save ? setConfirmExit(true) : leave())}>Cancel</Button>
            <Button onClick={onSave} disabled={saving}>
              Save
            </Button>
          </>
        ),
      }}
    >
      <h2 className={styles.srOnly}>Override capacity</h2>
      {entryError ? (
        <p className={styles.notice} role="status">
          No capacity record exists for {user?.name ?? "this coder"}.
        </p>
      ) : null}
      <CapacityOverride entry={entry} editing registerSave={registerSave} />
      <ErrorDialog
        open={confirmExit}
        onClose={() => setConfirmExit(false)}
        lines={["Changes will not be saved.", "Exit anyway?"]}
        onYes={leave}
      />
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
    </AppScreen>
  );
}
