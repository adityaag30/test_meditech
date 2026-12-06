"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { LookupField } from "@/components/common/LookupField";
import { fetcher } from "@/lib/fetcher";
import { formatDateTime } from "@/lib/formatDate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { grouperKeys, type GrouperLoad, type GrouperLoadList, type LoadDictionary } from "./api";
import { VersionLookup } from "@/components/Dictionary/VersionLookup";
import { StatusGrid } from "./StatusGrid";
import routine from "./Routine.module.css";
import styles from "./GrouperLoadStatus.module.css";

const MAIN_MENU = "/test";

/** Grouper Load Status: the loads of an upload version and each load's dictionary progress. */
export function GrouperLoadStatusScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const [version, setVersion] = useState<{ mnemonic: string; name: string } | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [desc, setDesc] = useState(false);
  const [loadIndex, setLoadIndex] = useState(0);
  const [dictIndex, setDictIndex] = useState(0);
  const versionRef = useRef<HTMLInputElement>(null);
  // The routine opens with Upload Version active (green).
  useEffect(() => {
    versionRef.current?.focus();
  }, []);
  const key = version ? `${grouperKeys.versionLoads(version.mnemonic)}?order=${desc ? "desc" : "asc"}` : null;
  const { data, error, isValidating, mutate } = useSWR<GrouperLoadList | undefined>(key, fetcher<GrouperLoadList>);
  const loads = data?.items ?? [];
  const load = loads[loadIndex];
  const dictionaries = load?.dictionaries ?? [];

  const pickLoad = (i: number) => {
    setLoadIndex(i);
    setDictIndex(0);
  };

  return (
    <AppScreen
      title={
        <>
          <b>Grouper Load Status</b> (EF2 TEST - TEST)&nbsp;&nbsp; HIM Dept: <b>SEFHIM</b>
        </>
      }
      titleBar={{ closeHref: MAIN_MENU, userInitials: user?.initials }}
      hideContext
      footer={{
        start: (
          <Button disabled={!key || isValidating} onClick={() => void mutate()}>
            Refresh
          </Button>
        ),
        end: <Button onClick={() => router.push(MAIN_MENU)}>Close</Button>,
      }}
    >
      <div className={routine.workspace}>
        <div className={styles.versionRow}>
          <label htmlFor="upload-version" className={`${routine.label} ${routine.required}`}>
            Upload Version
          </label>
          <LookupField
            ref={versionRef}
            id="upload-version"
            className={styles.versionField}
            value={version?.name ?? ""}
            readOnly
            lookupLabel="Grouper Version Lookup"
            onLookup={() => setLookupOpen(true)}
            onClick={() => setLookupOpen(true)}
          />
        </div>
        {error ? (
          <p className={styles.error} role="alert">
            Grouper loads could not be loaded.
          </p>
        ) : null}
        <StatusGrid<GrouperLoad>
          label="Grouper Loads"
          title="Grouper Loads"
          className={styles.loads}
          columns={[
            {
              key: "start",
              width: "22%",
              label: (
                <button
                  type="button"
                  className={styles.sort}
                  aria-label={`Start Date/Time, sorted ${desc ? "descending" : "ascending"}`}
                  disabled={!version}
                  onClick={() => setDesc((d) => !d)}
                >
                  Start Date/Time {version ? <span aria-hidden="true">{desc ? "▼" : "▲"}</span> : null}
                </button>
              ),
              render: (r) => formatDateTime(r.started_at),
            },
            { key: "end", label: "End Date/Time", width: "22%", render: (r) => (r.ended_at ? formatDateTime(r.ended_at) : "") },
            { key: "elapsed", label: "Elapsed Time", width: "14%", render: (r) => r.elapsed_time },
            { key: "user", label: "User", width: "24%", render: (r) => r.user },
            { key: "status", label: "Status", width: "18%", render: (r) => r.status },
          ]}
          rows={loads}
          getKey={(r) => String(r.id)}
          minRows={3}
          maxRows={3}
          selected={version ? loadIndex : null}
          onSelect={loads.length ? pickLoad : undefined}
        />
        <StatusGrid<LoadDictionary>
          label="Grouper dictionaries of the selected load"
          className={styles.dictionaries}
          columns={[
            { key: "name", label: "Grouper Dictionary Name", width: "34%", render: (r) => r.dictionary_name },
            { key: "status", label: "Status", width: "16%", render: (r) => r.status },
            { key: "last", label: "Last Code Loaded", width: "20%", render: (r) => r.last_code_loaded },
            {
              key: "loaded",
              label: (
                <>
                  Num Codes
                  <br />
                  Loaded
                </>
              ),
              width: "15%",
              align: "end",
              render: (r) => r.codes_loaded.toLocaleString(),
            },
            {
              key: "file",
              label: (
                <>
                  Num Codes
                  <br />
                  in File
                </>
              ),
              width: "15%",
              align: "end",
              render: (r) => r.codes_in_file.toLocaleString(),
            },
          ]}
          rows={dictionaries}
          getKey={(r) => r.dictionary_name}
          minRows={14}
          maxRows={14}
          selected={dictionaries.length ? Math.min(dictIndex, dictionaries.length - 1) : 0}
          onSelect={dictionaries.length ? setDictIndex : undefined}
          cursorOnEmpty
        />
      </div>
      <VersionLookup
        open={lookupOpen}
        onClose={() => setLookupOpen(false)}
        onConfirm={(_mnemonic, v) => {
          setVersion({ mnemonic: v.mnemonic, name: v.name });
          setLoadIndex(0);
          setDictIndex(0);
          setLookupOpen(false);
        }}
      />
    </AppScreen>
  );
}
