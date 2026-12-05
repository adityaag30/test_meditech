"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { dictionaryKeys, type DictionaryInfo, type GrouperVersion, type Page } from "@/lib/dictionaries/api";

export interface DictionaryContext {
  info: DictionaryInfo | undefined;
  infoError: unknown;
  /** Version key for API calls: requested, else today's; null for unversioned dictionaries. */
  version: string | null;
  versionInfo: GrouperVersion | undefined;
  versions: GrouperVersion[];
}

/** Catalog row + version resolution shared by every dictionary route. */
export function useDictionary(slug: string, requestedVersion: string | null): DictionaryContext {
  const { data: info, error: infoError } = useSWR<DictionaryInfo | undefined>(
    dictionaryKeys.info(slug),
    fetcher<DictionaryInfo>,
  );
  const { data: versionPage } = useSWR<Page<GrouperVersion> | undefined>(
    info?.versioned ? dictionaryKeys.versions(slug) : null,
    fetcher<Page<GrouperVersion>>,
  );
  const versions = versionPage?.items ?? [];
  const version = info?.versioned ? (requestedVersion ?? info.current_version?.mnemonic ?? null) : null;
  const versionInfo = versions.find((v) => v.mnemonic === version);
  return { info, infoError, version, versionInfo, versions };
}
