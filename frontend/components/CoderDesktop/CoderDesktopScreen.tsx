"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { ActionItem } from "@/components/ActionPanel";
import { AppScreen } from "@/components/AppScreen";
import type { BottomBarProps } from "@/components/BottomBar";
import { SessionClock } from "@/components/SessionClock";
import type { AccountDetail } from "@/lib/coderDesktop";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { AccountLookup } from "./AccountLookup";
import { DESKTOP_FUNCTIONS, enabledMenuItems, menuView, PATIENT_FUNCTIONS, type CoderView, type FunctionMenuEntry } from "./functionMenu";
import { PatientBanner } from "./PatientBanner";
import styles from "./CoderDesktop.module.css";

export const DESKTOP_HOME = "/test/abstracting-coder-desktop";
export const DESKTOP_REPORTS = `${DESKTOP_HOME}/reports`;

export function accountHref(accountNumber: string, view?: CoderView): string {
  const base = `${DESKTOP_HOME}/${encodeURIComponent(accountNumber)}`;
  return view ? `${base}?view=${view}` : base;
}

export interface CoderDesktopScreenProps {
  /** The loaded account; omitted on the Home view. */
  account?: AccountDetail;
  view?: CoderView;
  /** Desktop-level mode shown instead of Home (the Reports menu). */
  desktopMode?: "reports";
  footer?: BottomBarProps;
  children?: ReactNode;
}

/** Abstracting Coder Desktop chrome: title, date / patient banner, function menu, Account Lookup. */
export function CoderDesktopScreen({ account, view, desktopMode, footer, children }: CoderDesktopScreenProps) {
  const router = useRouter();
  const user = useCurrentUser();
  const [lookupOpen, setLookupOpen] = useState(false);

  const enabled = enabledMenuItems(view, Boolean(account));

  const entry = (f: FunctionMenuEntry): ActionItem => ({
    id: f.id,
    label: f.label,
    groupStart: f.groupStart,
    href: account && f.view ? accountHref(account.account_number, f.view) : undefined,
    inactive: !(account && f.view),
    disabled: !enabled.has(f.id),
    selected: Boolean(account && f.view && f.view === menuView(view)),
  });

  const actions: ActionItem[] = [
    { id: "home", label: "Home", href: DESKTOP_HOME, selected: !account && !desktopMode, disabled: !enabled.has("home") },
    { id: "workload", label: "Workload", inactive: true, disabled: !enabled.has("workload") },
    { id: "worklist", label: "Worklist", inactive: true, disabled: !enabled.has("worklist") },
    {
      id: "single-mode",
      label: "Single Mode",
      selected: Boolean(account),
      onSelect: () => setLookupOpen(true),
      disabled: !enabled.has("single-mode"),
    },
    ...PATIENT_FUNCTIONS.map(entry),
    ...DESKTOP_FUNCTIONS.map((f) =>
      f.id === "reports"
        ? {
            id: f.id,
            label: f.label,
            groupStart: f.groupStart,
            href: DESKTOP_REPORTS,
            selected: desktopMode === "reports",
            disabled: !enabled.has(f.id),
          }
        : entry(f),
    ),
  ];

  return (
    <AppScreen
      title={
        <>
          <b>Abstracting Coder Desktop</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ closeHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{
        children: account ? (
          <PatientBanner account={account} />
        ) : desktopMode ? null : (
          <p className={styles.dateBanner}>
            <SessionClock variant="date" />
          </p>
        ),
      }}
      actions={actions}
      actionsLabel="Coder desktop functions"
      panelWidth={190}
      footer={footer}
    >
      {children}
      <AccountLookup
        open={lookupOpen}
        onClose={() => setLookupOpen(false)}
        onConfirm={(accountNumber) => {
          setLookupOpen(false);
          router.push(accountHref(accountNumber));
        }}
      />
    </AppScreen>
  );
}
