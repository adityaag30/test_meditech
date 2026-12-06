"use client";

import { useEffect, useRef, useState } from "react";
import { LookupField } from "@/components/common/LookupField";
import { RadioBox } from "@/components/common/RoutineFields";
import routine from "@/components/GrouperRoutines/Routine.module.css";
import type { GemCode, GemFileType, GemVersion } from "@/components/GrouperRoutines/api";
import { GemCodeLookup, GemVersionLookup, sourceLabel } from "./lookups";
import styles from "./Gems.module.css";

export interface ReportState {
  version: GemVersion | null;
  include: "all" | "selected" | "range";
  active: "yes" | "no" | "all";
  override: "yes" | "no";
  codes: GemCode[];
  fromMnemonic: string;
  thruMnemonic: string;
}

export const BLANK_REPORT: ReportState = {
  version: null,
  include: "all",
  active: "yes",
  override: "no",
  codes: [],
  fromMnemonic: "",
  thruMnemonic: "",
};

export interface GemsReportProps {
  fileType: GemFileType;
  state: ReportState;
  onChange: (patch: Partial<ReportState>) => void;
}

/** GEMs Report criteria: grouper version, Include / Active / Include Override, the codes or range. */
export function GemsReport({ fileType, state, onChange }: GemsReportProps) {
  const [picker, setPicker] = useState<"version" | "codes" | null>(null);
  const label = `${sourceLabel(fileType)} Code`;
  const selected = state.include === "selected";
  const range = state.include === "range";
  const fromRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    fromRef.current?.focus();
  }, []);

  return (
    <div className={styles.report}>
      <div className={`${routine.frame} ${routine.rows} ${styles.reportVersion}`}>
        <label htmlFor="gem-report-from" className={`${routine.label} ${routine.required}`}>
          From Grouper Version
        </label>
        <LookupField
          ref={fromRef}
          id="gem-report-from"
          value={state.version?.from_version ?? ""}
          readOnly
          lookupLabel="GEMs Grouper Versions"
          onLookup={() => setPicker("version")}
          onClick={() => setPicker("version")}
        />
        <span className={routine.label}>To Grouper Version</span>
        <span className={`${routine.text} ${routine.readonly}`}>{state.version?.to_version ?? ""}</span>
      </div>
      <div className={styles.radios}>
        <RadioBox
          legend="Include"
          name="gem-include"
          value={state.include}
          onChange={(include) => onChange({ include })}
          options={[
            { value: "all", label: "All" },
            { value: "selected", label: "Selected" },
            { value: "range", label: "Range" },
          ]}
        />
        <RadioBox
          legend="Active"
          name="gem-active"
          value={state.active}
          onChange={(active) => onChange({ active })}
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
            { value: "all", label: "All" },
          ]}
        />
        <RadioBox
          legend="Include Override"
          name="gem-override"
          value={state.override}
          onChange={(override) => onChange({ override })}
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
        />
      </div>
      <div className={`${routine.frame} ${styles.codePanel}`}>
        <div className={styles.codeList}>
          <p className={styles.codeListHead} id="gem-codes-label">
            {label}
          </p>
          <ul className={`${styles.codeRows} scroll-rail`} aria-labelledby="gem-codes-label">
            {state.codes.map((c) => (
              <li key={c.code} className={styles.codeRow}>
                <span>{c.code}</span>
                <span className={styles.codeName}>{c.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${c.code}`}
                  disabled={!selected}
                  onClick={() => onChange({ codes: state.codes.filter((x) => x.code !== c.code) })}
                >
                  ×
                </button>
              </li>
            ))}
            {/* The next empty row takes a code: it opens the code lookup. */}
            <li className={styles.codeRow}>
              <button
                type="button"
                className={styles.addRow}
                aria-label={`Add ${label}`}
                disabled={!selected || !state.version}
                onClick={() => setPicker("codes")}
              />
            </li>
            {Array.from({ length: Math.max(0, 4 - state.codes.length) }, (_, i) => (
              <li key={`f${i}`} className={styles.codeRow} aria-hidden="true" />
            ))}
          </ul>
        </div>
        <div className={`${routine.rows} ${styles.range}`}>
          <label htmlFor="gem-from-mnemonic" className={routine.label}>
            From Mnemonic
          </label>
          <input
            id="gem-from-mnemonic"
            className={routine.input}
            value={state.fromMnemonic}
            maxLength={16}
            disabled={!range}
            onChange={(e) => onChange({ fromMnemonic: e.target.value.toUpperCase() })}
          />
          <label htmlFor="gem-thru-mnemonic" className={routine.label}>
            Thru Mnemonic
          </label>
          <input
            id="gem-thru-mnemonic"
            className={routine.input}
            value={state.thruMnemonic}
            maxLength={16}
            disabled={!range}
            onChange={(e) => onChange({ thruMnemonic: e.target.value.toUpperCase() })}
          />
        </div>
      </div>
      <GemVersionLookup
        open={picker === "version"}
        fileType={fileType}
        onClose={() => setPicker(null)}
        onConfirm={(version) => {
          onChange({ version, codes: [] });
          setPicker(null);
        }}
      />
      {state.version ? (
        <GemCodeLookup
          open={picker === "codes"}
          fileType={fileType}
          version={state.version.from_version}
          multiple
          onClose={() => setPicker(null)}
          onConfirm={(codes) => {
            const known = new Set(state.codes.map((c) => c.code));
            onChange({ codes: [...state.codes, ...codes.filter((c) => !known.has(c.code))] });
            setPicker(null);
          }}
        />
      ) : null}
    </div>
  );
}

/** Error lines that stop the report, or null. */
export function reportErrors(s: ReportState): string[] | null {
  if (!s.version) return ["1 field needs to be filled in.", "From Grouper Version"];
  if (s.include === "selected" && !s.codes.length) return ["Select at least one code."];
  if (s.include === "range") {
    if (!s.fromMnemonic.trim() || !s.thruMnemonic.trim()) return ["Enter the From Mnemonic and Thru Mnemonic."];
    if (s.thruMnemonic.trim() < s.fromMnemonic.trim()) return ["Cannot be less than From Mnemonic."];
  }
  return null;
}
