"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { LookupField } from "@/components/common/LookupField";
import { LookupModal } from "@/components/common/LookupModal";
import { dictionaryKeys, type Facility } from "@/lib/dictionaries/api";
import { fetcher, putFetcher } from "@/lib/fetcher";
import {
  TIME_ZONES,
  mainMenuKeys,
  type HimDepartment,
  type SessionContext,
  type TimeZone,
} from "@/lib/mainMenu";
import styles from "./MainMenu.module.css";

interface HimRow {
  id: string;
  identifier: string;
  mnemonic: string;
  name: string;
  dept: HimDepartment;
}

interface HimDepartmentPage {
  items: HimDepartment[];
  next_cursor: string | null;
}

export interface SessionPromptProps {
  /** Id of the <form>, so the bottom bar's Restore Defaults / OK buttons can target it. */
  formId: string;
  context: SessionContext;
  onSaved: (context: SessionContext) => void;
}

const DEFAULT_TIME_ZONE: TimeZone = "Eastern - US & Canada";

/**
 * Session prompt over the empty menu canvas: Facility (MIS Facility Lookup), HIM Department
 * (HIM Department Lookup) and Time Zone. The facility lookup opens by itself when the prompt
 * appears with no facility chosen yet.
 */
export function SessionPrompt({ formId, context, onSaved }: SessionPromptProps) {
  const ids = { facility: useId(), him: useId(), tz: useId(), error: useId() };
  const facilityRef = useRef<HTMLInputElement>(null);
  const { mutate } = useSWRConfig();
  const { data: depts } = useSWR<HimDepartmentPage | undefined>(
    mainMenuKeys.himDepartments("", "identifier"),
    fetcher<HimDepartmentPage>,
  );
  const { trigger, isMutating } = useSWRMutation(mainMenuKeys.sessionContext(), putFetcher<SessionContext>);

  const [facility, setFacility] = useState<Facility | null>(context.facility);
  const [facilityText, setFacilityText] = useState(context.facility?.name ?? "");
  const [him, setHim] = useState<HimDepartment | null>(context.him_department);
  const [timeZone, setTimeZone] = useState<TimeZone>(context.time_zone);
  const [lookup, setLookup] = useState<"facility" | "him" | null>(context.facility ? null : "facility");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    facilityRef.current?.focus();
  }, []);

  const chooseFacility = (f: Facility) => {
    setFacility(f);
    setFacilityText(f.name);
    setError(null);
    // The facility's own HIM department becomes the default department.
    const own = depts?.items.find((d) => d.mnemonic === f.him_dept);
    if (own) setHim(own);
  };

  const restoreDefaults = () => {
    setFacility(context.facility);
    setFacilityText(context.facility?.name ?? "");
    setHim(context.him_department);
    setTimeZone(DEFAULT_TIME_ZONE);
    setError(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!facility || facilityText !== facility.name) {
      setError("Facility is required.");
      facilityRef.current?.focus();
      setLookup("facility");
      return;
    }
    if (!him) {
      setError("HIM Department is required.");
      setLookup("him");
      return;
    }
    try {
      const saved = await trigger({
        facility_mnemonic: facility.mnemonic,
        him_department_mnemonic: him.mnemonic,
        time_zone: timeZone,
      });
      if (saved) {
        await mutate(mainMenuKeys.sessionContext(), saved, { revalidate: false });
        onSaved(saved);
      }
    } catch {
      setError("The session could not be saved. Try again.");
    }
  };

  return (
    <div className={styles.promptCanvas}>
      <form
        id={formId}
        className={styles.prompt}
        onSubmit={submit}
        onReset={(e) => {
          e.preventDefault();
          restoreDefaults();
        }}
        aria-label="Session"
        aria-busy={isMutating}
      >
        <label htmlFor={ids.facility} className={styles.promptLabel}>
          <span className={styles.required} aria-hidden="true">
            *
          </span>
          Facility
        </label>
        <LookupField
          ref={facilityRef}
          id={ids.facility}
          className={styles.promptField}
          lookupLabel="Look up Facility"
          value={facilityText}
          required
          aria-invalid={error && !facility ? true : undefined}
          aria-describedby={error ? ids.error : undefined}
          onChange={(e) => setFacilityText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (!facility || facilityText !== facility.name)) {
              e.preventDefault();
              setLookup("facility");
            }
          }}
          onLookup={() => setLookup("facility")}
        />
        <label htmlFor={ids.him} className={styles.promptLabel}>
          HIM Department
        </label>
        <LookupField
          id={ids.him}
          className={styles.promptField}
          lookupLabel="Look up HIM Department"
          value={him?.name ?? ""}
          readOnly={false}
          onChange={() => setLookup("him")}
          onLookup={() => setLookup("him")}
        />
        <label htmlFor={ids.tz} className={styles.promptLabel}>
          Time Zone
        </label>
        <select
          id={ids.tz}
          className={styles.promptSelect}
          value={timeZone}
          onChange={(e) => setTimeZone(e.target.value as TimeZone)}
        >
          {TIME_ZONES.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
        <p id={ids.error} className={styles.promptError} role="alert">
          {error}
        </p>
      </form>

      {lookup === "facility" ? (
        <LookupModal<Facility>
          open
          title="MIS Facility Lookup"
          onClose={() => {
            setLookup(null);
            facilityRef.current?.focus();
          }}
          defaultSort="name"
          initialSearch={facility && facilityText === facility.name ? "" : facilityText}
          buildKey={({ search, sort }) =>
            dictionaryKeys.facilities({ search, sort: sort === "mnemonic" || sort === "identifier" ? sort : "name" })
          }
          columns={[
            { key: "name", label: "Name", width: "minmax(0, 320px)" },
            { key: "mnemonic", label: "Mnemonic", width: "112px" },
            { key: "him_dept", label: "HIM Dept", width: "84px" },
            { key: "acct_prefix", label: "Acct # Prefix", width: "104px" },
          ]}
          getId={(f) => String(f.id)}
          onConfirm={(rows) => {
            if (rows[0]) chooseFacility(rows[0]);
            setLookup(null);
            facilityRef.current?.focus();
          }}
        />
      ) : null}
      {lookup === "him" ? (
        <LookupModal<HimRow, HimDepartment>
          open
          title="HIM Department Lookup"
          onClose={() => setLookup(null)}
          defaultSort="identifier"
          initialSearch={him?.name ?? ""}
          buildKey={({ search, sort }) =>
            mainMenuKeys.himDepartments(search, sort === "mnemonic" || sort === "name" ? sort : "identifier")
          }
          transform={(d) => ({ id: String(d.id), identifier: d.name, mnemonic: d.mnemonic, name: d.name, dept: d })}
          columns={[
            { key: "identifier", label: "Identifier", width: "minmax(0, 236px)" },
            { key: "mnemonic", label: "Mnemonic", width: "84px" },
            { key: "name", label: "Name", width: "minmax(0, 228px)" },
          ]}
          getId={(r) => r.id}
          onConfirm={(rows) => {
            if (rows[0]) setHim(rows[0].dept);
            setLookup(null);
          }}
        />
      ) : null}
    </div>
  );
}
