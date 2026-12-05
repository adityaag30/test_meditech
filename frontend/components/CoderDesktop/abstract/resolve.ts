import { dictionaryKeys, type EntryDetail } from "@/lib/dictionaries/api";
import { fetcher } from "@/lib/fetcher";

/** Name of a typed code in its dictionary ("" when the code is not on file). */
export async function resolveName(slug: string, code: string, version: string | null): Promise<string> {
  const mnemonic = code.trim().toUpperCase();
  if (!mnemonic) return "";
  try {
    const entry = await fetcher<EntryDetail>(dictionaryKeys.entry(slug, mnemonic, version));
    return entry?.name ?? "";
  } catch {
    return "";
  }
}
