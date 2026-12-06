"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import type { ActionItem } from "@/components/ActionPanel";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { EMPTY_ERRORS, ErrorsView, type ErrorsCriteria } from "./ErrorsView";
import { HomeView } from "./HomeView";
import { EMPTY_LOAD_FILE, LoadFileView, REQUIRED_FIELDS, toCreate, type LoadFileForm } from "./LoadFileView";
import { SummaryView } from "./SummaryView";
import { conversionKeys, type ConversionRunDetail, type NextVolume } from "./types";
import { EMPTY_VALIDATION, ValidationView, type ValidationCriteria, type ValidationDate } from "./ValidationView";
import { VolumeLookup } from "./VolumeLookup";
import styles from "./AbsConversion.module.css";

type View = "home" | "summary" | "load-file" | "errors" | "validation";
type LookupTarget = "summary" | "errors" | "validation";

export const INITIALIZE_ROUTE = "/test/abs-conversion-initialize";

function missingLines(fields: string[], form: string): string[] {
  if (!fields.length) return [];
  return [
    fields.length === 1 ? "A field needs to be filled in." : `${fields.length} fields need to be filled in.`,
    ...fields.map((f) => `${f} on ${form}`),
  ];
}

/** ABS Conversion Desktop: conversion volumes (Home), Summary, Load File, Errors and Validation. */
export function ConversionDesktop() {
  const user = useCurrentUser();
  const { mutate } = useSWRConfig();
  const [view, setView] = useState<View>("home");
  const [pendingView, setPendingView] = useState<View | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [loadForm, setLoadForm] = useState<LoadFileForm>(EMPTY_LOAD_FILE);
  const [errorsCriteria, setErrorsCriteria] = useState<ErrorsCriteria>(EMPTY_ERRORS);
  const [validation, setValidation] = useState<ValidationCriteria>(EMPTY_VALIDATION);
  const [compiled, setCompiled] = useState<{ view: "errors" | "validation"; volume: number } | null>(null);
  const [lookup, setLookup] = useState<LookupTarget | null>(null);
  const [datePick, setDatePick] = useState<ValidationDate | null>(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: next } = useSWR<NextVolume | undefined>(
    view === "load-file" ? conversionKeys.nextVolume() : null,
    fetcher<NextVolume>,
  );
  const { data: compiledRun, error: compiledError } = useSWR<ConversionRunDetail | undefined>(
    compiled ? conversionKeys.run(compiled.volume) : null,
    fetcher<ConversionRunDetail>,
  );
  const dirty = JSON.stringify(loadForm) !== JSON.stringify(EMPTY_LOAD_FILE);

  const go = (target: View) => {
    if (view === "load-file" && dirty && target !== "load-file") {
      setPendingView(target);
      return;
    }
    setView(target);
  };

  const saveLoadFile = async (): Promise<boolean> => {
    const missing = REQUIRED_FIELDS.filter((f) => !loadForm[f.key].trim()).map((f) => f.label);
    if (missing.length) {
      setErrors(missingLines(missing, "Load File"));
      return false;
    }
    setSaving(true);
    try {
      await mutationFetcher<ConversionRunDetail>(conversionKeys.createRun(), {
        arg: { ...toCreate(loadForm, next?.volume ?? null) },
      });
      setLoadForm(EMPTY_LOAD_FILE);
      // `includes`, not `startsWith`: the Home grid's useSWRInfinite keys carry a prefix.
      await mutate((key) => typeof key === "string" && key.includes("/api/abs-conversion/"));
      return true;
    } catch (err) {
      setErrors(errorLines(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const compile = (which: "errors" | "validation") => {
    const volume = which === "errors" ? errorsCriteria.volume : validation.volume;
    const missing = [!volume && "Restrict To Volume", which === "errors" && !errorsCriteria.record && "Record"].filter(
      (f): f is string => Boolean(f),
    );
    if (missing.length) {
      setErrors(missingLines(missing, which === "errors" ? "WorklistSearchErrors" : "WorklistSearchAccounts"));
      return;
    }
    if (volume) setCompiled({ view: which, volume });
  };

  const actions: ActionItem[] = [
    { id: "home", label: "Home", onSelect: () => go("home"), selected: view === "home" },
    { id: "summary", label: "Summary", onSelect: () => go("summary"), selected: view === "summary", groupStart: true },
    { id: "load-file", label: "Load File", onSelect: () => go("load-file"), selected: view === "load-file" },
    { id: "errors", label: "Errors", onSelect: () => go("errors"), selected: view === "errors", groupStart: true },
    { id: "validation", label: "Validation", onSelect: () => go("validation"), selected: view === "validation" },
    { id: "view-abstract", label: "View Abstract", disabled: true },
    { id: "initialize", label: "Initialize", href: INITIALIZE_ROUTE, groupStart: true },
    // Readable (but without a recorded action) on Home; greyed in the other views.
    { id: "parameters", label: "Parameters", inactive: view === "home", disabled: view !== "home", groupStart: true },
    { id: "specification", label: "Specification", inactive: view === "home", disabled: view !== "home" },
    { id: "single-mode", label: "Single Mode", inactive: view === "home", disabled: view !== "home", groupStart: true },
  ];

  const footer =
    view === "home"
      ? { start: <Button onClick={() => void mutate((k) => typeof k === "string" && k.includes("/api/abs-conversion/runs"))}>Refresh</Button> }
      : view === "summary"
        ? { center: <Button disabled>Edit</Button> }
        : view === "load-file"
          ? { end: <Button onClick={() => void saveLoadFile()} disabled={saving}>Save</Button> }
          : {
              center: (
                <>
                  {view === "errors" ? (
                    <Button disabled>List</Button>
                  ) : null}
                  <Button onClick={() => setCompiled(null)}>Criteria</Button>
                  <Button onClick={() => compile(view === "errors" ? "errors" : "validation")}>Compile</Button>
                  {view === "errors" ? <Button disabled>Print List</Button> : null}
                </>
              ),
            };

  return (
    <AppScreen
      title={
        <>
          <b>ABS Conversion Desktop</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ closeHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{}}
      actions={actions}
      actionsLabel="ABS Conversion Desktop views"
      panelWidth={137}
      footer={footer}
    >
      <h2 className={styles.srOnly}>{actions.find((a) => a.id === view)?.label}</h2>
      {view === "home" ? <HomeView selected={selected} onSelect={setSelected} /> : null}
      {view === "summary" ? <SummaryView volume={selected} onPickVolume={() => setLookup("summary")} /> : null}
      {view === "load-file" ? <LoadFileView volume={next?.volume ?? null} form={loadForm} onChange={setLoadForm} /> : null}
      {view === "errors" ? (
        <ErrorsView
          criteria={errorsCriteria}
          onChange={setErrorsCriteria}
          onPickVolume={() => setLookup("errors")}
          compiled={compiled?.view === "errors" ? (compiledRun ?? null) : null}
        />
      ) : null}
      {view === "validation" ? (
        <ValidationView
          criteria={validation}
          onChange={setValidation}
          onPickVolume={() => setLookup("validation")}
          onPickDate={setDatePick}
          activeDate={datePick}
          compiled={compiled?.view === "validation" ? (compiledRun ?? null) : null}
        />
      ) : null}

      <VolumeLookup
        open={lookup !== null}
        onClose={() => setLookup(null)}
        onConfirm={(volume) => {
          if (lookup === "summary") setSelected(volume);
          if (lookup === "errors") setErrorsCriteria({ ...errorsCriteria, volume });
          if (lookup === "validation") setValidation({ ...validation, volume });
          setLookup(null);
        }}
      />
      <DateModal
        open={datePick !== null}
        value={datePick ? validation.dates[datePick] : null}
        onClose={() => setDatePick(null)}
        onConfirm={(iso) => {
          if (datePick) setValidation({ ...validation, dates: { ...validation.dates, [datePick]: iso } });
          setDatePick(null);
        }}
      />
      <ErrorDialog
        open={pendingView !== null}
        title="Choice"
        lines={["Save changes?"]}
        onClose={() => {
          setLoadForm(EMPTY_LOAD_FILE);
          if (pendingView) setView(pendingView);
          setPendingView(null);
        }}
        onYes={async () => {
          const target = pendingView;
          setPendingView(null);
          if ((await saveLoadFile()) && target) setView(target);
        }}
      />
      <ErrorDialog
        open={errors !== null || Boolean(compiledError)}
        onClose={() => {
          setErrors(null);
          if (compiledError) setCompiled(null);
        }}
        lines={errors ?? errorLines(compiledError)}
        width={395}
      />
    </AppScreen>
  );
}
