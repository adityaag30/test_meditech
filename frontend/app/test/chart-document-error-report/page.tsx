import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "Chart Document Error Report" };

export default function ChartDocumentErrorReportPage() {
  return <ReportPromptScreen report="chart-doc-error" />;
}
