"use client";

import { useId } from "react";
import { PickField, RadioBox } from "@/components/common/RoutineFields";
import type { ExistingScreens, PickedItem, SendMessage } from "./types";
import styles from "./MassEdit.module.css";

export const BODY_BUTTON = "Inpatient Rehab Diagnosis Data";

export interface RehabForm {
  hotKey: string;
  label: string;
  screen: PickedItem | null;
  sendMessage: SendMessage;
  recipientGroup: PickedItem | null;
  emailNotification: "" | "Yes" | "No";
  existing: ExistingScreens;
}

export const EMPTY_REHAB: RehabForm = {
  hotKey: "",
  label: "Rehab Dxs",
  screen: null,
  sendMessage: "Yes - Always Send",
  recipientGroup: null,
  emailNotification: "",
  existing: "keep",
};

export interface RehabOptionsProps {
  form: RehabForm;
  onChange: (form: RehabForm) => void;
  active: "screen" | "recipient" | null;
  onActive: (field: "screen" | "recipient" | null) => void;
  onPickScreen: () => void;
  onPickRecipient: () => void;
}

/** Add Inpatient Rehab Dxs Screen options: the body button, its screen and workload message settings. */
export function RehabOptions({ form, onChange, active, onActive, onPickScreen, onPickRecipient }: RehabOptionsProps) {
  const id = useId();
  const set = (patch: Partial<RehabForm>) => onChange({ ...form, ...patch });
  return (
    <>
      <section className={`${styles.panel} ${styles.buttonGrid}`} aria-label="Body button">
        <span className={styles.colHead} id={`${id}-button`}>
          Body Button
        </span>
        <label className={styles.colHead} htmlFor={`${id}-hotkey`}>
          Hot Key
        </label>
        <label className={styles.colHead} htmlFor={`${id}-label`}>
          <span aria-hidden="true">* </span>Label
        </label>
        <input className={`${styles.input} ${styles.readonlyCell}`} aria-labelledby={`${id}-button`} readOnly value={BODY_BUTTON} />
        <input
          id={`${id}-hotkey`}
          className={styles.input}
          maxLength={1}
          value={form.hotKey}
          onChange={(e) => set({ hotKey: e.target.value.replace(/[^A-Za-z0-9]/g, "") })}
          onBlur={() => set({ hotKey: form.hotKey.toUpperCase() })}
        />
        <input
          id={`${id}-label`}
          className={styles.input}
          maxLength={30}
          required
          aria-required="true"
          value={form.label}
          onChange={(e) => set({ label: e.target.value })}
        />
      </section>

      <div className={`${styles.panel} ${styles.screenRow}`}>
        <PickField
          label="Customer-Defined Screen"
          name="Customer-Defined Screen"
          value={form.screen?.name ?? ""}
          active={active === "screen"}
          onFocus={() => onActive("screen")}
          onPick={onPickScreen}
        />
      </div>

      <section className={`${styles.panel} ${styles.workload}`} aria-labelledby={`${id}-workload`}>
        <h3 id={`${id}-workload`} className={styles.blueTitle}>
          Workload Message Options
        </h3>
        <div className={styles.workloadGrid}>
          <label className={styles.fieldLabel} htmlFor={`${id}-send`}>
            Send Message When Edits Are Saved
          </label>
          <select
            id={`${id}-send`}
            className={styles.select}
            value={form.sendMessage}
            onChange={(e) => set({ sendMessage: e.target.value as SendMessage })}
          >
            <option value="Yes - Always Send">Yes - Always Send</option>
            <option value="No">No</option>
          </select>
          <PickField
            label="Workload Recipient Group"
            name="Workload Recipient Group"
            required={form.sendMessage !== "No"}
            value={form.recipientGroup?.name ?? ""}
            active={active === "recipient"}
            onFocus={() => onActive("recipient")}
            onPick={onPickRecipient}
          />
          <label className={styles.fieldLabel} htmlFor={`${id}-email`}>
            Email Notification
          </label>
          <select
            id={`${id}-email`}
            className={styles.select}
            value={form.emailNotification}
            onChange={(e) => set({ emailNotification: e.target.value as RehabForm["emailNotification"] })}
          >
            <option value="" />
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
        </div>
      </section>

      <section className={`${styles.panel} ${styles.existing}`} aria-labelledby={`${id}-existing`}>
        <h3 id={`${id}-existing`} className={styles.blueTitle}>
          For Existing Inpatient Rehab Dxs Screens
        </h3>
        <RadioBox
          ariaLabel="For Existing Inpatient Rehab Dxs Screens"
          name={`${id}-existing-radio`}
          value={form.existing}
          onChange={(v) => set({ existing: v })}
          options={[
            { value: "keep", label: "Keep existing settings" },
            { value: "add_missing", label: "Add missing settings only" },
            { value: "add_and_update", label: "Add and update existing settings" },
            { value: "overwrite", label: "Overwrite all settings" },
          ]}
          className={styles.existingRadios}
        />
      </section>
    </>
  );
}
