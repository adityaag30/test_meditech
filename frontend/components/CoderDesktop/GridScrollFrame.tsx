"use client";

import { useRef, type ReactNode } from "react";
import styles from "./GridScrollFrame.module.css";

export interface GridScrollFrameProps {
  children: ReactNode;
  /** Height limit of the scrolling area (CSS length); the rows otherwise size the frame. */
  maxHeight?: string;
  className?: string;
  /** Edge the scroll column sits on (the Submission desktop's account list has it at the left). */
  side?: "left" | "right";
}

const ROW_STEP = 20;

/**
 * A grid with the product's own vertical scroll column (▲ track ▼) at its right edge. The column is
 * drawn whether or not the rows overflow; its arrows scroll the grid by one row. Keyboard users
 * scroll the grid itself, so the arrows stay out of the tab order and the accessibility tree.
 */
export function GridScrollFrame({ children, maxHeight, className, side = "right" }: GridScrollFrameProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const step = (rows: number) => scroller.current?.scrollBy({ top: rows * ROW_STEP });
  return (
    <div className={[styles.frame, side === "left" ? styles.left : "", className].filter(Boolean).join(" ")}>
      <div ref={scroller} className={styles.scroller} style={maxHeight ? { maxHeight } : undefined}>
        {children}
      </div>
      <div className={styles.rail} aria-hidden="true">
        <button type="button" tabIndex={-1} className={styles.arrow} onClick={() => step(-1)}>
          ▲
        </button>
        <span className={styles.track} />
        <button type="button" tabIndex={-1} className={styles.arrow} onClick={() => step(1)}>
          ▼
        </button>
      </div>
    </div>
  );
}
