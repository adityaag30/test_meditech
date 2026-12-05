import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DictionaryScreen } from "@/components/Dictionary";
import { getDefinition } from "@/lib/dictionaries";

interface Props {
  params: Promise<{ dictionary: string }>;
  searchParams: Promise<{ version?: string; mode?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dictionary } = await params;
  return { title: getDefinition(dictionary)?.title ?? "Dictionary" };
}

export default async function DictionaryPage({ params, searchParams }: Props) {
  const { dictionary } = await params;
  const { version, mode } = await searchParams;
  if (!getDefinition(dictionary)) notFound();
  return <DictionaryScreen slug={dictionary} version={version} mode={mode === "edit" ? "edit" : "view"} />;
}
