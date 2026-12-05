"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import styles from "./Menu.module.css";

export interface MenuItem {
  id: string;
  label: string;
  href?: string;
  onSelect?: () => void;
  disabled?: boolean;
  /** Child items: the row shows a ▸ arrow and opens a cascading column. */
  items?: MenuItem[];
  /** Thin rule above the item, separating groups. */
  dividerBefore?: boolean;
  /** Draws the ▸ arrow although no child items are available (columns layout). */
  hasSubmenu?: boolean;
}

export interface MenuListProps {
  items: MenuItem[];
  label: string;
  /** Esc / item chosen: close the whole menu. */
  onDismiss?: () => void;
  /** ArrowLeft in a submenu: return to the parent row. */
  onBack?: () => void;
  focusFirst?: boolean;
  /** Id of the row opened initially (e.g. the last-used path on the Main Menu). */
  initialOpenId?: string | null;
  className?: string;
}

/** One column of a (cascading) menu; submenus render recursively to the right. */
export function MenuList({
  items,
  label,
  onDismiss,
  onBack,
  focusFirst = false,
  initialOpenId = null,
  className,
}: MenuListProps) {
  const [openId, setOpenId] = useState<string | null>(initialOpenId);
  const [focusChild, setFocusChild] = useState(false);
  const refs = useRef<Array<HTMLAnchorElement | HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (focusFirst) {
      refs.current.find((el) => el && !el.hasAttribute("disabled"))?.focus();
    }
  }, [focusFirst]);

  const moveFocus = (from: number, step: number) => {
    const n = items.length;
    for (let k = 1; k <= n; k += 1) {
      const idx = (from + step * k + n * k) % n;
      const el = refs.current[idx];
      if (el && !el.hasAttribute("disabled")) {
        el.focus();
        return;
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const current = refs.current.findIndex((el) => el === document.activeElement);
    if (current === -1) return; // the key belongs to a nested column
    const item = items[current];
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        moveFocus(current, 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveFocus(current, -1);
        break;
      case "Home":
        e.preventDefault();
        moveFocus(-1, 1);
        break;
      case "End":
        e.preventDefault();
        moveFocus(items.length, -1);
        break;
      case "ArrowRight":
        if (item.items?.length) {
          e.preventDefault();
          setOpenId(item.id);
          setFocusChild(true);
        }
        break;
      case "ArrowLeft":
        if (onBack) {
          e.preventDefault();
          onBack();
        }
        break;
      case "Escape":
        if (onDismiss) {
          e.preventDefault();
          onDismiss();
        }
        break;
      default:
        break;
    }
  };

  const firstEnabled = items.findIndex((it) => !it.disabled);

  return (
    <ul
      role="menu"
      aria-label={label}
      className={[styles.list, className].filter(Boolean).join(" ")}
      onKeyDown={onKeyDown}
    >
      {items.map((item, i) => {
        const open = openId === item.id && Boolean(item.items?.length);
        const cls = [styles.item, open ? styles.open : ""].filter(Boolean).join(" ");
        const setRef = (el: HTMLAnchorElement | HTMLButtonElement | null) => {
          refs.current[i] = el;
        };
        return (
          <li
            key={item.id}
            role="none"
            className={[styles.row, item.dividerBefore ? styles.divider : ""].filter(Boolean).join(" ")}
            onMouseEnter={() => {
              setOpenId(item.items?.length ? item.id : null);
              setFocusChild(false);
            }}
          >
            {item.href && !item.disabled ? (
              <Link
                ref={setRef}
                role="menuitem"
                href={item.href}
                className={cls}
                tabIndex={i === firstEnabled ? 0 : -1}
                onClick={() => onDismiss?.()}
              >
                {item.label}
              </Link>
            ) : (
              <button
                ref={setRef}
                type="button"
                role="menuitem"
                className={cls}
                tabIndex={i === firstEnabled ? 0 : -1}
                disabled={item.disabled}
                aria-haspopup={item.items?.length ? "menu" : undefined}
                aria-expanded={item.items?.length ? open : undefined}
                onClick={() => {
                  if (item.items?.length) {
                    setOpenId(open ? null : item.id);
                    setFocusChild(false);
                    return;
                  }
                  item.onSelect?.();
                  onDismiss?.();
                }}
              >
                <span className={styles.itemLabel}>{item.label}</span>
                {item.items?.length ? <span className={styles.arrow} aria-hidden="true" /> : null}
              </button>
            )}
            {open && item.items ? (
              <MenuList
                items={item.items}
                label={item.label}
                className={styles.submenu}
                focusFirst={focusChild}
                onDismiss={onDismiss}
                onBack={() => {
                  setOpenId(null);
                  refs.current[i]?.focus();
                }}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
