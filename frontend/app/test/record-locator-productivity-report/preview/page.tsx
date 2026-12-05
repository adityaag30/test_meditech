import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecordLocatorReportPreview } from "@/components/RecordLocator";

export const metadata: Metadata = { title: "Record Locator Productivity" };

interface Props {
  searchParams: Promise<{ run?: string }>;
}

export default async function RecordLocatorProductivityPreviewPage({ searchParams }: Props) {
  const runId = Number((await searchParams).run);
  if (!Number.isInteger(runId) || runId < 1) notFound();
  return <RecordLocatorReportPreview runId={runId} />;
}
