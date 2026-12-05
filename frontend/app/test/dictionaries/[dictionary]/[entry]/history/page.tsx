import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DictionaryHistoryScreen } from "@/components/Dictionary";
import { getDefinition } from "@/lib/dictionaries";

interface Props {
  params: Promise<{ dictionary: string; entry: string }>;
  searchParams: Promise<{ version?: string; mode?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dictionary, entry } = await params;
  const def = getDefinition(dictionary);
  return { title: def ? `${decodeURIComponent(entry)} History - ${def.title}` : "Dictionary History" };
}

export default async function DictionaryHistoryPage({ params, searchParams }: Props) {
  const { dictionary, entry } = await params;
  const { version, mode } = await searchParams;
  if (!getDefinition(dictionary)) notFound();
  return (
    <DictionaryHistoryScreen
      slug={dictionary}
      mnemonic={decodeURIComponent(entry)}
      version={version}
      mode={mode === "edit" ? "edit" : "view"}
    />
  );
}
