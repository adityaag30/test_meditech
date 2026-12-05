"use client";

import { useId, useState } from "react";
import useSWR from "swr";
import { LookupField } from "@/components/common/LookupField";
import { fetcher } from "@/lib/fetcher";
import { AbstractLookup } from "./AbstractLookups";
import { CodeGrid, type CodeGridColumn } from "./CodeGrid";
import { useAbstractSession, type ProviderField } from "./session";
import { abstractKeys, type CheckList, type ProviderRef } from "./types";
import styles from "./Abstract.module.css";

const FIELDS: Array<{ key: ProviderField; label: string; required?: boolean }> = [
  { key: "primary_care", label: "Primary Care Provider" },
  { key: "attending", label: "Attending Provider", required: true },
  { key: "family", label: "Family Provider" },
  { key: "referring", label: "Referring Provider" },
];

type Target = { field: ProviderField } | { other: number };

/** Edit Abstract → Provider: the account's providers, with the tab's open checks above them. */
export function ProviderForm() {
  const { draft, edit, account } = useAbstractSession();
  const ids = useId();
  const [target, setTarget] = useState<Target | null>(null);
  const [otherRow, setOtherRow] = useState(0);
  const { data: checks } = useSWR<CheckList | undefined>(abstractKeys.checks(account.account_number), fetcher<CheckList>);
  if (!draft) return null;
  const tabChecks = checks?.items.filter((c) => c.screen === "Provider") ?? [];

  const otherColumns: CodeGridColumn<ProviderRef>[] = [
    { label: "Name", width: 330, kind: "lookup", pickOnly: true, get: (p) => p.name, onLookup: (i) => setTarget({ other: i }) },
    { label: "Specialty", width: 260, kind: "readonly", get: (p) => p.specialty },
    { label: "Type", width: 260, kind: "readonly", get: (p) => p.provider_type },
  ];

  return (
    <div className={styles.providerForm}>
      <table className={styles.checkStrip} aria-label="Provider checks">
        <thead>
          <tr>
            <th scope="col">Type</th>
            <th scope="col">Action</th>
            <th scope="col">Level</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {tabChecks.map((c) => (
            <tr key={c.description}>
              <td>{c.check_type}</td>
              <td>{c.action}</td>
              <td>{c.level}</td>
              <td>{c.description}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.providerBlocks}>
        {FIELDS.map((f) => {
          const p = draft.providers[f.key];
          return (
            <div key={f.key} className={styles.providerBlock}>
              <div className={styles.formRow}>
                <label htmlFor={`${ids}-${f.key}`}>
                  {f.required ? <span aria-hidden="true">* </span> : null}
                  {f.label}
                </label>
                <LookupField
                  id={`${ids}-${f.key}`}
                  lookupLabel={`Look up ${f.label}`}
                  value={p?.name ?? ""}
                  readOnly
                  onKeyDown={(e) => {
                    if (e.key === "Delete" || e.key === "Backspace") {
                      edit((d) => ({ ...d, providers: { ...d.providers, [f.key]: null } }));
                    }
                  }}
                  onLookup={() => setTarget({ field: f.key })}
                />
              </div>
              <div className={styles.formRow}>
                <span>Specialty</span>
                <output className={styles.readonlyValue}>{p?.specialty ?? ""}</output>
              </div>
              <div className={styles.formRow}>
                <span>Type</span>
                <output className={styles.readonlyValue}>{p?.provider_type ?? ""}</output>
              </div>
            </div>
          );
        })}
      </div>

      <CodeGrid
        label="Other Providers"
        title="Other Providers"
        columns={otherColumns}
        rows={draft.otherProviders}
        onChange={(rows) => edit((d) => ({ ...d, otherProviders: rows }))}
        blank={() => ({ mnemonic: "", name: "", specialty: "", provider_type: "" })}
        visibleRows={4}
        current={otherRow}
        onCurrent={setOtherRow}
        tools="full"
        className={styles.otherProviders}
      />

      {target ? (
        <AbstractLookup
          kind="provider"
          onClose={() => setTarget(null)}
          onConfirm={(rows) => {
            setTarget(null);
            const r = rows[0];
            if (!r) return;
            const ref: ProviderRef = {
              mnemonic: r.mnemonic,
              name: r.name,
              specialty: "",
              provider_type: r["attr:type"] ?? "",
            };
            if ("field" in target) {
              edit((d) => ({ ...d, providers: { ...d.providers, [target.field]: ref } }));
            } else {
              edit((d) => {
                const other = [...d.otherProviders];
                other.splice(target.other, target.other < other.length ? 1 : 0, ref);
                return { ...d, otherProviders: other };
              });
            }
          }}
        />
      ) : null}
    </div>
  );
}
