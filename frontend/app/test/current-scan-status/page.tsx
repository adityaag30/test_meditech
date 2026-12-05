import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "Current Scan Status" };

export default function CurrentScanStatusPage() {
  return <ReportPromptScreen report="scan-status" />;
}
