import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "Transfer to Permanent Storage Report" };

export default function TransferToPermanentStorageReportPage() {
  return <ReportPromptScreen report="transfer-perm" />;
}
