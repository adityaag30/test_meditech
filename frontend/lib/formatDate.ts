/** API timestamps are UTC, sometimes without a zone suffix; the UI shows the user's local time. */
export function parseUtc(iso: string): Date {
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`);
}

/** Local "MM/DD/YY HH:MM" (the product's short date-time). */
export function formatDateTime(iso: string): string {
  const d = parseUtc(iso);
  const date = d.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "2-digit" });
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return `${date} ${time}`;
}

/** "2026-04-01" (a calendar date, no time zone) → "04/01/26". */
export function formatDateOnly(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  return y && m && d ? `${m}/${d}/${y.slice(2)}` : isoDate;
}

/** "20231001" (a stored effective date) → "10/01/23". */
export function formatCompactDate(yyyymmdd: string): string {
  return /^\d{8}$/.test(yyyymmdd) ? `${yyyymmdd.slice(4, 6)}/${yyyymmdd.slice(6)}/${yyyymmdd.slice(2, 4)}` : yyyymmdd;
}

/** "08/19/26" or "08/19/2026" → "2026-08-19"; null when the text is not a valid date. */
export function parseShortDate(text: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(text.trim());
  if (!m) return null;
  const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  const month = Number(m[1]);
  const day = Number(m[2]);
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
