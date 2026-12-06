"use client";

import { useEffect, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { useToast } from "@/components/common/Toast";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { parseShortDate } from "@/lib/formatDate";
import {
  isRecordLocatorReadKey,
  longDate,
  recordLocatorKeys,
  shortDate,
  type PatientMatch,
  type RecordLocatorContext,
  type RecordStatus,
  type SignOutResult,
} from "@/lib/recordLocator";
import { apiErrorLines, portionCount, requiredLines } from "./errors";
import { PortionLookup } from "./lookups";
import { PatientLookup } from "./PatientLookup";
import { RecordLocatorScreen } from "./RecordLocatorScreen";
import { EMPTY_TARGET, SignOutFields, targetErrors, type SignOutTarget } from "./SignOutFields";
import styles from "./RecordLocator.module.css";

interface BatchRow {
  mrn: string;
  name: string;
  birthdate: string;
  sex: string;
  portion: { id: number; label: string } | null;
}

const VISIBLE_ROWS = 13;
const FORM = "SignOutBatch";

/** Batch mode: sign out portions of several patients to one location or user. */
export function BatchView() {
  const toast = useToast();
  const { mutate } = useSWRConfig();
  const { data: ctx } = useSWR<RecordLocatorContext | undefined>(recordLocatorKeys.context, fetcher<RecordLocatorContext>);
  const [target, setTarget] = useState<SignOutTarget>(EMPTY_TARGET);
  const [rows, setRows] = useState<BatchRow[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [patientOpen, setPatientOpen] = useState(false);
  const [portionRow, setPortionRow] = useState<number | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.signouts, mutationFetcher<SignOutResult>);

  const today = ctx ? shortDate(ctx.today) : "";
  useEffect(() => {
    if (today) setTarget((t) => (t.dateOut ? t : { ...t, dateOut: today }));
  }, [today]);

  const bannerMrn = rows.length ? rows[rows.length - 1].mrn : null;
  const { data: banner } = useSWR<RecordStatus | undefined>(bannerMrn ? recordLocatorKeys.status(bannerMrn) : null, fetcher<RecordStatus>);
  const dirty = rows.length > 0 || Boolean(target.location || target.user || target.comment) || target.dateOut !== today;

  const reset = () => {
    setRows([]);
    setSelected(null);
    setTarget({ ...EMPTY_TARGET, dateOut: today });
  };

  const addPatient = (p: PatientMatch) => {
    setPatientOpen(false);
    setRows((r) => [...r, { mrn: p.mrn, name: p.name.toUpperCase(), birthdate: p.birthdate, sex: p.birth_sex.slice(0, 1), portion: null }]);
    setPortionRow(rows.length);
  };

  const save = async () => {
    const missing = [...targetErrors(target, FORM), ...rows.filter((r) => !r.portion).map(() => `Portion on ${FORM}`)];
    if (!rows.length) missing.push(`Record on ${FORM}`);
    if (missing.length) {
      setErrors(requiredLines(missing));
      return;
    }
    try {
      const result = await trigger({
        location_id: target.location?.id ?? null,
        user_id: target.user ? Number(target.user.id) : null,
        date_out: parseShortDate(target.dateOut),
        comment: target.comment,
        form: FORM,
        items: rows.map((r) => ({ mrn: r.mrn, portion_id: r.portion?.id ?? null })),
      });
      await mutate(isRecordLocatorReadKey);
      reset();
      toast.show(portionCount(result?.signed_out ?? rows.length, "signed out"));
    } catch (err) {
      setErrors(apiErrorLines(err));
    }
  };

  const portionPatient = portionRow !== null ? rows[portionRow] : undefined;

  return (
    <RecordLocatorScreen
      mode="batch"
      banner={banner}
      lockModes={rows.length > 0}
      footer={{
        end: (
          <>
            <Button onClick={() => (dirty ? setConfirmCancel(true) : reset())}>Cancel</Button>
            <Button onClick={save} disabled={isMutating}>
              Save
            </Button>
          </>
        ),
      }}
    >
      <div className={styles.batch}>
        <SignOutFields value={target} onChange={setTarget} variant="batch" />
        <div className={styles.batchGrid}>
          <div className={styles.batchTable} role="table" aria-label="Records to sign out">
            <div className={styles.batchHead} role="row">
              <span role="columnheader">
                <span aria-hidden="true">* </span>Record
              </span>
              <span role="columnheader">Birthdate</span>
              <span role="columnheader">Birth Sex</span>
              <span role="columnheader">
                <span aria-hidden="true">* </span>Portion
              </span>
              <span role="columnheader">Request</span>
            </div>
            {Array.from({ length: Math.max(VISIBLE_ROWS, rows.length + 1) }, (_, i) => {
              const r = rows[i];
              return (
                <div key={i} role="row" className={`${styles.batchRow} ${selected === i ? styles.batchSelected : ""}`}>
                  <span role="cell">
                    <button
                      type="button"
                      className={styles.cellButton}
                      aria-label={r ? `Record ${r.mrn} ${r.name}` : "Add a record"}
                      onClick={() => (r ? setSelected(i) : setPatientOpen(true))}
                    >
                      {r ? `${r.mrn}  ${r.name}` : ""}
                    </button>
                  </span>
                  <span role="cell">{r ? longDate(r.birthdate) : ""}</span>
                  <span role="cell">{r?.sex ?? ""}</span>
                  <span role="cell">
                    {r ? (
                      <button
                        type="button"
                        className={`${styles.cellButton} ${portionRow === i ? styles.cellActive : ""}`}
                        aria-label={`Portion for ${r.mrn}${r.portion ? ` ${r.portion.label}` : ""}`}
                        onClick={() => setPortionRow(i)}
                      >
                        {r.portion?.label ?? ""}
                        {portionRow === i ? <span className={styles.cellArrow} aria-hidden="true" /> : null}
                      </button>
                    ) : null}
                  </span>
                  <span role="cell" className={styles.batchMuted} />
                </div>
              );
            })}
          </div>
          <div className={styles.rowTools}>
            <button type="button" className={styles.tool} aria-label="Add a record row" onClick={() => setPatientOpen(true)}>
              +
            </button>
            <button
              type="button"
              className={styles.tool}
              aria-label="Remove the selected record row"
              disabled={selected === null}
              onClick={() => {
                setRows((list) => list.filter((_, i) => i !== selected));
                setSelected(null);
              }}
            >
              ×
            </button>
          </div>
        </div>
      </div>

      <PatientLookup open={patientOpen} onClose={() => setPatientOpen(false)} onSelect={addPatient} />
      <PortionLookup
        open={Boolean(portionPatient) && portionRow !== null && !patientOpen}
        mrn={portionPatient?.mrn ?? ""}
        name={portionPatient?.name ?? ""}
        onClose={() => setPortionRow(null)}
        onConfirm={(portion) => {
          setRows((list) => list.map((r, i) => (i === portionRow ? { ...r, portion } : r)));
          setPortionRow(null);
        }}
      />
      <ErrorDialog open={errors.length > 0} lines={errors} onClose={() => setErrors([])} />
      <ErrorDialog
        open={confirmCancel}
        lines={["Changes will not be saved."]}
        onClose={() => setConfirmCancel(false)}
        onYes={() => {
          setConfirmCancel(false);
          reset();
        }}
      />
    </RecordLocatorScreen>
  );
}
