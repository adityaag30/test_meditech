"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { MenuItem } from "./MenuList";
import styles from "./MenuColumns.module.css";

export interface MenuColumnsProps {
  items: MenuItem[];
  label: string;
  /** Ids of the open row in each column, left to right (controlled). */
  path: string[];
  onPathChange: (path: string[]) => void;
  /** Row drawn bright green (the last-used item). */
  currentId?: string | null;
  /** Called when a leaf row is chosen; return true to take over navigation (e.g. a loading step). */
  onActivate?: (item: MenuItem, event: MouseEvent | KeyboardEvent) => boolean | void;
  className?: string;
}

/** Columns of the open path: column 0 is `items`, column k the submenu of `path[k - 1]`. */
function columnsOf(items: MenuItem[], path: string[]): MenuItem[][] {
  const cols: MenuItem[][] = [items];
  for (const id of path) {
    const open = cols[cols.length - 1].find((it) => it.id === id);
    if (!open?.items?.length) break;
    cols.push(open.items);
  }
  return cols;
}

/**
 * Side-by-side cascading columns, each vertically centred on the canvas (the Main Menu layout).
 * Rows open their submenu on hover or click; the open path is bold on green. Keyboard: arrows
 * move within a column, Right opens the submenu, Left returns to the parent column.
 */
export function MenuColumns({
  items,
  label,
  path,
  onPathChange,
  currentId,
  onActivate,
  className,
}: MenuColumnsProps) {
  const columns = columnsOf(items, path);
  const refs = useRef(new Map<string, HTMLElement>());
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [focusId, setFocusId] = useState<string | null>(null);

  useEffect(() => {
    if (focusId) {
      refs.current.get(focusId)?.focus();
      setFocusId(null);
    }
  }, [focusId]);

  // Keep the newest column in view when the cascade is wider than the canvas.
  useEffect(() => {
    const el = scrollerRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollTo({ left: el.scrollWidth });
  }, [columns.length]);

  const openAt = (level: number, item: MenuItem) => {
    const next = path.slice(0, level);
    if (item.items?.length) next.push(item.id);
    if (next.join("/") !== path.join("/")) onPathChange(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>, level: number) => {
    const col = columns[level];
    const index = col.findIndex((it) => refs.current.get(it.id) === document.activeElement);
    if (index === -1) return;
    const item = col[index];
    const move = (step: number, from = index) => {
      const n = col.length;
      const target = col[(((from + step) % n) + n) % n];
      e.preventDefault();
      openAt(level, target);
      setFocusId(target.id);
    };
    switch (e.key) {
      case "ArrowDown":
        move(1);
        break;
      case "ArrowUp":
        move(-1);
        break;
      case "Home":
        move(1, -1);
        break;
      case "End":
        move(-1, col.length);
        break;
      case "ArrowRight":
        if (item.items?.length) {
          e.preventDefault();
          onPathChange([...path.slice(0, level), item.id]);
          setFocusId(item.items[0].id);
        }
        break;
      case "ArrowLeft":
        if (level > 0) {
          e.preventDefault();
          onPathChange(path.slice(0, level));
          setFocusId(path[level - 1]);
        }
        break;
      default:
        break;
    }
  };

  return (
    <div ref={scrollerRef} className={[styles.canvas, className].filter(Boolean).join(" ")}>
      <div className={styles.columns}>
        {columns.map((col, level) => {
          const openId = path[level];
          const parent = level === 0 ? null : columns[level - 1].find((it) => it.id === path[level - 1]);
          const tabbable = col.find((it) => it.id === openId) ?? col.find((it) => it.id === currentId) ?? col[0];
          return (
            <ul
              key={parent?.id ?? "root"}
              role="menu"
              aria-label={parent?.label ?? label}
              className={[styles.column, level === 0 ? styles.root : ""].filter(Boolean).join(" ")}
              onKeyDown={(e) => onKeyDown(e, level)}
            >
              {col.map((item) => {
                const hasSub = Boolean(item.items?.length) || Boolean(item.hasSubmenu);
                const open = item.id === openId && Boolean(item.items?.length);
                const cls = [
                  styles.item,
                  open ? styles.open : "",
                  item.id === currentId ? styles.current : "",
                  item.disabled ? styles.disabled : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                const setRef = (el: HTMLElement | null) => {
                  if (el) refs.current.set(item.id, el);
                  else refs.current.delete(item.id);
                };
                const content = (
                  <>
                    <span className={styles.label}>{item.label}</span>
                    {hasSub ? <span className={styles.arrow} aria-hidden="true" /> : null}
                  </>
                );
                return (
                  <li
                    key={item.id}
                    role="none"
                    className={item.dividerBefore ? styles.divider : undefined}
                    onMouseEnter={() => openAt(level, item)}
                  >
                    {item.href && !item.disabled && !item.items?.length ? (
                      <Link
                        ref={setRef}
                        role="menuitem"
                        href={item.href}
                        className={cls}
                        tabIndex={item === tabbable ? 0 : -1}
                        onClick={(e) => {
                          if (onActivate?.(item, e)) e.preventDefault();
                        }}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        ref={setRef}
                        type="button"
                        role="menuitem"
                        className={cls}
                        tabIndex={item === tabbable ? 0 : -1}
                        aria-disabled={item.disabled || (!item.items?.length && !item.onSelect) ? true : undefined}
                        aria-haspopup={item.items?.length ? "menu" : undefined}
                        aria-expanded={item.items?.length ? open : undefined}
                        onClick={(e) => {
                          if (item.items?.length) {
                            onPathChange([...path.slice(0, level), item.id]);
                            return;
                          }
                          if (item.disabled || !item.onSelect) return;
                          onActivate?.(item, e);
                          item.onSelect();
                        }}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          );
        })}
      </div>
    </div>
  );
}
