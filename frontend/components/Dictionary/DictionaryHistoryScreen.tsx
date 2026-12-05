"use client";

import { useState } from "react";
import useSWR from "swr";
import { ButtonLink, Button } from "@/components/common/Button";
import { requireDefinition } from "@/lib/dictionaries";
import { dictionaryKeys, dictionaryRoutes, type EntryDetail } from "@/lib/dictionaries/api";
import { fetcher } from "@/lib/fetcher";
import { DictionaryChrome } from "./DictionaryChrome";
import { HistoryActivity } from "./HistoryActivity";
import { HistorySystemStatus } from "./HistorySystemStatus";
import { useDictionary } from "./useDictionary";
import styles from "./History.module.css";

type Tab = "activity" | "status";

/** History of one entry: Activity (Dictionary History) and CMS System Status tabs. */
export function DictionaryHistoryScreen({
  slug,
  mnemonic,
  version: requested,
  mode,
}: {
  slug: string;
  mnemonic: string;
  version?: string;
  mode: "view" | "edit";
}) {
  const def = requireDefinition(slug);
  const { info, version } = useDictionary(slug, requested ?? null);
  const ready = Boolean(info && (!info.versioned || version));
  const { data: entry, error } = useSWR<EntryDetail | undefined>(
    ready ? dictionaryKeys.entry(slug, mnemonic, version) : null,
    fetcher,
  );
  const [tab, setTab] = useState<Tab>("activity");
  const editing = mode === "edit" && Boolean(info?.editable);
  const entryVersion = info?.versioned ? version : null;

  return (
    <DictionaryChrome
      def={def}
      info={info}
      mode={editing ? "edit" : "view"}
      version={version}
      entry={entry}
      singleAction
      footer={{
        center: (
          <Button disabled>
            View Instance
          </Button>
        ),
        end: (
          <ButtonLink href={dictionaryRoutes.entry(slug, mnemonic, { version: entryVersion, mode: editing ? "edit" : undefined })}>
            Back
          </ButtonLink>
        ),
      }}
    >
      <div className={styles.screen}>
        <div className={styles.tabs} role="tablist" aria-label="Entry history">
          {(
            [
              ["activity", "Activity"],
              ["status", "CMS System Status"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`history-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`history-panel-${id}`}
              className={`${styles.tab} ${tab === id ? styles.tabOn : ""}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        {error ? <p className={styles.note}>{`${info?.key_label ?? "Entry"} ${mnemonic} not found.`}</p> : null}
        {entry ? (
          <div role="tabpanel" id={`history-panel-${tab}`} aria-labelledby={`history-tab-${tab}`}>
            {tab === "activity" ? (
              <HistoryActivity slug={slug} entry={entry} version={entryVersion} history={def.history} />
            ) : (
              <HistorySystemStatus slug={slug} mnemonic={entry.mnemonic} version={entryVersion} />
            )}
          </div>
        ) : null}
      </div>
    </DictionaryChrome>
  );
}
