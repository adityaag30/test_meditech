import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "Edited and Removed Forms Audit Report" };

export default function EditedAndRemovedFormsAuditReportPage() {
  return <ReportPromptScreen report="forms-audit" />;
}
