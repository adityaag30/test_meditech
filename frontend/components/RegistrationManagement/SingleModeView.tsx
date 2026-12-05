"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LookupField } from "@/components/common/LookupField";
import { RegistrationAccountLookup } from "./RegistrationAccountLookup";
import { registrationAccountHref } from "./RegistrationScreen";
import styles from "./RegistrationManagement.module.css";

/** Single Mode / View: the Account Identifier prompt; Enter or the arrow opens the Account Lookup. */
export function SingleModeView() {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [lookup, setLookup] = useState<{ search: string } | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className={styles.promptBox}>
      <div className={styles.promptRow}>
        <label htmlFor={inputId} className={styles.promptLabel}>
          Account Identifier
        </label>
        <LookupField
          ref={inputRef}
          id={inputId}
          className={styles.promptField}
          lookupLabel="Look up account"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onLookup={() => setLookup({ search: "" })}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              setLookup({ search: value.trim().toUpperCase() });
            }
          }}
        />
      </div>
      {lookup ? (
        <RegistrationAccountLookup
          initialSearch={lookup.search}
          onClose={() => {
            setLookup(null);
            setValue("");
          }}
          onSelect={(accountNumber) => {
            setLookup(null);
            router.push(registrationAccountHref(accountNumber));
          }}
        />
      ) : null}
    </div>
  );
}
