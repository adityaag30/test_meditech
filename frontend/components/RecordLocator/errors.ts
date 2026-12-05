import { FetchError } from "@/lib/fetcher";

/** Error dialog lines of an API error: `{detail: string}` or `{detail: {message, fields}}` (fields already named). */
export function apiErrorLines(err: unknown): string[] {
  if (err instanceof FetchError) {
    try {
      const detail = (JSON.parse(err.message) as { detail?: unknown }).detail;
      if (typeof detail === "string") return [detail];
      if (detail && typeof detail === "object" && "message" in detail) {
        const d = detail as { message: string; fields?: string[] };
        return [d.message, ...(d.fields ?? [])];
      }
    } catch {
      return [err.message];
    }
  }
  return ["The request could not be completed."];
}

/** "N fields need to be filled in." followed by each missing field. */
export function requiredLines(missing: string[]): string[] {
  return [missing.length === 1 ? "A field needs to be filled in." : `${missing.length} fields need to be filled in.`, ...missing];
}

/** "1 record portion returned." / "3 record portions signed out." */
export function portionCount(n: number, verb: string): string {
  return `${n} record ${n === 1 ? "portion" : "portions"} ${verb}.`;
}
