import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DictionaryReportPreview } from "@/components/DictionaryReportPreview";
import { getDefinition } from "@/lib/dictionaries";

interface Props {
  params: Promise<{ dictionary: string }>;
  searchParams: Promise<{ run?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dictionary } = await params;
  const def = getDefinition(dictionary);
  return { title: def ? `${def.title} Report` : "Report" };
}

export default async function DictionaryReportPreviewPage({ params, searchParams }: Props) {
  const { dictionary } = await params;
  const { run } = await searchParams;
  const runId = Number(run);
  if (!getDefinition(dictionary) || !Number.isInteger(runId) || runId < 1) notFound();
  return <DictionaryReportPreview slug={dictionary} runId={runId} />;
}
