"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import useSWR, { useSWRConfig } from "swr";
import { Button, ButtonLink } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { Tabs } from "@/components/common/Tabs";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, putFetcher } from "@/lib/fetcher";
import { BillingTab, CorrQueuesTab, GeneralTab } from "./FacilityTabs";
import { MainTab, QueriesTab, StatReportsTab } from "./MainTabs";
import { modeActions, ParamScreen, type ParamMode } from "./ParamScreen";
import type { EditableParameters, ParamTabProps } from "./tabProps";
import { PARAMETERS_DICTIONARY, PARAMETERS_KEY, type AbsParameters, type CodeName } from "./types";
import styles from "./Parameters.module.css";

const TABS = [
  { id: "main", label: "Main" },
  { id: "stat", label: "Stat Reports" },
  { id: "general", label: "General" },
  { id: "billing", label: "Billing" },
  { id: "corr", label: "Corr Queues" },
  { id: "coding", label: "Coding" },
  { id: "queries", label: "Queries" },
];

function editable(data: AbsParameters): EditableParameters {
  return {
    main: data.main,
    age_ranges: data.age_ranges,
    disch_dispositions: data.disch_dispositions,
    queries: data.queries,
    facility_settings: data.facility_settings,
  };
}

type Dialog = { lines: string[]; onYes?: () => void } | null;

/** ABS Parameters: the abstracting system's parameter record, viewed or edited by tab. */
export function AbsParametersScreen({ initialMode = "view", initialTab = "main" }: { initialMode?: ParamMode; initialTab?: string }) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { data, error, isLoading } = useSWR<AbsParameters | undefined>(PARAMETERS_KEY, fetcher);
  const [mode, setMode] = useState<ParamMode>(initialMode);
  const [tab, setTab] = useState(TABS.some((t) => t.id === initialTab) ? initialTab : "main");
  const [draft, setDraft] = useState<EditableParameters | null>(null);
  const [picked, setPicked] = useState<Record<string, Record<string, string>>>({});
  const [facility, setFacility] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [saving, setSaving] = useState(false);

  const editing = mode === "edit";
  const value = draft ?? (data ? editable(data) : null);
  const dirty = draft !== null;
  const names: ParamTabProps["names"] = { ...(data?.names ?? {}) };
  for (const [slug, map] of Object.entries(picked)) names[slug] = { ...names[slug], ...map };

  const leave = (href: string) => {
    if (!dirty) {
      router.push(href);
      return;
    }
    setDialog({ lines: ["Changes will not be saved.", "Exit anyway?"], onYes: () => router.push(href) });
  };

  const cancel = () => {
    if (!editing) {
      router.push("/test");
    } else if (dirty) {
      setDialog({
        lines: ["Changes will not be saved.", "Cancel anyway?"],
        onYes: () => {
          setDraft(null);
          setMode("view");
        },
      });
    } else {
      setMode("view");
    }
  };

  const save = async () => {
    if (!draft) {
      setMode("view");
      return;
    }
    setSaving(true);
    try {
      await putFetcher<AbsParameters>(PARAMETERS_KEY, { arg: { ...draft } });
      await mutate(PARAMETERS_KEY);
      await mutate((key) => typeof key === "string" && key.startsWith(`/api/dictionaries/${PARAMETERS_DICTIONARY}`));
      setDraft(null);
      setMode("view");
    } catch (err) {
      setDialog({ lines: errorLines(err) });
    } finally {
      setSaving(false);
    }
  };

  let body: ReactNode;
  if (error) {
    body = <p className={styles.status}>{errorLines(error)[0]}</p>;
  } else if (isLoading || !data || !value) {
    body = <p className={styles.status}>Loading…</p>;
  } else {
    const tabProps: ParamTabProps = {
      value,
      editing,
      onChange: (patch) => setDraft({ ...value, ...patch }),
      names,
      addNames: (slug: string, rows: CodeName[]) =>
        setPicked((p) => ({ ...p, [slug]: { ...p[slug], ...Object.fromEntries(rows.map((r) => [r.mnemonic, r.name])) } })),
      facilities: data.facilities,
      facility: facility ?? data.facilities[0]?.mnemonic ?? "",
      onFacility: setFacility,
      onError: (lines) => setDialog({ lines }),
    };
    body = (
      <Tabs tabs={TABS} selected={tab} onSelect={setTab} label="ABS Parameters sections">
        <div className={styles.workspace}>
          {tab === "main" ? <MainTab {...tabProps} /> : null}
          {tab === "stat" ? <StatReportsTab {...tabProps} /> : null}
          {tab === "general" ? <GeneralTab {...tabProps} /> : null}
          {tab === "billing" ? <BillingTab {...tabProps} /> : null}
          {tab === "corr" ? <CorrQueuesTab {...tabProps} /> : null}
          {tab === "queries" ? <QueriesTab {...tabProps} /> : null}
        </div>
      </Tabs>
    );
  }

  const historyHref = `/test/abs-parameters/history${editing ? "?mode=edit" : ""}`;
  return (
    <ParamScreen
      name="ABS Parameters"
      lastEditedAt={data?.last_edited_at}
      onClose={() => leave("/test")}
      actions={modeActions(
        mode,
        (m) => {
          if (m === "view" && dirty) cancel();
          else setMode(m);
        },
        { only: editing },
      )}
      footer={{
        start:
          tab === "stat" ? (
            <Button disabled>
              Default Disch
              <br />
              Dispositions
            </Button>
          ) : null,
        center: dirty ? (
          <Button onClick={() => leave(historyHref)}>History</Button>
        ) : (
          <ButtonLink href={historyHref}>History</ButtonLink>
        ),
        end: (
          <>
            <Button onClick={cancel}>Cancel</Button>
            {editing ? (
              <Button onClick={save} disabled={saving}>
                Save
              </Button>
            ) : null}
          </>
        ),
      }}
    >
      {body}
      <ErrorDialog
        open={dialog !== null}
        lines={dialog?.lines ?? []}
        onClose={() => setDialog(null)}
        onYes={
          dialog?.onYes
            ? () => {
                const yes = dialog.onYes;
                setDialog(null);
                yes?.();
              }
            : undefined
        }
      />
    </ParamScreen>
  );
}
