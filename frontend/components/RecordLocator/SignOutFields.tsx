"use client";

import { useId, useState, type ReactNode } from "react";
import { DateModal } from "@/components/common/DateModal";
import { LookupField } from "@/components/common/LookupField";
import { PersonLookup, type PersonRow } from "@/components/common/PersonLookup";
import { parseShortDate } from "@/lib/formatDate";
import { shortDate } from "@/lib/recordLocator";
import { LocationLookup, type PickedEntry } from "./lookups";
import styles from "./RecordLocator.module.css";

export interface SignOutTarget {
  location: PickedEntry | null;
  user: PersonRow | null;
  dateOut: string;
  comment: string;
}

export const EMPTY_TARGET: SignOutTarget = { location: null, user: null, dateOut: "", comment: "" };

/** Validation lines of the sign-out target ("Location on SignOutBatch", …). */
export function targetErrors(t: SignOutTarget, form: string): string[] {
  const missing: string[] = [];
  if (!t.location && !t.user) missing.push(`Location on ${form}`);
  if (!parseShortDate(t.dateOut)) missing.push(`Date Out on ${form}`);
  return missing;
}

/** Location / or User, Date Out and Comment of a sign-out (batch box or single "Sign Out Record To" panel). */
export function SignOutFields({
  value,
  onChange,
  variant,
}: {
  value: SignOutTarget;
  onChange: (next: SignOutTarget) => void;
  variant: "batch" | "single";
}) {
  const id = useId();
  const [lookup, setLookup] = useState<"location" | "user" | "date" | null>(null);
  const [locText, setLocText] = useState<string | null>(null);
  const [userText, setUserText] = useState<string | null>(null);
  const set = (patch: Partial<SignOutTarget>) => onChange({ ...value, ...patch });

  const row = (label: string, control: ReactNode, required = false, htmlFor?: string) => (
    <div className={styles.formRow}>
      <label className={styles.formLabel} htmlFor={htmlFor}>
        {required ? <span aria-hidden="true">* </span> : null}
        {label}
      </label>
      {control}
    </div>
  );

  return (
    <div className={variant === "batch" ? styles.signOutBox : styles.signOutPanel}>
      <h3 className={variant === "batch" ? styles.boxCaption : styles.panelCaption}>
        {variant === "batch" ? "Sign Out Record Portions To" : "Sign Out Record To"}
      </h3>
      <div className={styles.formRows}>
        {row(
          "Location",
          <LookupField
            id={`${id}-loc`}
            className={styles.wideField}
            lookupLabel="Look up Location"
            value={locText ?? value.location?.name ?? ""}
            onChange={(e) => setLocText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setLookup("location");
            }}
            onLookup={() => setLookup("location")}
          />,
          false,
          `${id}-loc`,
        )}
        {row(
          "or User",
          <LookupField
            id={`${id}-user`}
            className={styles.wideField}
            lookupLabel="Look up User"
            value={userText ?? value.user?.name ?? ""}
            onChange={(e) => setUserText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setLookup("user");
            }}
            onLookup={() => setLookup("user")}
          />,
          false,
          `${id}-user`,
        )}
        <span className={styles.formGap} aria-hidden="true" />
        {row(
          "Date Out",
          <LookupField
            id={`${id}-date`}
            className={styles.dateField}
            lookupLabel="Pick Date Out"
            value={value.dateOut}
            aria-required="true"
            onChange={(e) => set({ dateOut: e.target.value })}
            onLookup={() => setLookup("date")}
          />,
          variant === "batch",
          `${id}-date`,
        )}
        {row(
          "Comment",
          <input
            id={`${id}-comment`}
            className={`${styles.textInput} ${styles.dateField}`}
            value={value.comment}
            maxLength={80}
            autoComplete="off"
            onChange={(e) => set({ comment: e.target.value })}
          />,
          false,
          `${id}-comment`,
        )}
        {variant === "batch"
          ? row(
              "Action for Portions Currently Signed Out",
              <input id={`${id}-action`} className={`${styles.textInput} ${styles.actionField}`} value="" disabled readOnly />,
              false,
              `${id}-action`,
            )
          : null}
      </div>

      <LocationLookup
        open={lookup === "location"}
        initialSearch={locText ?? ""}
        onClose={() => setLookup(null)}
        onConfirm={(rows) => {
          setLocText(null);
          setUserText(null);
          if (rows[0]) set({ location: rows[0], user: null });
        }}
      />
      {lookup === "user" ? (
        <PersonLookup
          open
          detailed
          initialSearch={userText ?? ""}
          onClose={() => setLookup(null)}
          onConfirm={(person) => {
            setLookup(null);
            setUserText(null);
            setLocText(null);
            set({ user: person, location: null });
          }}
        />
      ) : null}
      <DateModal
        open={lookup === "date"}
        value={parseShortDate(value.dateOut)}
        onClose={() => setLookup(null)}
        onConfirm={(iso) => {
          setLookup(null);
          set({ dateOut: shortDate(iso) });
        }}
      />
    </div>
  );
}
