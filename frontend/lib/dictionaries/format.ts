import { formatDateOnly } from "@/lib/formatDate";
import type { AttributeValue, EntryDetail } from "./api";
import type { FieldKind } from "./types";

type Column = "mnemonic" | "active" | "name" | "source" | "category";
const COLUMNS = new Set<string>(["mnemonic", "active", "name", "source", "category"]);

/** Value of a definition key: an entry column (`category` = HCPCS level etc.) or an `attributes` key. */
export function fieldValue(
  entry: Pick<EntryDetail, "mnemonic" | "active" | "name" | "source" | "attributes"> & {
    category?: string;
  },
  key: string,
): AttributeValue | undefined {
  // Report rows carry `category` among their attributes.
  if (COLUMNS.has(key) && (key !== "category" || entry.category !== undefined)) return entry[key as Column];
  return entry.attributes[key];
}

/**
 * Display text. Record screens spell booleans "Yes" / "No"; history and report grids
 * use the one-letter form ("Y" / "N"), as the product does.
 */
export function displayValue(value: AttributeValue | undefined, kind: FieldKind = "text", short = false): string {
  if (value === null || value === undefined || value === "") return "";
  if (Array.isArray(value)) {
    if (kind === "rows") return value.map((r) => (Array.isArray(r) ? r.filter(Boolean).join("  ") : r)).join("\n");
    return value.join(kind === "list" ? "\n" : ", ");
  }
  if (kind === "date" && typeof value === "string") return formatDateOnly(value);
  if (typeof value === "boolean" || kind === "yesno") {
    const yes = value === true || value === "Y" || value === "Yes";
    return short ? (yes ? "Y" : "N") : yes ? "Yes" : "No";
  }
  return String(value);
}
