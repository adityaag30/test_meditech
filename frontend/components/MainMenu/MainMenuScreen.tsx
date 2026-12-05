"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type KeyboardEvent, type MouseEvent } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { CascadeMenu, type MenuItem } from "@/components/common/Menu";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import {
  findMenuPath,
  mainMenuKeys,
  type MenuLaunch,
  type MenuUsageList,
  type ResolvedMenuNode,
  type SessionContext,
} from "@/lib/mainMenu";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { LaunchTransition, type LaunchPhase } from "./LaunchTransition";
import { SessionPrompt } from "./SessionPrompt";
import styles from "./MainMenu.module.css";

type View = "menu" | "recent" | "frequent";

const PROMPT_FORM = "session-prompt";
const DIM_MS = 350;

function toMenuItems(nodes: ResolvedMenuNode[]): MenuItem[] {
  return nodes.map((n) => ({
    id: n.id,
    label: n.label,
    href: n.items ? undefined : n.href,
    items: n.items ? toMenuItems(n.items) : undefined,
    hasSubmenu: n.submenu,
    dividerBefore: n.dividerBefore,
    disabled: !n.items && !n.href,
  }));
}

/** Main Menu: cascading launcher, Back / Home / Recent / Frequent rail, session prompt. */
export function MainMenuScreen({ menu }: { menu: ResolvedMenuNode[] }) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const user = useCurrentUser();
  const { data: context } = useSWR<SessionContext | undefined>(mainMenuKeys.sessionContext(), fetcher<SessionContext>);
  const { data: recent } = useSWR<MenuUsageList | undefined>(mainMenuKeys.recent(), fetcher<MenuUsageList>);
  const { data: frequent } = useSWR<MenuUsageList | undefined>(
    mainMenuKeys.frequent(),
    fetcher<MenuUsageList>,
  );
  const { trigger: recordLaunch } = useSWRMutation(mainMenuKeys.launches(), mutationFetcher<MenuLaunch>);

  const items = useMemo(() => toMenuItems(menu), [menu]);
  const [view, setView] = useState<View>("menu");
  const [path, setPath] = useState<string[] | null>(null);
  const [launching, setLaunching] = useState<{ item: MenuItem; phase: LaunchPhase } | null>(null);
  const [prompt, setPrompt] = useState(false);
  const [pending, setPending] = useState<MenuItem | null>(null);

  const lastUsed = recent?.items.find((r) => findMenuPath(menu, r.item_key))?.item_key ?? null;

  // Reopen on the last-used item: its ancestors open, the item itself highlighted.
  useEffect(() => {
    if (path !== null || !recent) return;
    const found = lastUsed ? findMenuPath(menu, lastUsed) : null;
    setPath(found ? found.slice(0, -1).map((n) => n.id) : []);
  }, [recent, lastUsed, menu, path]);

  useEffect(() => {
    if (context && !context.configured) setPrompt(true);
  }, [context]);

  const launch = async (item: MenuItem) => {
    if (!item.href) return;
    const href = item.href;
    setLaunching({ item, phase: "dim" });
    const dim = new Promise((resolve) => window.setTimeout(resolve, DIM_MS));
    try {
      await recordLaunch({ item_key: item.id });
      await Promise.all([mutate(mainMenuKeys.recent()), mutate(mainMenuKeys.frequent())]);
    } catch {
      // The launch log only feeds Recent / Frequent; the routine still opens.
    }
    await dim;
    setLaunching({ item, phase: "shell" });
    router.push(href);
  };

  const onActivate = (item: MenuItem, e: MouseEvent | KeyboardEvent) => {
    if ("button" in e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)) return false;
    if (!context?.configured) {
      setPending(item);
      setPrompt(true);
      return true;
    }
    void launch(item);
    return true;
  };

  const usage = view === "recent" ? recent : view === "frequent" ? frequent : undefined;
  const usageItems = useMemo<MenuItem[]>(() => {
    if (!usage) return [];
    return usage.items.flatMap((u) => {
      const found = findMenuPath(menu, u.item_key);
      const node = found?.[found.length - 1];
      return node?.href ? [{ id: node.id, label: node.label, href: node.href }] : [];
    });
  }, [usage, menu]);

  const openPath = path ?? [];
  const back = () => {
    if (view !== "menu") setView("menu");
    else setPath(openPath.slice(0, -1));
  };

  const facilityField = context?.facility ? [{ label: "Facility", value: context.facility.mnemonic }] : [];
  const contextFields = [
    ...facilityField,
    { label: "HIM Dept", value: context?.him_department?.mnemonic ?? "" },
    { label: "Job", value: "PARA.IT3M" },
  ];

  const footer = prompt
    ? {
        center: (
          <Button type="reset" form={PROMPT_FORM}>
            Restore Defaults
          </Button>
        ),
        end: (
          <>
            <Button
              onClick={() => {
                setPrompt(false);
                setPending(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" form={PROMPT_FORM}>
              OK
            </Button>
          </>
        ),
      }
    : { center: <Button onClick={() => setPrompt(true)}>Subdivisions</Button> };

  return (
    <>
      <AppScreen
        title={
          <>
            <b>Main Menu: EFS TEST</b> (EF2 TEST - TEST)&nbsp;&nbsp; Job: <b>PARA.IT3M</b>
          </>
        }
        titleBar={{ userInitials: user?.initials }}
        context={{ fields: contextFields }}
        actionsLabel="Menu navigation"
        actions={
          prompt
            ? []
            : [
                { id: "back", label: "Back", onSelect: back, disabled: view === "menu" && openPath.length === 0 },
                {
                  id: "home",
                  label: "Home",
                  onSelect: () => {
                    setView("menu");
                    setPath([]);
                  },
                },
                {
                  id: "recent",
                  label: "Recent",
                  groupStart: true,
                  selected: view === "recent",
                  onSelect: () => setView("recent"),
                },
                {
                  id: "frequent",
                  label: "Frequent",
                  selected: view === "frequent",
                  onSelect: () => setView("frequent"),
                },
              ]
        }
        footer={footer}
      >
        {prompt && context ? (
          <SessionPrompt
            formId={PROMPT_FORM}
            context={context}
            onSaved={(saved) => {
              setPrompt(false);
              const next = pending;
              setPending(null);
              if (next && saved.configured) void launch(next);
            }}
          />
        ) : view === "menu" ? (
          <CascadeMenu
            layout="columns"
            items={items}
            label="Main Menu"
            path={openPath}
            onPathChange={setPath}
            currentId={launching?.item.id ?? lastUsed}
            onActivate={onActivate}
          />
        ) : usage && usageItems.length === 0 ? (
          <p className={styles.empty}>No {view === "recent" ? "recent" : "frequent"} items</p>
        ) : (
          <CascadeMenu
            layout="columns"
            items={usageItems}
            label={view === "recent" ? "Recent" : "Frequent"}
            path={[]}
            onPathChange={() => undefined}
            currentId={launching?.item.id ?? null}
            onActivate={onActivate}
          />
        )}
      </AppScreen>
      {launching ? <LaunchTransition phase={launching.phase} label={launching.item.label} /> : null}
    </>
  );
}
