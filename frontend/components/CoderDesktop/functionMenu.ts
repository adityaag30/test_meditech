/**
 * The coder desktop's right-hand function menu (screen definition). Items with a `view` open that
 * sub-screen of the loaded account (`?view=<id>`); items without one are drawn disabled.
 * A later screen enables its item by adding the view id here and its component in AccountWorkspace.
 */

export type CoderView =
  | "summary"
  | "history"
  | "record-inquiry"
  | "reg-info"
  | "edit-abstract"
  | "check-abstract"
  | "projects"
  | "special-studies"
  | "abs-inquiries"
  | "edit-diagnoses"
  | "edit-hcpcs";

export interface FunctionMenuEntry {
  id: string;
  label: string;
  view?: CoderView;
  groupStart?: boolean;
}

export const DEFAULT_VIEW: CoderView = "summary";

export const PATIENT_FUNCTIONS: FunctionMenuEntry[] = [
  { id: "summary", label: "Summary", view: "summary", groupStart: true },
  { id: "edit-abstract", label: "Edit Abstract", view: "edit-abstract" },
  { id: "view-abstract", label: "View Abstract" },
  { id: "check-abstract", label: "Check Abstract", view: "check-abstract" },
  { id: "projects", label: "Projects", view: "projects" },
  { id: "special-studies", label: "Special Studies", view: "special-studies" },
  { id: "batch-finalize", label: "Batch Finalize" },
  { id: "batch-unfinalize", label: "Batch Unfinalize" },
  { id: "abs-inquiries", label: "ABS Inquiries", view: "abs-inquiries" },
  { id: "fix-event", label: "Fix Event" },
  { id: "forms", label: "Forms" },
  { id: "history", label: "History", view: "history" },
  { id: "record-inquiry", label: "Record Inquiry", view: "record-inquiry" },
  { id: "reg-info", label: "Reg Info", view: "reg-info" },
  { id: "charge-txns", label: "Charge Txns" },
  { id: "echart", label: "Echart", groupStart: true },
  { id: "emr", label: "EMR" },
  { id: "patient-accounting", label: "Patient Accounting" },
];

export const DESKTOP_FUNCTIONS: FunctionMenuEntry[] = [
  { id: "reports", label: "Reports", groupStart: true },
  { id: "addl-functions", label: "Addl Functions" },
  { id: "forms-management", label: "Forms Management" },
  { id: "preferences", label: "Preferences", groupStart: true },
];

/** Sub-screens opened from inside another one (Summary's Edit buttons), and the menu item they belong to. */
export const SUB_VIEWS: Partial<Record<CoderView, CoderView>> = {
  "edit-diagnoses": "summary",
  "edit-hcpcs": "summary",
};

/** The function-menu item shown selected for a view. */
export function menuView(view: CoderView | undefined): CoderView | undefined {
  return (view && SUB_VIEWS[view]) ?? view;
}

export function isCoderView(value: string | null): value is CoderView {
  return PATIENT_FUNCTIONS.some((f) => f.view === value) || (value !== null && value in SUB_VIEWS);
}
