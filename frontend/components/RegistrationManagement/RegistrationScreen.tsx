"use client";

import type { ReactNode } from "react";
import type { ActionItem } from "@/components/ActionPanel";
import { AppScreen } from "@/components/AppScreen";
import type { BottomBarProps } from "@/components/BottomBar";
import { SessionClock } from "@/components/SessionClock";
import { useCurrentUser } from "@/lib/useCurrentUser";
import styles from "./RegistrationManagement.module.css";

export const REGISTRATION_HOME = "/test/registration-management";

export type RegistrationView = "home" | "single" | "register" | "account";

export function registrationHref(view: "home" | "single" | "register"): string {
  return view === "single" ? REGISTRATION_HOME : `${REGISTRATION_HOME}?view=${view}`;
}

export function registrationAccountHref(accountNumber: string): string {
  return `${REGISTRATION_HOME}/${encodeURIComponent(accountNumber)}`;
}

// Function menu in the product's order; `groupStart` marks the gaps between its groups.
const FUNCTIONS: Array<{ id: string; label: string; groupStart?: boolean }> = [
  { id: "schedule", label: "Schedule", groupStart: true },
  { id: "pre-register", label: "Pre-Register" },
  { id: "register", label: "Register" },
  { id: "express", label: "Express" },
  { id: "transfer", label: "Transfer", groupStart: true },
  { id: "outpatient-bed", label: "Outpatient Bed" },
  { id: "discharge", label: "Discharge" },
  { id: "edit", label: "Edit", groupStart: true },
  { id: "fix-event", label: "Fix Event" },
  { id: "cancel", label: "Cancel" },
  { id: "rollover", label: "Rollover" },
  { id: "intrpt-stay", label: "Intrpt Stay" },
  { id: "view", label: "View", groupStart: true },
  { id: "history", label: "History" },
  { id: "forms-cards", label: "Forms/Cards" },
  { id: "scanning", label: "Scanning" },
  { id: "emr", label: "EMR" },
  { id: "reports", label: "Reports", groupStart: true },
];

function actionsFor(view: RegistrationView): ActionItem[] {
  const singleMode = view !== "home";
  return [
    { id: "home", label: "Home", href: registrationHref("home"), selected: view === "home" },
    { id: "single-mode", label: "Single Mode", href: registrationHref("single"), selected: singleMode },
    ...FUNCTIONS.map((f): ActionItem => {
      const item: ActionItem = { id: f.id, label: f.label, groupStart: f.groupStart };
      if (f.id === "reports") return { ...item, inactive: true };
      if (!singleMode) return item;
      if (f.id === "register") return { ...item, href: registrationHref("register"), selected: view === "register" };
      if (f.id === "view") return { ...item, href: registrationHref("single"), selected: view === "single" || view === "account" };
      return item;
    }),
  ];
}

export interface RegistrationScreenProps {
  view: RegistrationView;
  /** Context strip content (patient banner); the Home view shows the date. */
  banner?: ReactNode;
  footer?: BottomBarProps;
  children?: ReactNode;
}

/** Registration Management chrome: title, green band, function menu. */
export function RegistrationScreen({ view, banner, footer, children }: RegistrationScreenProps) {
  const user = useCurrentUser();
  return (
    <AppScreen
      title={
        <>
          <b>Registration Management</b> (EF2 TEST - TEST)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Facility: <b>MCHL</b>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; HIM Dept:{" "}
          <b>SEFHIM</b>
        </>
      }
      titleBar={{ closeHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{
        children:
          view === "home" ? (
            <p className={styles.dateBanner}>
              <SessionClock variant="date" />
            </p>
          ) : (
            (banner ?? <span className={styles.emptyBand} />)
          ),
      }}
      actions={actionsFor(view)}
      actionsLabel="Registration functions"
      panelWidth={172}
      footer={footer}
    >
      {children}
    </AppScreen>
  );
}
