"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { sanitizeRichText } from "@/lib/sanitizeRichText";
import { ColorSwatch, FONT_SIZES, FontControls, ToolGroup } from "./RichTextToolbar";
import styles from "./RichText.module.css";

export interface RichTextTabProps {
  /** Section caption, used as the text area's accessible name ("Standard Instructions"). */
  label: string;
  /** Stored HTML (or plain text) of the section. */
  value: string;
  /** Edit mode on an editable section: the full editor; otherwise read-only text with its small toolbar. */
  editable: boolean;
  onChange: (html: string) => void;
}

/** Prints only the section's text through a detached frame. */
function printHtml(title: string, html: string) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.position = "fixed";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc || !frame.contentWindow) {
    frame.remove();
    return;
  }
  doc.title = title;
  doc.body.style.fontFamily = "Verdana, sans-serif";
  doc.body.style.fontSize = "10pt";
  doc.body.innerHTML = sanitizeRichText(html);
  frame.contentWindow.focus();
  frame.contentWindow.print();
  window.setTimeout(() => frame.remove(), 1000);
}

/** A Check instructions section: formatted text, edited in place with the product's toolbar. */
export function RichTextTab({ label, value, editable, onChange }: RichTextTabProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [family, setFamily] = useState("Verdana");
  const [size, setSize] = useState("10pt");
  const [hasSelection, setHasSelection] = useState(false);
  const [spell, setSpell] = useState(false);
  const [textColour, setTextColour] = useState("#000000");
  const [highlight, setHighlight] = useState("#ffffff");
  const clean = useMemo(() => sanitizeRichText(value), [value]);

  // The editor is uncontrolled: load the stored text whenever the record (or mode) changes.
  useEffect(() => {
    if (areaRef.current && areaRef.current.innerHTML !== clean) areaRef.current.innerHTML = clean;
  }, [clean, editable]);

  useEffect(() => {
    const onSelection = () => {
      const sel = document.getSelection();
      const area = areaRef.current;
      const inside = Boolean(sel && area && sel.rangeCount && area.contains(sel.anchorNode));
      setHasSelection(Boolean(inside && sel && !sel.isCollapsed));
      if (inside && sel) savedRange.current = sel.getRangeAt(0).cloneRange();
    };
    document.addEventListener("selectionchange", onSelection);
    return () => document.removeEventListener("selectionchange", onSelection);
  }, []);

  const restore = () => {
    const area = areaRef.current;
    if (!area) return;
    area.focus();
    const sel = document.getSelection();
    if (sel && savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };
  const emit = () => onChange(sanitizeRichText(areaRef.current?.innerHTML ?? ""));
  const run = (command: string, arg?: string) => () => {
    restore();
    document.execCommand(command, false, arg);
    emit();
  };
  const selectAll = () => {
    const area = areaRef.current;
    const sel = document.getSelection();
    if (!area || !sel) return;
    area.focus();
    const range = document.createRange();
    range.selectNodeContents(area);
    sel.removeAllRanges();
    sel.addRange(range);
  };
  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      run("insertText", text)();
    } catch {
      // Clipboard access refused by the browser: nothing is inserted.
    }
  };
  const copy = () => {
    restore();
    document.execCommand("copy");
  };
  const applySize = (pt: string) => {
    setSize(pt);
    run("fontSize", FONT_SIZES.find((s) => s.pt === pt)?.size ?? "2")();
  };
  const print = () => printHtml(label, areaRef.current?.innerHTML ?? clean);

  if (!editable) {
    return (
      <div className={styles.root}>
        <div role="toolbar" aria-label={`${label} tools`} className={styles.toolbar}>
          <div className={styles.row}>
            <ToolGroup
              buttons={[
                { id: "selectAll", label: "Select All", onPress: selectAll },
                { id: "copy", label: "Copy", onPress: hasSelection ? copy : undefined },
                { id: "find", label: "Find" },
                { id: "print", label: "Print", onPress: print },
                { id: "edit", label: "Edit" },
              ]}
            />
          </div>
        </div>
        <div
          ref={areaRef}
          className={`${styles.area} ${styles.readOnly}`}
          role="textbox"
          aria-label={label}
          aria-readonly="true"
          aria-multiline="true"
          tabIndex={0}
        />
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div role="toolbar" aria-label={`${label} formatting`} className={styles.toolbar}>
        <div className={styles.row}>
          <ToolGroup
            buttons={[
              { id: "selectAll", label: "Select All", onPress: selectAll },
              { id: "cut", label: "Cut", onPress: hasSelection ? run("cut") : undefined },
              { id: "copy", label: "Copy", onPress: hasSelection ? copy : undefined },
              { id: "paste", label: "Paste", onPress: paste },
              { id: "pasteText", label: "Paste as Text", onPress: paste },
            ]}
          />
          <ToolGroup
            buttons={[
              { id: "alignLeft", label: "Align Left", onPress: run("justifyLeft") },
              { id: "alignCenter", label: "Center", onPress: run("justifyCenter") },
              { id: "alignRight", label: "Align Right", onPress: run("justifyRight") },
              {
                id: "bullets",
                label: "Bulleted List",
                onPress: run("insertUnorderedList"),
              },
              {
                id: "rule",
                label: "Horizontal Line",
                onPress: run("insertHorizontalRule"),
              },
              { id: "link", label: "Insert Link" },
              { id: "image", label: "Insert Picture" },
            ]}
          />
          <ToolGroup
            buttons={[
              { id: "find", label: "Find" },
              { id: "findNext", label: "Find Next" },
              {
                id: "spell",
                label: "Check Spelling",
                pressed: spell,
                onPress: () => setSpell((v) => !v),
              },
              { id: "print", label: "Print", onPress: print },
            ]}
          />
          <ToolGroup buttons={[{ id: "edit", label: "Edit" }]} />
        </div>
        <div className={styles.row}>
          <ToolGroup buttons={[{ id: "clear", label: "Clear Formatting", onPress: run("removeFormat") }]} />
          <FontControls
            family={family}
            size={size}
            onFamily={(f) => {
              setFamily(f);
              run("fontName", f)();
            }}
            onSize={applySize}
            onSizeUp={() => {
              const i = FONT_SIZES.findIndex((s) => s.pt === size);
              applySize(FONT_SIZES[Math.min(i + 1, FONT_SIZES.length - 1)].pt);
            }}
          />
          <ToolGroup
            buttons={[
              { id: "bold", label: "Bold", onPress: run("bold") },
              { id: "italic", label: "Italic", onPress: run("italic") },
              { id: "underline", label: "Underline", onPress: run("underline") },
              { id: "strike", label: "Strikethrough", onPress: run("strikeThrough") },
            ]}
          />
          <ToolGroup
            buttons={[
              { id: "sub", label: "Subscript", onPress: run("subscript") },
              { id: "sup", label: "Superscript", onPress: run("superscript") },
            ]}
          />
          <ColorSwatch
            label="Text Colour"
            value={textColour}
            onPick={(c) => {
              setTextColour(c);
              run("foreColor", c)();
            }}
          />
          <ColorSwatch
            label="Highlight Colour"
            value={highlight}
            onPick={(c) => {
              setHighlight(c);
              run("hiliteColor", c)();
            }}
          />
        </div>
        <div className={styles.row}>
          <ToolGroup
            buttons={[
              {
                id: "table",
                label: "Insert Table",
                onPress: run(
                  "insertHTML",
                  "<table><tbody><tr><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table>",
                ),
              },
              { id: "insertRow", label: "Insert Table Row" },
              { id: "cell", label: "Cell Properties" },
            ]}
          />
        </div>
      </div>
      <div
        ref={areaRef}
        className={styles.area}
        role="textbox"
        aria-label={label}
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        spellCheck={spell}
        tabIndex={0}
        onInput={emit}
      />
    </div>
  );
}
