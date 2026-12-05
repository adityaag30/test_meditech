"use client";

import { useId, type ReactNode } from "react";
import styles from "./RichText.module.css";

/** Font sizes offered by the editor and the HTML font size (1–7) each maps to. */
export const FONT_SIZES: Array<{ pt: string; size: string }> = [
  { pt: "8pt", size: "1" },
  { pt: "10pt", size: "2" },
  { pt: "12pt", size: "3" },
  { pt: "14pt", size: "4" },
  { pt: "18pt", size: "5" },
  { pt: "24pt", size: "6" },
  { pt: "36pt", size: "7" },
];
export const FONT_FAMILIES = ["Verdana", "Arial", "Courier New", "Georgia", "Tahoma", "Times New Roman"];

const ICONS: Record<string, ReactNode> = {
  selectAll: <path d="M4 3h9l3 3v11H4z M7 8h6 M7 11h6 M7 14h6" />,
  cut: <path d="M6 4l8 9 M14 4l-8 9 M6 16a2 2 0 1 0 0-.1 M14 16a2 2 0 1 0 0-.1" />,
  copy: <path d="M7 6h8v11H7z M4 3h8v3 M4 3v11h3" />,
  paste: <path d="M6 5h8v12H6z M8 3h4v3H8z M9 10h4v5H9z" />,
  pasteText: <path d="M6 5h8v12H6z M8 3h4v3H8z M10 9v6 M8 9h4" />,
  alignLeft: <path d="M4 5h12 M4 8h8 M4 11h12 M4 14h8" />,
  alignCenter: <path d="M5 4h10v12H5z M7 7h6 M8 10h4 M7 13h6" />,
  alignRight: <path d="M4 4h12v5H4z M4 11h12v5H4z" />,
  bullets: <path d="M4 5h1 M4 10h1 M4 15h1 M8 5h8 M8 10h8 M8 15h8" />,
  rule: <path d="M3 10h14" />,
  link: <path d="M8 12l4-4 M6 10l-2 2a2.5 2.5 0 0 0 4 4l2-2 M14 10l2-2a2.5 2.5 0 0 0-4-4l-2 2" />,
  image: <path d="M3 6h14v10H3z M7 6l1-2h4l1 2 M10 11a2.5 2.5 0 1 0 0 .1" />,
  find: <path d="M6 13a3 3 0 1 0 0 .1 M14 13a3 3 0 1 0 0 .1 M6 10V5h2v5 M12 10V5h2v5 M8 7h4" />,
  findNext: <path d="M4 5l5 5-5 5z M10 5l5 5-5 5z" />,
  spell: <path d="M4 10l4 4 8-9" />,
  print: <path d="M6 3h8v4H6z M3 7h14v7H3z M6 12h8v5H6z" />,
  edit: <path d="M4 4h10v6 M4 4v12h6 M10 15l6-6 2 2-6 6h-2z" />,
  clear: <path d="M5 15l5-10 5 10 M7 11h6 M13 4l3 3" />,
  sizeUp: <path d="M5 13l5-6 5 6z" />,
  table: <path d="M3 4h14v12H3z M3 8h14 M3 12h14 M8 4v12 M12 4v12" />,
  insertRow: <path d="M3 3h14v5H3z M3 12h14v5H3z M10 8v4 M8 10h4" />,
  cell: <path d="M4 3h12v14H4z M7 7h6v6H7z" />,
};

export interface ToolButton {
  id: keyof typeof ICONS | "bold" | "italic" | "underline" | "strike" | "sub" | "sup";
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  pressed?: boolean;
}

const GLYPHS: Record<string, ReactNode> = {
  bold: <b>B</b>,
  italic: <i>I</i>,
  underline: <u>U</u>,
  strike: <s>S</s>,
  sub: (
    <span>
      x<sub>2</sub>
    </span>
  ),
  sup: (
    <span>
      x<sup>2</sup>
    </span>
  ),
};

/** One group of square toolbar buttons; mousedown is cancelled so the editor keeps its selection. */
export function ToolGroup({ buttons }: { buttons: ToolButton[] }) {
  return (
    <div className={styles.group}>
      {buttons.map((b) => (
        <button
          key={b.id}
          type="button"
          className={styles.tool}
          aria-label={b.label}
          title={b.label}
          aria-pressed={b.pressed}
          disabled={b.disabled || !b.onPress}
          onMouseDown={(e) => e.preventDefault()}
          onClick={b.onPress}
        >
          {GLYPHS[b.id] ?? (
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className={styles.icon}>
              {ICONS[b.id]}
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}

/** Font family / size selects of the editor's second row. */
export function FontControls({
  family,
  size,
  onFamily,
  onSize,
  onSizeUp,
}: {
  family: string;
  size: string;
  onFamily: (family: string) => void;
  onSize: (pt: string) => void;
  onSizeUp: () => void;
}) {
  const familyId = useId();
  const sizeId = useId();
  return (
    <div className={styles.group}>
      <label htmlFor={familyId} className="visually-hidden">
        Font
      </label>
      <select id={familyId} className={styles.fontSelect} value={family} onChange={(e) => onFamily(e.target.value)}>
        {FONT_FAMILIES.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>
      <label htmlFor={sizeId} className="visually-hidden">
        Font Size
      </label>
      <select id={sizeId} className={styles.sizeSelect} value={size} onChange={(e) => onSize(e.target.value)}>
        {FONT_SIZES.map((s) => (
          <option key={s.pt} value={s.pt}>
            {s.pt}
          </option>
        ))}
      </select>
      <ToolGroup buttons={[{ id: "sizeUp", label: "Increase Font Size", onPress: onSizeUp }]} />
    </div>
  );
}

/** A colour swatch that opens the system colour picker (Text Colour, Highlight Colour). */
export function ColorSwatch({
  label,
  value,
  onPick,
}: {
  label: string;
  value: string;
  onPick: (colour: string) => void;
}) {
  const id = useId();
  return (
    <div className={styles.group}>
      <label htmlFor={id} className={styles.swatch} title={label}>
        <span className="visually-hidden">{label}</span>
        <span className={styles.swatchColour} style={{ background: value }} aria-hidden="true" />
      </label>
      <input
        id={id}
        type="color"
        className={styles.colourInput}
        value={value}
        onChange={(e) => onPick(e.target.value)}
      />
    </div>
  );
}
