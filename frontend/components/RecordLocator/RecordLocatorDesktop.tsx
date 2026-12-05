"use client";

import { useSearchParams } from "next/navigation";
import { BatchView } from "./BatchView";
import { ReportsMenu } from "./ReportsMenu";
import { RecordLocatorScreen } from "./RecordLocatorScreen";
import { SingleView } from "./SingleView";
import { WorklistView } from "./WorklistView";
import type { DesktopMode, SingleAction } from "@/lib/recordLocator";

const MODES: DesktopMode[] = ["batch", "single", "worklist", "reports"];
const ACTIONS: SingleAction[] = ["sign-out", "return", "request", "cancel-req", "inquiry"];

/** Record Locator Desktop: the mode in `?mode=` (Worklist by default); single mode's record in `?mrn=`. */
export function RecordLocatorDesktop() {
  const params = useSearchParams();
  const rawMode = params.get("mode");
  const mode: DesktopMode = MODES.includes(rawMode as DesktopMode) ? (rawMode as DesktopMode) : "worklist";
  const rawAction = params.get("action");
  const action: SingleAction = ACTIONS.includes(rawAction as SingleAction) ? (rawAction as SingleAction) : "sign-out";
  const mrn = params.get("mrn") ?? "";

  if (mode === "batch") return <BatchView />;
  if (mode === "single") return <SingleView key={`${mrn}-${action}`} mrn={mrn} action={action} />;
  if (mode === "reports") {
    return (
      <RecordLocatorScreen mode="reports">
        <ReportsMenu />
      </RecordLocatorScreen>
    );
  }
  return <WorklistView />;
}
