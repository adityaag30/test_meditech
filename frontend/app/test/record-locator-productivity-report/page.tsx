import type { Metadata } from "next";
import { ProductivityReportScreen } from "@/components/RecordLocator";

export const metadata: Metadata = { title: "Record Locator Productivity Report" };

export default function RecordLocatorProductivityReportPage() {
  return <ProductivityReportScreen />;
}
