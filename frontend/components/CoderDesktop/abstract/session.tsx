"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import type { AccountDetail } from "@/lib/coderDesktop";
import { fetcher, FetchError, putFetcher } from "@/lib/fetcher";
import {
  abstractKeys,
  isAbstractKey,
  type AbstractOut,
  type AbstractUpdate,
  type CodedName,
  type ProjectOut,
  type ProviderRef,
} from "./types";

export type Section = "diagnoses" | "hcpcs" | "providers" | "projects" | "special_studies";

export interface RfvRow {
  code: string;
  name: string;
  alt: boolean;
  admit: boolean;
  visit: boolean;
  add: boolean;
}

export interface DxRow {
  code: string;
  name: string;
  effective_date: string;
  alt: boolean;
}

export interface HcpcsRow {
  service_date: string;
  code: string;
  name: string;
  asc_group: string;
  quantity: string;
  subcategory: string;
  subcategory_name: string;
  asa_code: string;
  modifiers: CodedName[];
  surgeons: CodedName[];
  anesthesia: CodedName[];
  anesthetists: CodedName[];
}

export type ProviderField = "primary_care" | "attending" | "family" | "referring";

export interface Draft {
  reason: string;
  rfv: RfvRow[];
  dx: DxRow[];
  hcpcs: HcpcsRow[];
  providers: Record<ProviderField, ProviderRef | null>;
  otherProviders: ProviderRef[];
  projects: ProjectOut[];
  studies: CodedName[];
}

function toDraft(a: AbstractOut): Draft {
  return {
    reason: a.reason_for_visit,
    rfv: a.reason_for_visit_dx.map(({ code, name, alt, admit, visit, add }) => ({ code, name, alt, admit, visit, add })),
    dx: a.diagnoses.map(({ code, name, effective_date, alt }) => ({ code, name, effective_date, alt })),
    hcpcs: a.hcpcs.map((h) => ({
      service_date: h.service_date,
      code: h.code,
      name: h.name,
      asc_group: h.asc_group,
      quantity: String(h.quantity),
      subcategory: h.subcategory?.mnemonic ?? "",
      subcategory_name: h.subcategory?.name ?? "",
      asa_code: h.asa_code,
      modifiers: h.modifiers,
      surgeons: h.surgeons,
      anesthesia: h.anesthesia,
      anesthetists: h.anesthetists,
    })),
    providers: {
      primary_care: a.providers.primary_care,
      attending: a.providers.attending,
      family: a.providers.family,
      referring: a.providers.referring,
    },
    otherProviders: a.providers.other,
    projects: a.projects,
    studies: a.special_studies,
  };
}

const mnemonics = (rows: CodedName[]) => rows.map((r) => r.mnemonic).filter(Boolean);

function toUpdate(d: Draft, sections: Section[]): AbstractUpdate {
  const u: AbstractUpdate = {};
  if (sections.includes("diagnoses")) {
    u.reason_for_visit = d.reason;
    u.reason_for_visit_dx = d.rfv
      .filter((r) => r.code.trim())
      .map(({ code, alt, admit, visit, add }) => ({ code: code.trim(), alt, admit, visit, add }));
    u.diagnoses = d.dx
      .filter((r) => r.code.trim())
      .map(({ code, effective_date, alt }) => ({ code: code.trim(), effective_date, alt }));
  }
  if (sections.includes("hcpcs")) {
    u.hcpcs = d.hcpcs
      .filter((r) => r.code.trim())
      .map((r) => ({
        service_date: r.service_date,
        code: r.code.trim(),
        quantity: Math.max(1, Number.parseInt(r.quantity, 10) || 1),
        subcategory: r.subcategory.trim(),
        asa_code: r.asa_code.trim(),
        modifiers: mnemonics(r.modifiers),
        surgeons: mnemonics(r.surgeons),
        anesthesia: mnemonics(r.anesthesia),
        anesthetists: mnemonics(r.anesthetists),
      }));
  }
  if (sections.includes("providers")) {
    u.providers = {
      primary_care: d.providers.primary_care?.mnemonic ?? "",
      attending: d.providers.attending?.mnemonic ?? "",
      family: d.providers.family?.mnemonic ?? "",
      referring: d.providers.referring?.mnemonic ?? "",
      other: d.otherProviders.map((p) => p.mnemonic),
    };
  }
  if (sections.includes("projects")) {
    u.projects = d.projects.map((p) => ({ mnemonic: p.mnemonic, comments: p.comments.filter((c) => c.trim()) }));
  }
  if (sections.includes("special_studies")) u.special_studies = mnemonics(d.studies);
  return u;
}

interface SessionValue {
  account: AccountDetail;
  abstract: AbstractOut | undefined;
  draft: Draft | null;
  edit: (change: (d: Draft) => Draft) => void;
  dirty: boolean;
  saving: boolean;
  error: string | null;
  clearError: () => void;
  /** Saves the session's sections; true when the write succeeded. */
  save: () => Promise<boolean>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function useAbstractSession(): SessionValue {
  const v = useContext(SessionContext);
  if (!v) throw new Error("useAbstractSession must be used inside AbstractSession");
  return v;
}

function message(err: unknown): string {
  if (err instanceof FetchError) {
    try {
      const body = JSON.parse(err.message) as { detail?: unknown };
      if (typeof body.detail === "string") return body.detail;
      if (Array.isArray(body.detail)) return "Some entries are not valid.";
    } catch {
      return err.message;
    }
  }
  return "The abstract could not be saved.";
}

/** Loads the account's abstract and keeps the screen's unsaved edits until Save or Cancel. */
export function AbstractSession({
  account,
  sections,
  children,
}: {
  account: AccountDetail;
  sections: Section[];
  children: ReactNode;
}) {
  const key = abstractKeys.abstract(account.account_number);
  const { data } = useSWR<AbstractOut | undefined>(key, fetcher<AbstractOut>);
  const { mutate } = useSWRConfig();
  const { trigger, isMutating } = useSWRMutation(key, putFetcher<AbstractOut>);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data && !dirty) setDraft(toDraft(data));
  }, [data, dirty]);

  const edit = useCallback((change: (d: Draft) => Draft) => {
    setDraft((d) => (d ? change(d) : d));
    setDirty(true);
  }, []);

  const save = useCallback(async () => {
    if (!draft) return false;
    try {
      const saved = await trigger({ ...toUpdate(draft, sections) });
      if (saved) setDraft(toDraft(saved));
      setDirty(false);
      await mutate(isAbstractKey(account.account_number));
      return true;
    } catch (err) {
      setError(message(err));
      return false;
    }
  }, [draft, trigger, sections, mutate, account.account_number]);

  const value = useMemo<SessionValue>(
    () => ({
      account,
      abstract: data,
      draft,
      edit,
      dirty,
      saving: isMutating,
      error,
      clearError: () => setError(null),
      save,
    }),
    [account, data, draft, edit, dirty, isMutating, error, save],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
