/** Mirrors backend/app/schemas/mass_edit.py. */

export type Selection = "all" | "select";
export type ExistingScreens = "keep" | "add_missing" | "add_and_update" | "overwrite";
export type SendMessage = "Yes - Always Send" | "No";

export interface RehabScreenMassEdit {
  patient_class_selection: Selection;
  patient_classes: string[];
  facility_selection: Selection;
  facilities: string[];
  hot_key: string;
  label: string;
  customer_defined_screen: string;
  send_message: SendMessage;
  workload_recipient_group: string;
  email_notification: boolean | null;
  existing_screens: ExistingScreens;
}

export interface MassEditEntry {
  mnemonic: string;
  name: string;
}

export interface MassEditResult {
  updated: MassEditEntry[];
  unchanged: MassEditEntry[];
}

/** A picked lookup row (patient class, facility, screen or recipient group). */
export interface PickedItem {
  id: string;
  mnemonic: string;
  name: string;
}

export const MASS_EDIT_ENDPOINT = "/api/abs-dictionary-mass-edit/patient-class/rehab-dxs-screen";
