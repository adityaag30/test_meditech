import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "Folder/User Report" };

export default function FolderUserReportPage() {
  return <ReportPromptScreen report="folder-user" />;
}
