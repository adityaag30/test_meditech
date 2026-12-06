"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { LookupModal } from "@/components/common/LookupModal";
import { errorLines } from "@/components/Dictionary/errors";
import { dictionaryKeys, type EntrySummary } from "@/lib/dictionaries/api";
import { mutationFetcher } from "@/lib/fetcher";
import { formatDateOnly } from "@/lib/formatDate";
import { GridScrollFrame } from "@/components/CoderDesktop";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { STATISTICAL_DESKTOP, StatisticsBanner, capacityRoutes, statisticsActions } from "./statistics";
import type { CapacityRecalculationPage, RecalculationRequest } from "./types";
import styles from "./CoderCapacityRoutines.module.css";

interface CoderRow {
  id: string;
  mnemonic: string;
  name: string;
}

type Field = "begin" | "end" | number;

const VISIBLE_ROWS = 3;

/** Recalculate Capacity: Begin / End Date and the coders whose capacity is recalculated. */
export function RecalculateCapacityScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const { mutate } = useSWRConfig();
  const [begin, setBegin] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [coders, setCoders] = useState<CoderRow[]>([]);
  const [active, setActive] = useState<Field>("begin");
  const [picking, setPicking] = useState<"begin" | "end" | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [running, setRunning] = useState(false);

  const onOk = async () => {
    const missing = [!begin && "Begin Date", !end && "End Date", !coders.length && "Coder"].filter(
      (f): f is string => Boolean(f),
    );
    if (missing.length) {
      setErrors([
        missing.length === 1 ? "A field needs to be filled in." : `${missing.length} fields need to be filled in.`,
        ...missing.map((f) => `${f} on Recalculate Capacity`),
      ]);
      return;
    }
    const body: RecalculationRequest = { begin_date: begin ?? "", end_date: end ?? "", coders: coders.map((c) => c.mnemonic) };
    setRunning(true);
    try {
      await mutationFetcher<CapacityRecalculationPage>("/api/coder-capacity/recalculations", { arg: { ...body } });
      await mutate((key) => typeof key === "string" && key.startsWith("/api/coder-capacity/recalculations"));
      router.push(capacityRoutes.otherProductivity);
    } catch (err) {
      setErrors(errorLines(err));
    } finally {
      setRunning(false);
    }
  };

  const dateField = (which: "begin" | "end", label: string, value: string | null) => (
    <div className={styles.formRow}>
      <span className={styles.formLabel} id={`recalc-${which}-label`}>
        <span aria-hidden="true">* </span>
        {label}
      </span>
      <button
        type="button"
        className={`${styles.fieldButton} ${active === which ? styles.active : ""}`}
        aria-labelledby={`recalc-${which}-label`}
        aria-describedby={value ? `recalc-${which}-value` : undefined}
        onClick={() => {
          setActive(which);
          setPicking(which);
        }}
      >
        <span id={`recalc-${which}-value`}>{value ? formatDateOnly(value) : ""}</span>
        {active === which ? <span className={styles.arrow} aria-hidden="true" /> : null}
      </button>
    </div>
  );

  const rows = Math.max(VISIBLE_ROWS, coders.length + 1);
  return (
    <AppScreen
      title={
        <>
          <b>Recalculate Capacity</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ onClose: () => router.push(STATISTICAL_DESKTOP), userInitials: user?.initials }}
      showClock={false}
      context={{ children: <StatisticsBanner view="other-productivity" /> }}
      actions={statisticsActions("recalculate", "other-productivity")}
      actionsLabel="Statistical Desktop views"
      panelWidth={190}
      footer={{
        end: (
          <>
            <Button onClick={() => router.push(STATISTICAL_DESKTOP)}>Cancel</Button>
            <Button onClick={onOk} disabled={running}>
              OK
            </Button>
          </>
        ),
      }}
    >
      <div className={styles.recalc}>
        <section className={`${styles.frame} ${styles.dateForm}`} aria-label="Date range">
          {dateField("begin", "Begin Date", begin)}
          {dateField("end", "End Date", end)}
        </section>
        <section className={`${styles.frame} ${styles.coderFrame}`} aria-labelledby="recalc-coder-title">
          <p id="recalc-coder-title" className={styles.listTitle}>
            Coder
          </p>
          <GridScrollFrame maxHeight={`${VISIBLE_ROWS * 23 + 1}px`}>
            <ul className={styles.coderList}>
              {Array.from({ length: rows }, (_, i) => {
                const coder = coders[i];
                const isActive = active === i;
                return (
                  <li key={coder?.id ?? `empty-${i}`} className={isActive ? styles.active : undefined}>
                    {i <= coders.length ? (
                      <button
                        type="button"
                        className={styles.rowButton}
                        aria-label={coder ? `Coder ${coder.name}` : "Coder, add from ABS Coder Lookup"}
                        onFocus={() => setActive(i)}
                        onClick={() => {
                          setActive(i);
                          setLookupOpen(true);
                        }}
                      >
                        <span>{coder?.name ?? ""}</span>
                        {isActive ? <span className={styles.arrow} aria-hidden="true" /> : null}
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </GridScrollFrame>
          {typeof active === "number" ? (
            <div className={styles.rowTools}>
              <button type="button" className={styles.rowTool} aria-label="Insert coder row" onClick={() => setLookupOpen(true)}>
                +
              </button>
              <button
                type="button"
                className={styles.rowTool}
                aria-label="Delete coder row"
                disabled={!coders[active]}
                onClick={() => setCoders((list) => list.filter((_, i) => i !== active))}
              >
                ×
              </button>
            </div>
          ) : null}
        </section>
      </div>

      <DateModal
        open={picking !== null}
        value={picking === "begin" ? begin : end}
        minDate={picking === "end" ? begin : null}
        onClose={() => setPicking(null)}
        onConfirm={(iso) => {
          if (picking === "begin") {
            setBegin(iso);
            setActive("end");
          } else {
            setEnd(iso);
            setActive(0);
          }
          setPicking(null);
        }}
      />
      <LookupModal<CoderRow, EntrySummary>
        open={lookupOpen}
        title="ABS Coder Lookup"
        onClose={() => setLookupOpen(false)}
        multiple
        defaultSort="mnemonic"
        sortOptions={["mnemonic", "name"]}
        initialSelected={coders}
        buildKey={({ search, sort, cursor }) =>
          dictionaryKeys.entries("coder-capacity", { search, sort, status: "active", cursor, limit: 20 })
        }
        transform={(e: EntrySummary) => ({ id: e.mnemonic, mnemonic: e.mnemonic, name: e.name })}
        columns={[
          { key: "mnemonic", label: "Mnemonic", width: "160px" },
          { key: "name", label: "Name", width: "minmax(0, 1fr)" },
        ]}
        getId={(r) => r.id}
        onConfirm={(picked) => {
          setCoders(picked);
          setLookupOpen(false);
          setActive(Math.min(picked.length, rows - 1));
        }}
      />
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
    </AppScreen>
  );
}
