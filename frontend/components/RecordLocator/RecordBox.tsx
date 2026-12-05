"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { LookupField } from "@/components/common/LookupField";
import { recordLocatorRoutes, type RecordStatus } from "@/lib/recordLocator";
import { PortionLookup } from "./lookups";
import { PatientLookup } from "./PatientLookup";
import styles from "./RecordLocator.module.css";

export type Portion = { id: number; label: string } | null;

/** Record / Portion box at the top of every single-mode function. */
export function RecordBox({
  status,
  portion,
  onPortion,
  showPortion = true,
}: {
  status?: RecordStatus;
  portion?: Portion;
  onPortion?: (p: Portion) => void;
  showPortion?: boolean;
}) {
  const id = useId();
  const router = useRouter();
  const [lookup, setLookup] = useState<"patient" | "portion" | null>(null);
  return (
    <div className={styles.recordBox}>
      <div className={styles.formRow}>
        <span className={styles.formLabel} id={`${id}-record`}>
          Record
        </span>
        <button
          type="button"
          className={`${styles.recordValue} ${status ? styles.recordChosen : ""}`}
          aria-labelledby={`${id}-record`}
          aria-describedby={`${id}-record-value`}
          onClick={() => setLookup("patient")}
        >
          <span id={`${id}-record-value`}>{status ? `${status.mrn}  ${status.name}` : ""}</span>
        </button>
      </div>
      {showPortion ? (
        <div className={styles.formRow}>
          <label className={styles.formLabel} htmlFor={`${id}-portion`}>
            <span aria-hidden="true">* </span>Portion
          </label>
          <LookupField
            id={`${id}-portion`}
            className={styles.wideField}
            lookupLabel="Look up Portion"
            value={portion?.label ?? ""}
            readOnly={!status}
            onChange={() => undefined}
            onKeyDown={(e) => {
              if (e.key === "Enter" && status) setLookup("portion");
            }}
            onLookup={() => setLookup("portion")}
          />
        </div>
      ) : null}
      <PatientLookup
        open={lookup === "patient"}
        onClose={() => setLookup(null)}
        onSelect={(p) => {
          setLookup(null);
          router.push(recordLocatorRoutes.desktop("single", { mrn: p.mrn, action: "sign-out" }));
        }}
      />
      {status ? (
        <PortionLookup
          open={lookup === "portion"}
          mrn={status.mrn}
          name={status.name}
          onClose={() => setLookup(null)}
          onConfirm={(p) => {
            setLookup(null);
            onPortion?.(p);
          }}
        />
      ) : null}
    </div>
  );
}
