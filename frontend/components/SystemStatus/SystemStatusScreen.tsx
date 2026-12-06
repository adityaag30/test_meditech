"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { Tabs } from "@/components/common/Tabs";
import { grouperKeys, type StatusFacility, type SystemStatusMain, type SystemStatusStatistics } from "@/components/GrouperRoutines/api";
import { fetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { MainTab } from "./MainTab";
import { StatisticsTab } from "./StatisticsTab";
import styles from "./SystemStatus.module.css";

const MAIN_MENU = "/test";
const DEFAULT_FACILITY = "MCCH";
type TabId = "main" | "statistics";

/** Abstracting System Status: read-only monitor of a facility's abstracting background jobs. */
export function SystemStatusScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const [facility, setFacility] = useState(DEFAULT_FACILITY);
  const [tab, setTab] = useState<TabId>("main");
  const { data: facilities } = useSWR<StatusFacility[] | undefined>(
    grouperKeys.statusFacilities(),
    fetcher<StatusFacility[]>,
  );
  const main = useSWR<SystemStatusMain | undefined>(
    tab === "main" ? grouperKeys.statusMain(facility) : null,
    fetcher<SystemStatusMain>,
  );
  const stats = useSWR<SystemStatusStatistics | undefined>(
    tab === "statistics" ? grouperKeys.statusStatistics(facility) : null,
    fetcher<SystemStatusStatistics>,
  );
  const active = tab === "main" ? main : stats;
  const loadingStats = tab === "statistics" && stats.isLoading;

  return (
    <AppScreen
      title={
        <>
          <b>Abstracting System Status</b> (EF2 TEST - TEST)&nbsp;&nbsp; Facility: <b>{facility}</b>
        </>
      }
      titleBar={{ closeHref: MAIN_MENU, userInitials: user?.initials }}
      hideContext
      hidePanel
      footer={{
        start: (
          <>
            <Button disabled={active.isValidating} onClick={() => void active.mutate()}>
              Refresh
            </Button>
            <p className={styles.status} role="status">
              {loadingStats ? `Importing Daily Statistics job data for Facility: ${facility}` : ""}
            </p>
          </>
        ),
        end: <Button onClick={() => router.push(MAIN_MENU)}>Close</Button>,
      }}
    >
      <div className={styles.workspace}>
        <div className={styles.top}>
          <div className={styles.facilities}>
            <p id="status-facility-label" className={styles.facilityHead}>
              Facility
            </p>
            <ul className={`${styles.facilityList} scroll-rail`} aria-labelledby="status-facility-label">
              {(facilities ?? []).map((f) => (
                <li key={f.mnemonic}>
                  <button
                    type="button"
                    className={styles.facility}
                    aria-current={f.mnemonic === facility ? "true" : undefined}
                    onClick={() => setFacility(f.mnemonic)}
                  >
                    {f.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.tabs}>
            <Tabs
              label="Abstracting System Status views"
              tabs={[
                { id: "main", label: "Main" },
                { id: "statistics", label: "Statistics" },
              ]}
              selected={tab}
              onSelect={(id) => setTab(id as TabId)}
              tabWidth={120}
            />
          </div>
        </div>
        {active.error ? (
          <p className={styles.error} role="alert">
            Job status could not be loaded.
          </p>
        ) : null}
        {tab === "main" ? <MainTab data={main.data} /> : <StatisticsTab data={stats.data} />}
      </div>
    </AppScreen>
  );
}
