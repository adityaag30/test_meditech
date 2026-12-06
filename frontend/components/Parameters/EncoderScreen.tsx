"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import useSWR, { useSWRConfig } from "swr";
import { Button, ButtonLink } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { FacilityLookup } from "@/components/common/FacilityLookup";
import { PrintDestinationModal } from "@/components/common/PrintDestinationModal";
import { Tabs } from "@/components/common/Tabs";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, putFetcher } from "@/lib/fetcher";
import { formatDateOnly } from "@/lib/formatDate";
import { DatedGroupers } from "./EncoderPanels";
import { ParamGrid } from "./ParamGrid";
import { modeActions, ParamScreen, type ParamMode } from "./ParamScreen";
import { PARAMETERS_DICTIONARY, PARAMETERS_KEY, type AbsParameters, type CodeName, type EncoderFacility, type FacilityItem } from "./types";
import styles from "./Parameters.module.css";

const TABS = [
  { id: "encoder", label: "Encoder" },
  { id: "patient", label: "Patient Class" },
  { id: "override", label: "ABS Fin. Class Override" },
  { id: "interface", label: "Interface" },
  { id: "batch", label: "Batch Grouper", disabled: true },
];

type Dialog = { lines: string[]; onYes?: () => void } | null;

/** Other Vendor Encoder Parameters: per-facility encoder, patient class grouping and override groupers. */
export function EncoderScreen({ initialMode = "view" }: { initialMode?: ParamMode }) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { data, error } = useSWR<AbsParameters | undefined>(PARAMETERS_KEY, fetcher);
  const [mode, setMode] = useState<ParamMode>(initialMode);
  const [tab, setTab] = useState("encoder");
  const [draft, setDraft] = useState<Record<string, EncoderFacility> | null>(null);
  const [picked, setPicked] = useState<Record<string, Record<string, string>>>({});
  const [facility, setFacility] = useState<string | null>(null);
  const [pcIndex, setPcIndex] = useState(0);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [saving, setSaving] = useState(false);
  const [reportAll, setReportAll] = useState(false);
  const [reportFacilities, setReportFacilities] = useState<FacilityItem[] | null>(null);
  const [reportRow, setReportRow] = useState<number | null>(null);
  const [reportDialog, setReportDialog] = useState<"facility" | "print" | null>(null);

  const editing = mode === "edit";
  const encoder = draft ?? data?.encoder ?? {};
  const fac = facility ?? data?.facilities[0]?.mnemonic ?? "";
  const enc = encoder[fac];
  const names: AbsParameters["names"] = { ...(data?.names ?? {}) };
  for (const [slug, map] of Object.entries(picked)) names[slug] = { ...names[slug], ...map };
  const addNames = (slug: string, rows: CodeName[]) =>
    setPicked((p) => ({ ...p, [slug]: { ...p[slug], ...Object.fromEntries(rows.map((r) => [r.mnemonic, r.name])) } }));
  const setEnc = (patch: Partial<EncoderFacility>) => enc && setDraft({ ...encoder, [fac]: { ...enc, ...patch } });
  const onError = (lines: string[]) => setDialog({ lines });
  const reportList = reportFacilities ?? data?.facilities.slice(0, 1) ?? [];

  const cancel = () => {
    if (mode !== "edit" || !draft) {
      if (mode === "view") router.push("/test");
      else setMode("view");
      return;
    }
    setDialog({
      lines: ["Changes will not be saved.", "Cancel anyway?"],
      onYes: () => {
        setDraft(null);
        setMode("view");
      },
    });
  };

  const save = async () => {
    if (!draft) {
      setMode("view");
      return;
    }
    setSaving(true);
    try {
      await putFetcher<AbsParameters>(PARAMETERS_KEY, { arg: { encoder: draft } });
      await mutate(PARAMETERS_KEY);
      await mutate((key) => typeof key === "string" && key.startsWith(`/api/dictionaries/${PARAMETERS_DICTIONARY}`));
      setDraft(null);
      setMode("view");
    } catch (err) {
      onError(errorLines(err));
    } finally {
      setSaving(false);
    }
  };

  const facilityRows = (data?.facilities ?? []).map((f) => [
    f.name,
    editing && encoder[f.mnemonic] ? (
      <select
        key={f.mnemonic}
        className={styles.cellSelect}
        aria-label={`Interactive Encoder, ${f.name}`}
        value={encoder[f.mnemonic].interactive_encoder}
        onChange={(e) => setDraft({ ...encoder, [f.mnemonic]: { ...encoder[f.mnemonic], interactive_encoder: e.target.value } })}
      >
        <option value="" />
        <option value="3M HDM">3M HDM</option>
      </select>
    ) : (
      (encoder[f.mnemonic]?.interactive_encoder ?? "")
    ),
  ]);
  const facilityIndex = (data?.facilities ?? []).findIndex((f) => f.mnemonic === fac);
  const pcs = enc?.patient_classes ?? [];
  const pc = pcs[pcIndex] ?? null;
  const pcNames = names["patient-class"] ?? {};

  let content = null;
  if (data && mode === "report") {
    content = (
      <>
        <fieldset className={styles.choices}>
          <legend>Include</legend>
          <label>
            <input type="radio" name="include" checked={reportAll} onChange={() => setReportAll(true)} /> All Facilities
          </label>
          <label>
            <input type="radio" name="include" checked={!reportAll} onChange={() => setReportAll(false)} /> Selected Facilities
          </label>
        </fieldset>
        <ParamGrid
          label="Facility"
          columns={[{ label: "Facility" }]}
          rows={reportAll ? [] : reportList.map((f) => [f.name])}
          visibleRows={5}
          width={420}
          selected={reportRow}
          onSelect={setReportRow}
          tools={
            reportAll
              ? {}
              : {
                  onAdd: () => setReportDialog("facility"),
                  onRemove:
                    reportRow !== null
                      ? () => {
                          setReportFacilities(reportList.filter((_, k) => k !== reportRow));
                          setReportRow(null);
                        }
                      : undefined,
                }
          }
        />
      </>
    );
  } else if (data && (tab === "encoder" || tab === "patient" || tab === "override")) {
    const facilityGrid = (
      <ParamGrid
        label="Facility encoders"
        columns={[{ label: "Facility", width: "60%" }, { label: "Interactive Encoder" }]}
        rows={facilityRows}
        visibleRows={tab === "encoder" ? 7 : 3}
        width={1000}
        selected={facilityIndex >= 0 ? facilityIndex : null}
        onSelect={(i) => {
          setFacility(data.facilities[i].mnemonic);
          setPcIndex(0);
        }}
      />
    );
    content = (
      <>
        {facilityGrid}
        {tab === "patient" && enc ? (
          <>
            <div className={styles.nest1}>
              <ParamGrid
                label="Patient Class"
                columns={[{ label: "Patient Class" }]}
                rows={pcs.map((p) => [pcNames[p.patient_class] ?? p.patient_class])}
                visibleRows={3}
                width={620}
                selected={pc ? pcIndex : null}
                onSelect={setPcIndex}
              />
            </div>
            {pc ? (
              <>
                <div className={styles.nest2}>
                  <ParamGrid
                    title="Grouping Types from Patient Class"
                    titleBar
                    columns={[
                      { label: "Grouping Type", width: "26%" },
                      { label: "Grouping Source", width: "26%" },
                      { label: "Effective Date", width: "26%" },
                      { label: "Add to Eff Dates", center: true },
                    ]}
                    rows={pc.grouping_types.map((g) => [
                      g.grouping_type,
                      g.grouping_source,
                      g.effective_date ? formatDateOnly(g.effective_date) : "",
                      <input
                        key="add"
                        type="checkbox"
                        className={styles.check}
                        checked={g.add_to_eff_dates}
                        readOnly
                        aria-label={`Add to Eff Dates, ${g.grouping_type}`}
                      />,
                    ])}
                    visibleRows={1}
                    width={765}
                    selected={0}
                  />
                </div>
                <DatedGroupers
                  key={`${fac}-${pc.patient_class}`}
                  dates={pc.dates}
                  editing={editing}
                  names={names}
                  addNames={addNames}
                  onError={onError}
                  onChange={(dates) => setEnc({ patient_classes: pcs.map((p, k) => (k === pcIndex ? { ...p, dates } : p)) })}
                />
              </>
            ) : null}
          </>
        ) : null}
        {tab === "override" && enc ? (
          <DatedGroupers
            key={`${fac}-override`}
            override
            dates={enc.override_dates}
            editing={editing}
            names={names}
            addNames={addNames}
            onError={onError}
            onChange={(override_dates) => setEnc({ override_dates })}
          />
        ) : null}
      </>
    );
  }

  return (
    <ParamScreen
      name="Other Vendor Encoder Parameters"
      lastEditedAt={data?.last_edited_at}
      actions={modeActions(mode, (m) => (m === "view" && draft ? cancel() : setMode(m)), { report: true, only: editing })}
      footer={{
        center: <ButtonLink href={`/test/abs-parameters/history?from=encoder${editing ? "&mode=edit" : ""}`}>History</ButtonLink>,
        end: (
          <>
            <Button onClick={cancel}>Cancel</Button>
            {editing ? (
              <Button onClick={save} disabled={saving}>
                Save
              </Button>
            ) : null}
            {mode === "report" ? <Button onClick={() => setReportDialog("print")}>OK</Button> : null}
          </>
        ),
      }}
    >
      {error ? <p className={styles.status}>{errorLines(error)[0]}</p> : null}
      {data ? (
        mode === "report" ? (
          <div className={styles.workspace}>
            <div className={styles.column} style={{ "--form-left": "5vw" } as CSSProperties}>
              {content}
            </div>
          </div>
        ) : (
          <Tabs tabs={TABS} selected={tab} onSelect={setTab} label="Other Vendor Encoder Parameters sections">
            <div className={styles.workspace}>
              <div className={styles.column} style={{ "--form-left": "5vw" } as CSSProperties}>
                {content}
              </div>
            </div>
          </Tabs>
        )
      ) : null}
      <FacilityLookup
        hospitalsOnly
        defaultSort="name"
        open={reportDialog === "facility"}
        onClose={() => setReportDialog(null)}
        initialSelected={reportList.map((f) => ({ id: f.mnemonic, mnemonic: f.mnemonic, name: f.name, him_dept: "", acct_prefix: "" }))}
        onConfirm={(rows) => {
          setReportFacilities(rows.map((r) => ({ mnemonic: r.mnemonic, name: r.name })));
          setReportDialog(null);
        }}
      />
      <PrintDestinationModal
        open={reportDialog === "print"}
        onClose={() => setReportDialog(null)}
        onConfirm={() => {
          setReportDialog(null);
          onError(["Report output is unavailable."]);
        }}
      />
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
