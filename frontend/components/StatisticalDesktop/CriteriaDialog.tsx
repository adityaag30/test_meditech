"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { formatDateOnly, parseShortDate } from "@/lib/formatDate";
import type { StatisticsCriteria, StatPeriod } from "./types";
import styles from "./StatisticalDesktop.module.css";

export interface CriteriaDialogProps {
  open: boolean;
  criteria: StatisticsCriteria | undefined;
  onClose: () => void;
  onSave: (body: { from_date: string; thru_date: string; period: StatPeriod }) => void;
}

/** Criteria: the From / Thru registration dates the desktop counts. */
export function CriteriaDialog({ open, criteria, onClose, onSave }: CriteriaDialogProps) {
  const id = useId();
  const [from, setFrom] = useState("");
  const [thru, setThru] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (open && criteria) {
      setFrom(formatDateOnly(criteria.from_date));
      setThru(formatDateOnly(criteria.thru_date));
      setError("");
    }
  }, [open, criteria]);

  const ok = () => {
    const f = parseShortDate(from);
    const t = parseShortDate(thru);
    if (!f || !t) {
      setError("Enter dates as MM/DD/YY.");
      return;
    }
    onSave({ from_date: f, thru_date: t, period: criteria?.period ?? "Daily" });
  };

  return (
    <Modal
      open={open}
      title="Criteria"
      onClose={onClose}
      width={420}
      footerEnd={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={ok}>OK</Button>
        </>
      }
    >
      <div className={styles.criteria}>
        <label htmlFor={`${id}-from`}>From Date</label>
        <input
          id={`${id}-from`}
          className={styles.input}
          value={from}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-err`}
          onChange={(e) => setFrom(e.target.value)}
        />
        <label htmlFor={`${id}-thru`}>Thru Date</label>
        <input
          id={`${id}-thru`}
          className={styles.input}
          value={thru}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-err`}
          onChange={(e) => setThru(e.target.value)}
        />
        <p id={`${id}-err`} className={styles.error} role="alert">
          {error}
        </p>
      </div>
    </Modal>
  );
}
