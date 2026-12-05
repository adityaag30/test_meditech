import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DictionaryReportScreen } from "@/components/Dictionary";
import { getDefinition } from "@/lib/dictionaries";

interface Props {
  params: Promise<{ dictionary: string }>;
  searchParams: Promise<{ version?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dictionary } = await params;
  const def = getDefinition(dictionary);
  return { title: def ? `${def.title} Report` : "Dictionary Report" };
}

export default async function DictionaryReportPage({ params, searchParams }: Props) {
  const { dictionary } = await params;
  const { version } = await searchParams;
  if (!getDefinition(dictionary)) notFound();
  return <DictionaryReportScreen slug={dictionary} version={version} />;
}
