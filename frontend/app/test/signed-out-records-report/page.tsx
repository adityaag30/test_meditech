import type { Metadata } from "next";
import { SignedOutReportScreen } from "@/components/RecordLocator";

export const metadata: Metadata = { title: "Signed Out Records Report" };

export default function SignedOutRecordsReportPage() {
  return <SignedOutReportScreen />;
}
