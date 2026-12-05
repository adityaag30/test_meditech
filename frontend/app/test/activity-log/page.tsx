import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "Activity Log" };

export default function ActivityLogPage() {
  return <ReportPromptScreen report="activity-log" />;
}
