import type { ReportRow } from "@/lib/dictionaries/api";
import type { ReportColumn } from "@/lib/dictionaries/types";
import { displayValue, fieldValue } from "@/lib/dictionaries/format";

/** Body lines that fit on one printed sheet (portrait letter, 10 pt). */
export const LINES_PER_SHEET = 66;

export interface PrintedRow {
  key: string;
  cells: string[][];
  lines: number;
}

/** Cell lines of one report row: list columns print one value per line. */
export function printRow(row: ReportRow, columns: ReportColumn[]): PrintedRow {
  const cells = columns.map((c) => {
    const value = c.key === "facilities" ? row.facilities : fieldValue(row, c.key);
    const text = displayValue(value, c.kind ?? "text");
    return text ? text.split("\n") : [""];
  });
  return { key: row.mnemonic, cells, lines: Math.max(1, ...cells.map((c) => c.length)) };
}

/** Rows split into sheets of at most LINES_PER_SHEET lines (a taller row gets its own sheet). */
export function paginate(rows: PrintedRow[]): PrintedRow[][] {
  const sheets: PrintedRow[][] = [];
  let current: PrintedRow[] = [];
  let used = 0;
  rows.forEach((row) => {
    const cost = row.lines + 1;
    if (current.length && used + cost > LINES_PER_SHEET) {
      sheets.push(current);
      current = [];
      used = 0;
    }
    current.push(row);
    used += cost;
  });
  if (current.length) sheets.push(current);
  return sheets;
}
