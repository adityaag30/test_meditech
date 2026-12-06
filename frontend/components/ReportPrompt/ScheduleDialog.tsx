"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ActionPanel, type ActionItem } from "@/components/ActionPanel";
import { Button } from "@/components/common/Button";
import { LookupField } from "@/components/common/LookupField";
import { Modal } from "@/components/common/Modal";
import { DictionaryEntryLookup } from "./DictionaryEntryLookup";
import styles from "./ReportPrompt.module.css";

const DESTINATIONS = ["Preview", "Print", "Download", "Mail", "Archive"];

/** Read-only rows of the General Info tab, grouped as on screen; a leading "*" marks required. */
const GROUPS: string[][] = [
  ["*Active", "*Description"],
  ["Database", "MIS Date", "MIS Time"],
  ["Application Time"],
  ["Report Title", "Program"],
  ["*Audit Trail Purge Delay"],
];

export interface ScheduleDialogProps {
  open: boolean;
  onClose: () => void;
  /** A destination other than Schedule picked in the right column: back to Print Destination. */
  onDestination: () => void;
}

/** "Edit Report Schedule": the Schedule destination of Print Destination (General Info tab). */
export function ScheduleDialog({ open, onClose, onDestination }: ScheduleDialogProps) {
  const id = useId();
  const [mnemonic, setMnemonic] = useState("");
  const [lookup, setLookup] = useState(false);
  const mnemonicRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setMnemonic("");
  }, [open]);

  const panelItems: ActionItem[] = [
    ...DESTINATIONS.map((d) => ({ id: d.toLowerCase(), label: d, onSelect: onDestination })),
    { id: "fax", label: "Fax", disabled: true },
    { id: "schedule", label: "Schedule", selected: true },
    { id: "preferences", label: "Preferences", groupStart: true, disabled: true },
    { id: "refresh", label: "Refresh", disabled: true },
  ];

  return (
    <Modal
      open={open}
      title="Edit Report Schedule"
      // Esc in the Scheduled Reports Lookup closes only the lookup.
      onClose={() => {
        if (!lookup) onClose();
      }}
      initialFocusRef={mnemonicRef}
      width={990}
      height={627}
      panel={<ActionPanel items={panelItems} label="Destinations" align="center" />}
      footerStart={<Button disabled>View Report Criteria</Button>}
      footerEnd={
        <>
          <Button onClick={onClose}>Close</Button>
          <Button disabled>Save</Button>
        </>
      }
    >
      <div className={styles.schedule}>
        <div className={styles.tabs} role="tablist" aria-label="Schedule sections">
          <button type="button" role="tab" aria-selected="true" className={styles.tab}>
            General Info
          </button>
          <button type="button" role="tab" aria-selected="false" className={styles.tab} disabled>
            Run Date/Time
          </button>
          <button type="button" role="tab" aria-selected="false" className={styles.tab} disabled>
            Action
          </button>
        </div>
        <div className={`${styles.group} ${styles.scheduleGroup}`} role="tabpanel" aria-label="General Info">
          <label htmlFor={`${id}-mnemonic`} className={styles.label}>
            Mnemonic
          </label>
          <LookupField
            ref={mnemonicRef}
            id={`${id}-mnemonic`}
            className={styles.field}
            value={mnemonic}
            maxLength={40}
            lookupLabel="Look up scheduled report"
            onLookup={() => setLookup(true)}
            onChange={(e) => setMnemonic(e.target.value.toUpperCase())}
          />
        </div>
        {GROUPS.map((rows) => (
          <div key={rows[0]} className={`${styles.group} ${styles.scheduleGroup}`}>
            {rows.map((row) => {
              const required = row.startsWith("*");
              const label = required ? row.slice(1) : row;
              const fieldId = `${id}-${label.replace(/\W+/g, "-")}`;
              return (
                <ScheduleRow key={row} id={fieldId} label={label} required={required} />
              );
            })}
          </div>
        ))}
      </div>
      {lookup ? (
        <DictionaryEntryLookup
          slug="scheduled-report"
          title="Scheduled Reports Lookup"
          initialSearch={mnemonic}
          onClose={() => setLookup(false)}
          onConfirm={(mnemonics) => {
            setLookup(false);
            if (mnemonics[0]) setMnemonic(mnemonics[0]);
          }}
        />
      ) : null}
    </Modal>
  );
}

function ScheduleRow({ id, label, required }: { id: string; label: string; required: boolean }) {
  return (
    <>
      <label htmlFor={id} className={styles.label}>
        {required ? (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        ) : null}
        {label}
      </label>
      <input id={id} className={styles.text} value="" readOnly />
    </>
  );
}
