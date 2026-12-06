import Link from "next/link";
import styles from "./ActionPanel.module.css";

export interface ActionItem {
  id: string;
  label: string;
  /** Navigates when set; otherwise the item is a button calling `onSelect`. */
  href?: string;
  onSelect?: () => void;
  /** The current mode / sort key: drawn on the light band. */
  selected?: boolean;
  disabled?: boolean;
  /** Drawn in the normal colour, as the product shows it, but offers no action (announced as unavailable). */
  inactive?: boolean;
  /** Leaves a blank gap above the item, separating groups. */
  groupStart?: boolean;
}

export interface ActionPanelProps {
  items: ActionItem[];
  label: string;
  /** Vertical placement of the item list inside the green column. */
  align?: "center" | "start" | "end";
  className?: string;
}

/** Green right-hand column of mode / action links (View, Edit, Report, Single Mode…). */
export function ActionPanel({ items, label, align = "center", className }: ActionPanelProps) {
  return (
    <nav aria-label={label} className={[styles.panel, styles[align], className].filter(Boolean).join(" ")}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={item.groupStart ? styles.groupStart : undefined}>
            <ActionEntry item={item} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ActionEntry({ item }: { item: ActionItem }) {
  const cls = [styles.item, item.selected ? styles.selected : ""].filter(Boolean).join(" ");
  if (item.href && !item.disabled) {
    return (
      <Link href={item.href} className={cls} aria-current={item.selected ? "page" : undefined}>
        {item.label}
      </Link>
    );
  }
  if (item.inactive && !item.disabled) {
    return (
      <button type="button" className={`${cls} ${styles.inactive}`} aria-disabled="true">
        {item.label}
      </button>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      disabled={item.disabled || !item.onSelect}
      aria-pressed={item.onSelect ? Boolean(item.selected) : undefined}
      onClick={item.onSelect}
    >
      {item.label}
    </button>
  );
}
