"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { AppScreen } from "@/components/AppScreen";
import type { BottomBarProps } from "@/components/BottomBar";
import { Tabs } from "@/components/common/Tabs";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { COMPILE_ORIGINS, compileOrigin } from "./types";
import styles from "./CompileSelectedAccounts.module.css";

export interface CompileScreenProps {
  /** The loaded file's caption in the green band ("DataBase: ABS, File # 1, Title: …"). */
  caption?: string;
  footer: BottomBarProps;
  children: ReactNode;
  /** The loaded-file view: content starts at the work area's left edge (the builder is inset). */
  flush?: boolean;
}

/** Compile Selected Accounts chrome: title bar, DataBase caption, Main / Group Fields / Reports tabs. */
export function CompileScreen({ caption, footer, children, flush = false }: CompileScreenProps) {
  const user = useCurrentUser();
  const closeHref = COMPILE_ORIGINS[compileOrigin(useSearchParams().get("from"))];
  return (
    <AppScreen
      title={
        <>
          <b>Compile Selected Accounts</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ closeHref, returnHref: "/test", userInitials: user?.initials }}
      showClock={false}
      context={{ compact: true, children: caption ? <p className={styles.contextLine}>{caption}</p> : null }}
      actions={[]}
      actionsLabel="Compile Selected Accounts functions"
      footer={footer}
    >
      <div className={flush ? `${styles.view} ${styles.viewFlush}` : styles.view}>
        <div className={styles.tabs}>
          <Tabs
            label="Selection file sections"
            selected="main"
            onSelect={() => undefined}
            tabs={[
              { id: "main", label: "Main" },
              { id: "group", label: "Group Fields" },
              { id: "reports", label: "Reports", disabled: true },
            ]}
          />
        </div>
        {children}
      </div>
    </AppScreen>
  );
}
