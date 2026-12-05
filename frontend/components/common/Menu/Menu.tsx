"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MenuColumns, type MenuColumnsProps } from "./MenuColumns";
import { MenuList, type MenuItem } from "./MenuList";
import styles from "./Menu.module.css";

export interface MenuProps {
  /** Visible trigger content. */
  trigger: ReactNode;
  /** Accessible name of the trigger when its content is an icon. */
  triggerLabel?: string;
  /** Accessible name of the menu itself. */
  label: string;
  items: MenuItem[];
  align?: "start" | "end";
  triggerClassName?: string;
}

/** Button-triggered dropdown with cascading submenus; Esc and click-outside close it. */
export function Menu({
  trigger,
  triggerLabel,
  label,
  items,
  align = "start",
  triggerClassName,
}: MenuProps) {
  const [open, setOpen] = useState(false);
  const [focusFirst, setFocusFirst] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const dismiss = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={triggerRef}
        type="button"
        className={[styles.trigger, triggerClassName].filter(Boolean).join(" ")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerLabel}
        onClick={() => {
          setFocusFirst(false);
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFocusFirst(true);
            setOpen(true);
          }
        }}
      >
        {trigger}
      </button>
      {open ? (
        <div id={menuId} className={[styles.popup, styles[align]].join(" ")}>
          <MenuList items={items} label={label} focusFirst={focusFirst} onDismiss={dismiss} />
        </div>
      ) : null}
    </div>
  );
}

export interface CascadeMenuProps {
  items: MenuItem[];
  label: string;
  initialOpenId?: string | null;
  className?: string;
  /**
   * `nested` (default): submenus open beside their row. `columns`: side-by-side columns centred on
   * the canvas with a controlled open `path` (the Main Menu); needs `path` and `onPathChange`.
   */
  layout?: "nested" | "columns";
  path?: string[];
  onPathChange?: (path: string[]) => void;
  currentId?: string | null;
  onActivate?: MenuColumnsProps["onActivate"];
}

/** Always-visible cascading menu (Main Menu): columns open to the right. */
export function CascadeMenu({
  items,
  label,
  initialOpenId,
  className,
  layout = "nested",
  path,
  onPathChange,
  currentId,
  onActivate,
}: CascadeMenuProps) {
  if (layout === "columns" && path && onPathChange) {
    return (
      <MenuColumns
        items={items}
        label={label}
        path={path}
        onPathChange={onPathChange}
        currentId={currentId}
        onActivate={onActivate}
        className={className}
      />
    );
  }
  return (
    <MenuList
      items={items}
      label={label}
      initialOpenId={initialOpenId}
      className={[styles.cascade, className].filter(Boolean).join(" ")}
    />
  );
}
