import type { Metadata } from "next";
import { CoderDesktopScreen } from "@/components/CoderDesktop";
import { ReportsMenu } from "@/components/common/ReportsMenu";

export const metadata: Metadata = { title: "Abstracting Coder Desktop - Reports" };

/** Report screens of the desktop; entries without a screen are offered greyed. */
const ABSTRACTING_REPORTS = [
  { label: "Ignored/Late Edits" },
  { label: "Code Edit Warnings" },
  { label: "Selection File", href: "/test/compile-selected-accounts?from=coder-desktop" },
  { label: "Other Vendor Group Report" },
  { label: "HAC Diagnosis Report" },
];

export default function AbstractingCoderDesktopReportsPage() {
  return (
    <CoderDesktopScreen desktopMode="reports">
      <ReportsMenu title="Abstracting Reports" items={ABSTRACTING_REPORTS} placement="center" />
    </CoderDesktopScreen>
  );
}
