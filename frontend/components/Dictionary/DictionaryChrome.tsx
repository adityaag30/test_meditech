"use client";

import type { ReactNode } from "react";
import { AppScreen } from "@/components/AppScreen";
import type { ActionItem } from "@/components/ActionPanel";
import type { BottomBarProps } from "@/components/BottomBar";
import { dictionaryRoutes, type DictionaryInfo, type EntryDetail } from "@/lib/dictionaries/api";
import type { DictionaryDefinition } from "@/lib/dictionaries/types";
import { formatDateTime } from "@/lib/formatDate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import styles from "./Dictionary.module.css";

export type DictionaryMode = "view" | "edit" | "report" | "audit";

export interface DictionaryChromeProps {
  def: DictionaryDefinition;
  info: DictionaryInfo | undefined;
  mode: DictionaryMode;
  version: string | null;
  /** Record shown: fills the green banner with its code, name and Last Edit. */
  entry?: EntryDetail;
  footer?: BottomBarProps;
  /** Show only the current mode's item (history screens). */
  singleAction?: boolean;
  /** Report is offered greyed (empty screen of a dictionary whose Report needs a record). */
  reportDisabled?: boolean;
  /** Header Close asks first (Edit mode with a record loaded); default: Close returns to the menu. */
  onClose?: () => void;
  children?: ReactNode;
}

/** AppScreen configured for a dictionary: title, record banner, View / Edit / Report modes. */
export function DictionaryChrome({
  def,
  info,
  mode,
  version,
  entry,
  footer,
  singleAction = false,
  reportDisabled = false,
  onClose,
  children,
}: DictionaryChromeProps) {
  const user = useCurrentUser();
  const slug = def.slug;
  const onRecord = (m: "view" | "edit") =>
    entry
      ? dictionaryRoutes.entry(slug, entry.mnemonic, { version, mode: m === "edit" ? "edit" : undefined })
      : dictionaryRoutes.screen(slug, { version, mode: m === "edit" ? "edit" : undefined });

  const allActions: ActionItem[] = [
    ...(def.summaryAction ? [{ id: "summary", label: "Summary", inactive: true }] : []),
    {
      id: "view",
      label: (mode === "report" ? def.reportViewLabel : undefined) ?? "View",
      href: onRecord("view"),
      selected: mode === "view",
    },
    ...(info?.editable ? [{ id: "edit", label: "Edit", href: onRecord("edit"), selected: mode === "edit" }] : []),
    ...(def.hideReport
      ? []
      : [
          reportDisabled
            ? { id: "report", label: "Report", disabled: true }
            : { id: "report", label: "Report", href: dictionaryRoutes.report(slug, version), selected: mode === "report" },
        ]),
    ...(def.audit
      ? [{ id: "audit", label: "Audit", href: dictionaryRoutes.audit(slug, version), selected: mode === "audit" }]
      : []),
    ...(def.extraActions ?? []).map((a) => ({ ...a, inactive: !a.href })),
  ];
  const actions = singleAction ? allActions.filter((a) => a.id === mode) : allActions;

  return (
    <AppScreen
      title={
        <>
          <b>{info?.title ?? def.title}</b> (EF2 TEST - TEST)
          {def.himDept ? (
            <>
              &nbsp;&nbsp; HIM Dept: <b>SEFHIM</b>
            </>
          ) : null}
        </>
      }
      titleBar={onClose ? { onClose, userInitials: user?.initials } : { closeHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{
        children: entry ? (
          <p className={styles.banner}>
            <span className={styles.bannerCode}>{entry.mnemonic}</span>
            <span aria-hidden="true">-</span>
            <span className={styles.bannerName}>{entry.name}</span>
          </p>
        ) : undefined,
        aside: entry ? (
          <span className={styles.lastEdit}>Last Edit: {formatDateTime(entry.last_edited_at)}</span>
        ) : undefined,
      }}
      actions={actions}
      actionsLabel={`${info?.title ?? def.title} modes`}
      footer={footer}
    >
      {children}
    </AppScreen>
  );
}
