import { FetchError } from "@/lib/fetcher";

/** Message lines of an API error ({detail: string | {message, fields}}) for the Error dialog. */
export function errorLines(err: unknown): string[] {
  if (err instanceof FetchError) {
    try {
      const body = JSON.parse(err.message) as { detail?: unknown };
      const detail = body.detail;
      if (typeof detail === "string") return [detail];
      if (detail && typeof detail === "object" && "message" in detail) {
        const d = detail as { message: string; fields?: string[] };
        return [d.message, ...(d.fields ?? []).map((f) => `${f} on Report`)];
      }
    } catch {
      return [err.message];
    }
  }
  return ["The request could not be completed."];
}
