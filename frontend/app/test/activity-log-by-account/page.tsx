import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "Activity Log by Account" };

export default function ActivityLogByAccountPage() {
  return <ReportPromptScreen report="activity-by-acct" />;
}
