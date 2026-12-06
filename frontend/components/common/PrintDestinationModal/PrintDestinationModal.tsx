"use client";

import { useEffect, useId, useState } from "react";
import { ActionPanel, type ActionItem } from "@/components/ActionPanel";
import { Button } from "@/components/common/Button";
import { FieldGrid, FieldText } from "@/components/common/FieldGrid";
import { Modal } from "@/components/common/Modal";
import type { PrintDestination } from "@/lib/dictionaries/api";
import styles from "./PrintDestinationModal.module.css";

const DESTINATIONS: PrintDestination[] = ["Preview", "Print", "Download", "Mail", "Archive"];
/** Description of each destination's default device. */
const DESCRIPTIONS: Record<PrintDestination, string> = {
  Preview: "Document Manager Preview",
  Print: "",
  Download: "",
  Mail: "",
  Archive: "",
};

export interface PrintDestinationChoice {
  destination: PrintDestination;
  copies: number;
}

export interface PrintDestinationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (choice: PrintDestinationChoice) => void;
  busy?: boolean;
  /** Makes "Schedule" open the report schedule (report prompts); implies `variant="report"`. */
  onSchedule?: () => void;
  /**
   * `report`: the report-prompt form of the dialog (facility-cocknamb 00:06:21) — "Printer:" style
   * labels and "Fax" (faded) / "Schedule" after Archive. `dictionary` (default): no colons, no Fax /
   * Schedule (apgar-score / view-complication-comorbidity-exclusion frames).
   */
  variant?: "dictionary" | "report";
}

/** "Print Destination" dialog opened by OK on every report screen. */
export function PrintDestinationModal({
  open,
  onClose,
  onConfirm,
  busy = false,
  onSchedule,
  variant,
}: PrintDestinationModalProps) {
  const report = variant === "report" || Boolean(onSchedule);
  const colon = report ? ":" : "";
  const copiesId = useId();
  const [destination, setDestination] = useState<PrintDestination>("Preview");
  const [copies, setCopies] = useState("1");

  useEffect(() => {
    if (open) {
      setDestination("Preview");
      setCopies("1");
    }
  }, [open]);

  const copiesNumber = Number(copies);
  const copiesValid = Number.isInteger(copiesNumber) && copiesNumber >= 1 && copiesNumber <= 99;

  const panelItems: ActionItem[] = [
    ...DESTINATIONS.map((d) => ({
      id: d.toLowerCase(),
      label: d,
      selected: destination === d,
      onSelect: () => setDestination(d),
    })),
    ...(report
      ? [
          { id: "fax", label: "Fax", disabled: true },
          onSchedule
            ? { id: "schedule", label: "Schedule", onSelect: onSchedule }
            : { id: "schedule", label: "Schedule", inactive: true },
        ]
      : []),
    { id: "preferences", label: "Preferences", groupStart: true, inactive: true },
    { id: "refresh", label: "Refresh", inactive: true },
  ];

  return (
    <Modal
      open={open}
      title="Print Destination"
      onClose={onClose}
      width={856}
      height={627}
      panel={<ActionPanel items={panelItems} label="Destinations" align="center" />}
      footerEnd={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button disabled={busy || !copiesValid} onClick={() => onConfirm({ destination, copies: copiesNumber })}>
            OK
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <FieldGrid
          mode="edit"
          labelWidth="210px"
          valueWidth="minmax(0, 236px)"
          className={styles.grid}
          rows={[
            {
              id: "printer",
              label: `Printer${colon}`,
              value: <FieldText>{destination}</FieldText>,
            },
            {
              id: "description",
              label: `Description${colon}`,
              value: <FieldText>{DESCRIPTIONS[destination]}</FieldText>,
            },
            {
              id: "copies",
              label: `Copies${colon}`,
              htmlFor: copiesId,
              value: (
                <input
                  id={copiesId}
                  className={styles.copies}
                  inputMode="numeric"
                  value={copies}
                  aria-invalid={!copiesValid}
                  onChange={(e) => setCopies(e.target.value.replace(/\D/g, "").slice(0, 2))}
                />
              ),
            },
          ]}
        />
      </div>
    </Modal>
  );
}
