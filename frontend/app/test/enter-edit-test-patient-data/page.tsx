import type { Metadata } from "next";
import { TestPatientScreen } from "@/components/TestPatientData";

export const metadata: Metadata = { title: "Enter/Edit Test Patient Data" };

export default function EnterEditTestPatientDataPage() {
  return <TestPatientScreen />;
}
