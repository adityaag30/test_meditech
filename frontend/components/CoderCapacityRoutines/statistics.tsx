import type { ActionItem } from "@/components/ActionPanel";
import styles from "./CoderCapacityRoutines.module.css";

/** Where the capacity routines return to (they are opened from the Statistical Desktop). */
export const STATISTICAL_DESKTOP = "/test/abstracting-statistical-desktop";

export const capacityRoutes = {
  coderCapacity: "/test/abs-coder-capacity",
  otherProductivity: "/test/other-productivity-statistics",
  recalculate: "/test/recalculate-capacity",
};

export type StatisticsView = "turnaround" | "other-productivity";

/**
 * Right-hand modes of the Statistical Desktop the capacity routines run inside. Only the views
 * the desktop offers from a routine are live; the others are drawn unavailable.
 */
export function statisticsActions(
  current: "coder-capacity" | "recalculate",
  from: StatisticsView,
  /** Leaving the routine through the menu asks first (the capacity editor's unsaved overrides). */
  navigate?: (href: string) => void,
): ActionItem[] {
  const capacityHref = from === "turnaround" ? capacityRoutes.coderCapacity : capacityRoutes.otherProductivity;
  // The capacity editor draws the desktop's current Yearly / Detail modes on light bars too.
  const modes = current === "coder-capacity";
  const go = (href: string): Pick<ActionItem, "href" | "onSelect"> => (navigate ? { onSelect: () => navigate(href) } : { href });
  return [
    { id: "daily", label: "Daily", disabled: true },
    { id: "monthly", label: "Monthly", disabled: true },
    { id: "yearly", label: "Yearly", selected: modes, ...go(STATISTICAL_DESKTOP) },
    { id: "summary", label: "Summary", disabled: true, groupStart: true },
    { id: "detail", label: "Detail", selected: modes, ...go(STATISTICAL_DESKTOP) },
    { id: "coding", label: "Coding", disabled: true, groupStart: true },
    { id: "productivity", label: "Productivity", disabled: true },
    {
      id: "coder-capacity",
      label: "Coder Capacity",
      href: capacityHref,
      selected: current === "coder-capacity",
      groupStart: true,
    },
    {
      id: "recalculate",
      label: "Recalculate Capacity",
      ...go(capacityRoutes.recalculate),
      selected: current === "recalculate",
    },
    { id: "preferences", label: "Preferences", disabled: true, groupStart: true },
  ];
}

/** Two-line caption of the green band: the statistics view and its year (or fiscal years). */
export function StatisticsBanner({ view }: { view: StatisticsView }) {
  const year = new Date().getFullYear();
  return (
    <p className={styles.banner}>
      <span>{view === "turnaround" ? "Turnaround" : "Other Productivity Statistics"}</span>
      <span>{view === "turnaround" ? String(year) : `${year - 1} - ${year}`}</span>
    </p>
  );
}
