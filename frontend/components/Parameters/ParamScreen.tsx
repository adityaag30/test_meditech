"use client";

import type { ReactNode } from "react";
import { AppScreen } from "@/components/AppScreen";
import type { ActionItem } from "@/components/ActionPanel";
import type { BottomBarProps } from "@/components/BottomBar";
import { formatDateTime } from "@/lib/formatDate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import styles from "./Parameters.module.css";

export type ParamMode = "view" | "edit" | "report";

export interface ParamScreenProps {
  /** Screen name, e.g. "ABS Parameters". */
  name: string;
  lastEditedAt?: string;
  actions: ActionItem[];
  footer: BottomBarProps;
  /** Header Close asks first (unsaved edits); default: Close returns to the Main Menu. */
  onClose?: () => void;
  children: ReactNode;
}

/** AppScreen of a parameter screen: title, thin green band with Last Edit, mode panel, footer. */
export function ParamScreen({ name, lastEditedAt, actions, footer, onClose, children }: ParamScreenProps) {
  const user = useCurrentUser();
  return (
    <AppScreen
      title={
        <>
          <b>{name}</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={onClose ? { onClose, userInitials: user?.initials } : { closeHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{
        compact: true,
        aside: lastEditedAt ? <span className={styles.lastEdit}>Last Edit: {formatDateTime(lastEditedAt)}</span> : undefined,
      }}
      actions={actions}
      actionsLabel={`${name} modes`}
      footer={footer}
    >
      {children}
    </AppScreen>
  );
}

/** View / Edit / Report items of the right-hand panel. */
export function modeActions(
  mode: ParamMode,
  onMode: (mode: ParamMode) => void,
  opts: { edit?: boolean; report?: boolean; only?: boolean } = {},
): ActionItem[] {
  const { edit = true, report = false, only = false } = opts;
  const items: ActionItem[] = [
    { id: "view", label: "View", selected: mode === "view", onSelect: () => onMode("view") },
    ...(edit ? [{ id: "edit", label: "Edit", selected: mode === "edit", onSelect: () => onMode("edit") }] : []),
    {
      id: "report",
      label: "Report",
      selected: mode === "report",
      onSelect: report ? () => onMode("report") : undefined,
      disabled: !report,
    },
  ];
  // While editing, the other modes are greyed until the edit is saved or cancelled.
  return only ? items.map((i) => (i.id === mode ? i : { ...i, disabled: true, onSelect: undefined })) : items;
}
