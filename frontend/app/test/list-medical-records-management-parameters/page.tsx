import type { Metadata } from "next";
import { ReportPromptScreen } from "@/components/ReportPrompt";

export const metadata: Metadata = { title: "List Medical Records Management Parameters" };

export default function ListMedicalRecordsManagementParametersPage() {
  return <ReportPromptScreen report="mrm-parameters" />;
}
