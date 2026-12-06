"use client";

import type { ReactNode } from "react";
import type { ActionItem } from "@/components/ActionPanel";
import { AppScreen } from "@/components/AppScreen";
import type { BottomBarProps } from "@/components/BottomBar";
import { longDate, recordLocatorRoutes, type DesktopMode, type RecordStatus, type SingleAction } from "@/lib/recordLocator";
import { useCurrentUser } from "@/lib/useCurrentUser";
import styles from "./RecordLocator.module.css";

/** Title bar text shared by the desktop and its report prompts. */
export function RecordLocatorTitle({ screen }: { screen: string }) {
  return (
    <>
      <b>{screen}</b> (EF2 TEST - TEST) &nbsp; HIM Dept: <b>SEFHIM</b>
    </>
  );
}

/** Patient banner in the green context strip (batch / single modes). */
export function RecordBanner({ status }: { status: RecordStatus }) {
  return (
    <section className={styles.banner} aria-label="Patient">
      <div>
        <h2 className={styles.bannerName}>{status.name}</h2>
        <p>
          <span className={styles.bannerInfo} aria-hidden="true">
            i
          </span>
          {status.age} {status.birth_sex} {longDate(status.birthdate)}
        </p>
      </div>
      <p className={styles.bannerCenter}>Special Indicators: {status.special_indicators}</p>
      <div className={styles.bannerIds}>
        <p>{status.mrn}</p>
        <p>{status.emr_num}</p>
      </div>
    </section>
  );
}

export interface RecordLocatorScreenProps {
  mode: DesktopMode;
  action?: SingleAction;
  /** The record loaded in single mode (enables its record functions). */
  record?: RecordStatus;
  banner?: RecordStatus;
  footer?: BottomBarProps;
  /** Single / Worklist greyed (batch mode once records are listed). */
  lockModes?: boolean;
  children?: ReactNode;
}

/** Record Locator Desktop chrome: title, patient banner, mode and record-function panel. */
export function RecordLocatorScreen({ mode, action, record, banner, footer, lockModes = false, children }: RecordLocatorScreenProps) {
  const user = useCurrentUser();
  const single = mode === "single";
  const fn = (id: SingleAction, label: string, enabled: boolean, groupStart = false): ActionItem => ({
    id,
    label,
    groupStart,
    selected: (single && action === id) || (id === "sign-out" && mode === "batch"),
    disabled: !enabled,
    href: enabled && single && record ? recordLocatorRoutes.desktop("single", { mrn: record.mrn, action: id }) : undefined,
    onSelect: enabled && !(single && record) ? () => undefined : undefined,
  });
  const actions: ActionItem[] = [
    { id: "batch", label: "Batch", href: recordLocatorRoutes.desktop("batch"), selected: mode === "batch" },
    {
      id: "single",
      label: "Single",
      href: lockModes ? undefined : recordLocatorRoutes.desktop("single"),
      selected: single,
      disabled: lockModes,
    },
    {
      id: "worklist",
      label: "Worklist",
      href: lockModes ? undefined : recordLocatorRoutes.desktop("worklist"),
      selected: mode === "worklist",
      disabled: lockModes,
    },
    fn("sign-out", "Sign Out", single || mode === "batch", true),
    fn("return", "Return", single && Boolean(record?.signed_out.length)),
    fn("request", "Request", single && Boolean(record?.portion_count)),
    fn("cancel-req", "Cancel Req", single && Boolean(record?.pending_requests.length)),
    { id: "check-in", label: "Check In", disabled: true },
    { id: "undo-check-in", label: "Undo Chk In", disabled: true },
    { id: "perm-locs", label: "Perm Locs", disabled: true },
    { id: "outguide", label: "Outguide", disabled: true, groupStart: true },
    { id: "history", label: "History", disabled: true },
    fn("inquiry", "Record Inquiry", single && Boolean(record)),
    {
      id: "reports",
      label: "Reports",
      href: recordLocatorRoutes.desktop("reports"),
      selected: mode === "reports",
      disabled: mode === "batch",
      groupStart: true,
    },
    { id: "emr", label: "EMR", disabled: true, groupStart: true },
  ];

  return (
    <AppScreen
      title={<RecordLocatorTitle screen="Record Locator Desktop" />}
      titleBar={{ closeHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{ children: banner ? <RecordBanner status={banner} /> : <span className={styles.emptyBand} /> }}
      actions={actions}
      actionsLabel="Record locator functions"
      panelWidth={150}
      footer={footer}
    >
      {children}
    </AppScreen>
  );
}
