/**
 * Keeps only the formatting the instructions editor produces (bold, italic, underline, strike,
 * sub/superscript, font face / size / colour, highlight, alignment, lists, rules, simple tables).
 * Everything else — scripts, event handlers, links, images, unknown styles — is dropped.
 */
const ALLOWED_TAGS = new Set([
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "S",
  "STRIKE",
  "SUB",
  "SUP",
  "FONT",
  "SPAN",
  "DIV",
  "P",
  "BR",
  "UL",
  "OL",
  "LI",
  "HR",
  "TABLE",
  "TBODY",
  "TR",
  "TD",
]);
const ALLOWED_STYLES = new Set([
  "font-family",
  "font-size",
  "color",
  "background-color",
  "text-align",
  "font-weight",
  "font-style",
  "text-decoration",
]);
const SAFE_VALUE = /^[#\w\s,.'"%()-]*$/;

function cleanStyle(style: string): string {
  return style
    .split(";")
    .map((decl) => decl.split(":").map((p) => p.trim()))
    .filter(
      ([prop, value]) =>
        prop && value && ALLOWED_STYLES.has(prop.toLowerCase()) && SAFE_VALUE.test(value) && !/url\(/i.test(value),
    )
    .map(([prop, value]) => `${prop.toLowerCase()}: ${value}`)
    .join("; ");
}

function clean(node: Element, doc: Document): void {
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) continue;
    if (child.nodeType !== Node.ELEMENT_NODE) {
      child.remove();
      continue;
    }
    const el = child as Element;
    if (!ALLOWED_TAGS.has(el.tagName)) {
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") {
        el.remove();
        continue;
      }
      // Unwrap: keep the text, drop the tag.
      clean(el, doc);
      el.replaceWith(...Array.from(el.childNodes));
      continue;
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name === "style") {
        const style = cleanStyle(attr.value);
        if (style) el.setAttribute("style", style);
        else el.removeAttribute("style");
      } else if (
        el.tagName === "FONT" &&
        (name === "face" || name === "size" || name === "color") &&
        SAFE_VALUE.test(attr.value)
      ) {
        continue;
      } else if (name === "align" && /^(left|center|right|justify)$/i.test(attr.value)) {
        continue;
      } else {
        el.removeAttribute(attr.name);
      }
    }
    clean(el, doc);
  }
}

export function sanitizeRichText(html: string): string {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  if (!root) return "";
  clean(root, doc);
  return root.innerHTML;
}
