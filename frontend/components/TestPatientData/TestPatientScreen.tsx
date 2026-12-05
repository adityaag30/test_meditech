"use client";

import { useState } from "react";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { Tabs } from "@/components/common/Tabs";
import routine from "@/components/GrouperRoutines/Routine.module.css";
import { errorText, grouperKeys, type CalculateIn, type TestPatient } from "@/components/GrouperRoutines/api";
import { fetcher, mutationFetcher, putFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { BLANK_FORM, formFrom, toBody, type PatientForm } from "./form";
import { PatientTab } from "./PatientTab";
import { TestCaseTab, type DiagnosisDraft, type ProcedureDraft } from "./TestCaseTab";
import styles from "./TestPatient.module.css";

const MAIN_MENU = "/test";
type TabId = "patient" | "case";

function codesOf(p: TestPatient | null) {
  return {
    diagnoses: (p?.diagnoses ?? []).map(({ code, name, complic_comorb, hac, poa }) => ({ code, name, complic_comorb, hac, poa })),
    procedures: (p?.procedures ?? []).map(({ code, name }) => ({ code, name })),
  };
}

/** Enter/Edit Test Patient Data: a test patient and its codes, grouped to a DRG by each grouper. */
export function TestPatientScreen() {
  const { data, isLoading, mutate } = useSWR<TestPatient | null | undefined>(
    grouperKeys.currentTestPatient(),
    fetcher<TestPatient | null>,
  );
  if (isLoading) return <TestPatientEditor key="loading" patient={null} onSaved={() => undefined} />;
  return (
    <TestPatientEditor
      key={data?.id ?? "new"}
      patient={data ?? null}
      onSaved={(p) => void mutate(p, { revalidate: false })}
    />
  );
}

interface EditorProps {
  patient: TestPatient | null;
  onSaved: (patient: TestPatient) => void;
}

function TestPatientEditor({ patient: initial, onSaved }: EditorProps) {
  const user = useCurrentUser();
  const [patient, setPatient] = useState<TestPatient | null>(initial);
  const [form, setForm] = useState<PatientForm>(initial ? formFrom(initial) : BLANK_FORM);
  const [tab, setTab] = useState<TabId>("patient");
  const [diagnoses, setDiagnoses] = useState<DiagnosisDraft[]>(codesOf(initial).diagnoses);
  const [procedures, setProcedures] = useState<ProcedureDraft[]>(codesOf(initial).procedures);
  const [errors, setErrors] = useState<string[] | null>(null);
  const create = useSWRMutation(grouperKeys.testPatients(), mutationFetcher<TestPatient>);
  const update = useSWRMutation(patient ? grouperKeys.testPatient(patient.id) : null, putFetcher<TestPatient>);
  const calc = useSWRMutation(patient ? grouperKeys.calculate(patient.id) : null, mutationFetcher<TestPatient>);
  const busy = create.isMutating || update.isMutating || calc.isMutating;

  const accept = (saved: TestPatient | undefined) => {
    if (!saved) return;
    setPatient(saved);
    const codes = codesOf(saved);
    setDiagnoses(codes.diagnoses);
    setProcedures(codes.procedures);
    onSaved(saved);
  };

  const save = async () => {
    const result = toBody(form);
    if ("errors" in result) {
      setErrors(result.errors);
      return;
    }
    try {
      const saved = patient
        ? await update.trigger({ ...result.body })
        : await create.trigger({ ...result.body });
      accept(saved);
      setTab("case");
    } catch (err) {
      setErrors([errorText(err)]);
    }
  };

  const calculate = async () => {
    const body: CalculateIn = {
      diagnoses: diagnoses.filter((d) => d.code.trim()).map((d) => ({ code: d.code.trim(), poa: d.poa })),
      procedures: procedures.map((p) => p.code.trim()).filter(Boolean),
    };
    if (!body.diagnoses.length) {
      setErrors(["Enter the principal diagnosis"]);
      return;
    }
    try {
      accept(await calc.trigger({ ...body }));
    } catch (err) {
      setErrors([errorText(err)]);
    }
  };

  const newTest = () => {
    setPatient(null);
    setForm(BLANK_FORM);
    setDiagnoses([]);
    setProcedures([]);
    setTab("patient");
  };

  const facility = patient?.facility.mnemonic ?? form.facility?.mnemonic ?? "";
  const footer =
    tab === "patient"
      ? {
          end: (
            <Button disabled={busy} onClick={() => void save()}>
              OK
            </Button>
          ),
        }
      : {
          center: (
            <>
              <Button disabled={busy} onClick={() => void calculate()}>
                Calculate DRG
              </Button>
              <Button disabled>Print</Button>
              <Button disabled={busy} onClick={newTest}>
                New Test
              </Button>
            </>
          ),
          end: <Button onClick={() => setTab("patient")}>Back</Button>,
        };

  return (
    <AppScreen
      title={
        <>
          <b>Enter/Edit Test Patient Data</b> (EF2 TEST - TEST)&nbsp;&nbsp; Facility: <b>{facility}</b>
        </>
      }
      titleBar={{ closeHref: MAIN_MENU, userInitials: user?.initials }}
      hideContext
      footer={footer}
    >
      <div className={`${routine.workspace} ${styles.workspace}`}>
        <Tabs
          label="Test patient views"
          tabs={[
            { id: "patient", label: "Patient" },
            { id: "case", label: "Test Case", disabled: !patient },
          ]}
          selected={tab}
          onSelect={(id) => setTab(id as TabId)}
        >
          {tab === "patient" ? (
            <PatientTab
              form={form}
              onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
              calculatedVersion={patient?.calculated_version ?? null}
            />
          ) : patient ? (
            <TestCaseTab
              patient={patient}
              diagnoses={diagnoses}
              procedures={procedures}
              onDiagnoses={setDiagnoses}
              onProcedures={setProcedures}
            />
          ) : null}
        </Tabs>
      </div>
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
    </AppScreen>
  );
}
