import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DictionaryScreen } from "@/components/Dictionary";
import { getDefinition } from "@/lib/dictionaries";

interface Props {
  params: Promise<{ dictionary: string; entry: string }>;
  searchParams: Promise<{ version?: string; mode?: string; q?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dictionary, entry } = await params;
  const def = getDefinition(dictionary);
  return { title: def ? `${decodeURIComponent(entry)} - ${def.title}` : "Dictionary" };
}

export default async function DictionaryEntryPage({ params, searchParams }: Props) {
  const { dictionary, entry } = await params;
  const { version, mode, q } = await searchParams;
  if (!getDefinition(dictionary)) notFound();
  return (
    <DictionaryScreen
      slug={dictionary}
      mnemonic={decodeURIComponent(entry)}
      version={version}
      qualifier={q}
      mode={mode === "edit" ? "edit" : "view"}
    />
  );
}
