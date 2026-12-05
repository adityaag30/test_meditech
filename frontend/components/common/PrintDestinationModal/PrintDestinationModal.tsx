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
  /** Adds "Fax" (not offered) and "Schedule", which calls this (report prompts). */
  onSchedule?: () => void;
}

/** "Print Destination" dialog opened by OK on every report screen. */
export function PrintDestinationModal({
  open,
  onClose,
  onConfirm,
  busy = false,
  onSchedule,
}: PrintDestinationModalProps) {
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
    ...(onSchedule
      ? [
          { id: "fax", label: "Fax", disabled: true },
          { id: "schedule", label: "Schedule", onSelect: onSchedule },
        ]
      : []),
    { id: "preferences", label: "Preferences", groupStart: true, disabled: true },
    { id: "refresh", label: "Refresh", disabled: true },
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
              label: "Printer",
              value: <FieldText>{destination}</FieldText>,
            },
            {
              id: "description",
              label: "Description",
              value: <FieldText>{DESCRIPTIONS[destination]}</FieldText>,
            },
            {
              id: "copies",
              label: "Copies",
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
