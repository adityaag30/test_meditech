import type { CSSProperties, ReactNode } from "react";
import { ActionPanel, type ActionItem } from "@/components/ActionPanel";
import { BottomBar, type BottomBarProps } from "@/components/BottomBar";
import { ContextStrip, type ContextStripProps } from "@/components/ContextStrip";
import { SessionClock } from "@/components/SessionClock";
import { TitleBar, type TitleBarProps } from "@/components/TitleBar";
import { Menu, type MenuItem } from "@/components/common/Menu";
import styles from "./AppScreen.module.css";

export interface AppScreenProps {
  /** Title bar text; bold parts in <b>. */
  title: ReactNode;
  titleBar?: Omit<TitleBarProps, "title" | "compactMenu">;
  /** Green context strip. The session clock fills `aside` unless one is given. */
  context?: ContextStripProps;
  showClock?: boolean;
  /** Right-hand green panel items (modes / actions). */
  actions?: ActionItem[];
  actionsLabel?: string;
  actionsAlign?: "center" | "start" | "end";
  /** Panel width at 1920 px (desktops use a wider panel than dictionaries). */
  panelWidth?: number;
  footer?: BottomBarProps;
  /** No green context strip: the workspace starts right under the title bar (routines, inquiries). */
  hideContext?: boolean;
  /** No right-hand panel column: the workspace and footer span the full width (status screens). */
  hidePanel?: boolean;
  children?: ReactNode;
}

function toMenuItems(items: ActionItem[]): MenuItem[] {
  return items.map((a) => ({
    id: a.id,
    label: a.label,
    href: a.href,
    onSelect: a.onSelect,
    disabled: a.disabled || (!a.href && !a.onSelect),
    dividerBefore: a.groupStart,
  }));
}

/** Shared MEDITECH screen chrome: title bar, context strip, workspace, action panel, footer. */
export function AppScreen({
  title,
  titleBar,
  context,
  showClock = true,
  actions = [],
  actionsLabel = "Screen modes",
  actionsAlign,
  panelWidth,
  footer,
  hideContext = false,
  hidePanel = false,
  children,
}: AppScreenProps) {
  const style = panelWidth
    ? ({ "--size-panel-w": `${panelWidth}px` } as CSSProperties)
    : undefined;
  const aside = context?.aside ?? (showClock ? <SessionClock /> : undefined);
  const compactMenu = actions.length ? (
    <Menu
      trigger={<span aria-hidden="true">☰</span>}
      triggerLabel={actionsLabel}
      label={actionsLabel}
      items={toMenuItems(actions)}
      align="end"
      triggerClassName={styles.compactTrigger}
    />
  ) : undefined;

  return (
    <div
      className={[styles.screen, hideContext ? styles.noContext : "", hidePanel ? styles.noPanel : ""]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      <div className={styles.title}>
        <TitleBar title={title} compactMenu={compactMenu} {...titleBar} />
      </div>
      {hideContext ? null : (
        <div className={styles.context}>
          <ContextStrip {...context} aside={aside} />
        </div>
      )}
      <main className={styles.main}>{children}</main>
      {hidePanel ? null : (
        <div className={styles.panel}>
          <ActionPanel items={actions} label={actionsLabel} align={actionsAlign} className={styles.panelInner} />
        </div>
      )}
      <div className={styles.footer}>
        <BottomBar {...footer} />
      </div>
    </div>
  );
}
