"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { LookupField } from "@/components/common/LookupField";
import { StatusGrid } from "@/components/GrouperRoutines/StatusGrid";
import routine from "@/components/GrouperRoutines/Routine.module.css";
import { errorText, grouperKeys, type GemFileType, type GemMapping, type GemTarget, type GemVersion } from "@/components/GrouperRoutines/api";
import { fetcher } from "@/lib/fetcher";
import { GemCodeLookup, GemVersionLookup, sourceLabel, targetLabel } from "./lookups";
import styles from "./Gems.module.css";

const yesNo = (v: boolean) => (v ? "Y" : "N");

/** View GEMs: a source code's mapping between two grouper versions. */
export function GemsView({ fileType }: { fileType: GemFileType }) {
  const [version, setVersion] = useState<GemVersion | null>(null);
  const [code, setCode] = useState("");
  const [committed, setCommitted] = useState("");
  const [picker, setPicker] = useState<"version" | "code" | null>(null);
  const label = sourceLabel(fileType);
  const fromRef = useRef<HTMLInputElement>(null);
  // From Grouper Version is the active (green) field when the view opens.
  useEffect(() => {
    fromRef.current?.focus();
  }, []);
  const { data, error } = useSWR<GemMapping | undefined>(
    version && committed
      ? grouperKeys.gemMappings({ file_type: fileType, from_version: version.from_version, code: committed })
      : null,
    fetcher<GemMapping>,
  );

  return (
    <div className={styles.view}>
      <div className={`${routine.frame} ${routine.rows} ${styles.versionFrame}`}>
        <label htmlFor="gem-from" className={routine.label}>
          From Grouper Version
        </label>
        <LookupField
          ref={fromRef}
          id="gem-from"
          className={styles.versionField}
          value={version?.from_version ?? ""}
          readOnly
          lookupLabel="GEMs Grouper Versions"
          onLookup={() => setPicker("version")}
          onClick={() => setPicker("version")}
        />
        <span className={routine.label}>To Grouper Version</span>
        <span className={`${routine.text} ${routine.readonly} ${styles.versionField}`}>{version?.to_version ?? ""}</span>
      </div>
      <div className={`${routine.frame} ${routine.rows}`}>
        <label htmlFor="gem-code" className={routine.label}>
          {label} Code
        </label>
        <LookupField
          id="gem-code"
          className={styles.codeField}
          value={code}
          maxLength={16}
          disabled={!version}
          lookupLabel={`${label} Code Lookup`}
          onLookup={() => setPicker("code")}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onBlur={() => setCommitted(code.trim())}
          onKeyUp={(e) => {
            if (e.key === "Enter") setCommitted(code.trim());
          }}
        />
        <span className={routine.label}>{label} Name</span>
        <span className={`${routine.text} ${routine.readonly}`}>{data?.source_name ?? ""}</span>
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {errorText(error)}
        </p>
      ) : null}
      {data ? (
        <StatusGrid<GemTarget>
          label={`${targetLabel(fileType)} mappings`}
          title={`${targetLabel(fileType)} Mappings`}
          columns={[
            { key: "code", label: `${targetLabel(fileType)} Code`, width: "16%", render: (t) => t.target_code },
            { key: "name", label: "Name", width: "40%", render: (t) => t.target_name },
            { key: "approx", label: "Approx", width: "8%", align: "center", render: (t) => yesNo(t.approximate) },
            { key: "nomap", label: "No Map", width: "8%", align: "center", render: (t) => yesNo(t.no_map) },
            { key: "combo", label: "Combo", width: "8%", align: "center", render: (t) => yesNo(t.combination) },
            { key: "scen", label: "Scenario", width: "8%", align: "center", render: (t) => t.scenario },
            { key: "choice", label: "Choice", width: "6%", align: "center", render: (t) => t.choice_list },
            { key: "ovr", label: "Override", width: "6%", align: "center", render: (t) => yesNo(t.override) },
          ]}
          rows={data.targets}
          getKey={(t, i) => `${t.target_code}-${i}`}
          minRows={3}
          maxRows={8}
        />
      ) : null}
      <GemVersionLookup
        open={picker === "version"}
        fileType={fileType}
        onClose={() => setPicker(null)}
        onConfirm={(v) => {
          setVersion(v);
          setPicker(null);
        }}
      />
      {version ? (
        <GemCodeLookup
          open={picker === "code"}
          fileType={fileType}
          version={version.from_version}
          onClose={() => setPicker(null)}
          onConfirm={(codes) => {
            if (codes[0]) {
              setCode(codes[0].code);
              setCommitted(codes[0].code);
            }
            setPicker(null);
          }}
        />
      ) : null}
    </div>
  );
}
