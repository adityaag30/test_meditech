/**
 * Main Menu navigation tree (product navigation config) and its API keys / types.
 *
 * Each node's `id` is its stable item key: menu launches are recorded under it, and the
 * Recent / Frequent lists and the last-used highlight resolve back through it.
 */

import type { Facility } from "@/lib/dictionaries/api";

export interface MainMenuNode {
  id: string;
  label: string;
  /** App route of the routine the item opens. */
  route?: string;
  /** Dictionary screen slug; resolved to `/test/dictionaries/<slug>` when that screen is registered. */
  dictionary?: string;
  /** The dictionary screen opens in this mode (User Preferences opens straight into Edit). */
  dictionaryMode?: "edit";
  /** Submenu (the row draws a ▸ arrow). */
  items?: MainMenuNode[];
  /** True when the row has a submenu the product shows but whose contents are not available. */
  submenu?: boolean;
  /** Thin rule above the item. */
  dividerBefore?: boolean;
}

/** A node with its target resolved: `href` set when the routine can be opened. */
export interface ResolvedMenuNode {
  id: string;
  label: string;
  href?: string;
  items?: ResolvedMenuNode[];
  submenu?: boolean;
  dividerBefore?: boolean;
}

const dict = (id: string, label: string, slug: string, dividerBefore?: boolean): MainMenuNode => ({
  id,
  label,
  dictionary: slug,
  dividerBefore,
});

const CODING: MainMenuNode[] = [
  dict("coding-abstracting-code-edit", "Abstracting Code Edit", "code-edit"),
  dict("coding-apg", "Ambulatory Patient Grouping (APG)", "apg"),
  dict("coding-apg-mdc", "Ambulatory Patient Grouping Major Diagnostic Category", "apg-mdc"),
  dict("coding-apc", "Ambulatory Payment Classification (APC)", "apc"),
  dict("coding-asc-group", "Ambulatory Surgical Center Group (ASC)", "asc-group"),
  dict("coding-apc-version", "APC Version", "apc-version"),
  dict("coding-apg-version", "APG Version", "apg-version"),
  dict("coding-drg-cmg", "Diagnostic Related/Case Mix Group (DRG/CMG)", "drg"),
  dict("coding-drg-cost-weight-los", "DRG Cost Weight and LOS", "drg-cost-weight-los"),
  dict("coding-drg-reimbursement-rate", "DRG Reimbursement Rate", "drg-reimbursement-rate"),
  { id: "coding-gems", label: "General Equivalency Mapping (GEMs)", route: "/test/general-equivalency-mappings" },
  dict("coding-grouper", "Grouper", "grouper"),
  dict("coding-grouper-version", "Grouper Version", "grouper-version"),
  dict("coding-hcpcs-cpt", "HCPCS/CPT", "hcpcs-cpt"),
  dict("coding-hcpcs-cpt-modifier", "HCPCS/CPT Modifier", "hcpcs-cpt-modifier"),
  dict("coding-hcpcs-cpt-version", "HCPCS/CPT Version", "hcpcs-cpt-version"),
  dict("coding-icd-diagnosis", "ICD Diagnosis", "icd-diagnosis"),
  dict("coding-icd-diagnosis-classification", "ICD Diagnosis Classification", "icd-diagnosis-classification"),
  dict("coding-icd-diagnosis-source", "ICD Diagnosis Source", "diagnosis-source"),
  dict("coding-icd-procedure", "ICD Procedure/Intervention", "icd-procedure"),
  dict("coding-mdc", "Major Diagnostic/Clinical Category (MDC/MCC)", "major-diagnostic-category"),
  dict("coding-msa-cbsa", "MSA/CBSA Code", "msa-cbsa"),
  dict("coding-non-cms-drg", "Non-CMS Diagnostic Related Group", "non-cms-drg"),
  {
    id: "coding-risk-adjustment-models",
    label: "Risk Adjustment Models",
    items: [
      dict("risk-rxhcc", "Drug Hierarchical Condition Category (RxHCC)", "rxhcc"),
      dict("risk-hcc-rxhcc-version", "HCC/RxHCC Version", "hcc-rxhcc-version"),
      dict("risk-hcc", "Hierarchical Condition Category (CMS-HCC)", "hcc"),
      dict("risk-icd-hcc-mapping", "ICD Dx Mapping to Hierarchical Condition Category", "icd-hcc-mapping"),
    ],
  },
];

const ABS_DICTIONARIES: MainMenuNode[] = [
  { id: "abs-parameters", label: "Parameters", route: "/test/abs-parameters" },
  { id: "abs-toolbox-parameters", label: "Toolbox Parameters", route: "/test/abs-toolbox-parameters" },
  dict("dict-access", "Access", "access", true),
  dict("dict-apgar-score", "APGAR Score", "apgar-score"),
  dict("dict-check", "Check", "check"),
  dict("dict-claim-data-set", "Claim Data Set", "claim-data-set"),
  dict("dict-coder-capacity", "Coder Capacity", "coder-capacity"),
  { id: "dict-coding", label: "Coding", items: CODING },
  dict("dict-color-scheme", "Color Scheme", "color-scheme"),
  dict("dict-custom-output", "Custom Output", "custom-output"),
  dict("dict-field-map-type", "Field Map Type", "field-map-type"),
  dict("dict-field-map", "Field Map", "field-map"),
  dict("dict-file-format", "File Format", "file-format"),
  dict("dict-form", "Form", "form"),
  dict("dict-hold-reason", "Hold Reason", "hold-reason"),
  dict("dict-patient-class", "Patient Class", "patient-class"),
  dict("dict-patient-list-format", "Patient List Format", "patient-list-format"),
  dict("dict-product-line", "Product Line", "product-line"),
  dict("dict-product-line-rule", "Product Line Rule", "product-line-rule"),
  dict("dict-program", "Program", "program"),
  dict("dict-project", "Project", "project"),
  dict("dict-readmission", "Readmission", "readmission"),
  dict("dict-referral-source", "Referral Source", "referral-source"),
  dict("dict-special-study", "Special Study", "special-study"),
  dict("dict-submission-schedule", "Submission Schedule", "submission-schedule"),
  { ...dict("dict-user-preferences", "User Preferences", "user-preferences"), dictionaryMode: "edit" },
  dict("dict-worklist-group", "Worklist Group", "worklist-group"),
  dict("dict-worklist", "Worklist", "worklist"),
];

const GROUPER_VERSION_UPDATE: MainMenuNode[] = [
  { id: "gvu-load-annual-drg-update", label: "Load Annual DRG Update", route: "/test/load-abs-drg-update-file" },
  { id: "gvu-grouper-load-status", label: "Grouper Load Status", route: "/test/grouper-load-status" },
  { id: "gvu-test-case-grouper", label: "Test Case Grouper", route: "/test/enter-edit-test-patient-data" },
  dict("gvu-drg-cost-weight-los", "DRG Cost Weight and LOS Dictionary", "drg-cost-weight-los", true),
  dict("gvu-grouper-version", "Grouper Version Dictionary", "grouper-version"),
  dict("gvu-drg-reimbursement-rate", "DRG Reimbursement Rate Dictionary", "drg-reimbursement-rate"),
  dict("gvu-icd-diagnosis", "ICD Diagnosis Dictionary", "icd-diagnosis"),
  dict("gvu-icd-procedure", "ICD Procedure/Intervention Dictionary", "icd-procedure"),
  dict("gvu-non-cms-drg", "Non-CMS DRG Dictionary", "non-cms-drg"),
  {
    id: "gvu-view-cc-exclusion",
    label: "View Complication/Comorbidity Exclusion",
    route: "/test/view-complication-comorbidity-exclusion",
  },
  { id: "gvu-list-cc-exclusion", label: "List Complication/Comorbidity Exclusion Table" },
];

const ABSTRACTING: MainMenuNode[] = [
  { id: "abstracting-coder-desktop", label: "Abstracting Coder Desktop", route: "/test/abstracting-coder-desktop" },
  {
    id: "submission-management-desktop",
    label: "Submission Management Desktop",
    route: "/test/submission-management-desktop",
  },
  { id: "statistical-desktop", label: "Statistical Desktop", route: "/test/abstracting-statistical-desktop" },
  { id: "grouper-version-update", label: "Grouper Version Update", items: GROUPER_VERSION_UPDATE },
  {
    id: "other-vendor-encoder",
    label: "Other Vendor Encoder",
    items: [
      {
        id: "other-vendor-encoder-parameters",
        label: "Other Vendor Encoder Parameters",
        route: "/test/other-vendor-encoder-parameters",
      },
    ],
  },
  { id: "abs-dictionaries", label: "Dictionaries", items: ABS_DICTIONARIES },
  { id: "abs-conversion-desktop", label: "ABS Conversion Desktop", route: "/test/abs-conversion-desktop" },
  {
    id: "abs-system-management",
    label: "System Management",
    items: [
      { id: "abs-system-status", label: "System Status", route: "/test/abstracting-system-status" },
      { id: "abs-purge-submission-status", label: "Purge Submission Status" },
      {
        id: "abs-dictionary-mass-edit",
        label: "Dictionary Mass Edit",
        route: "/test/abs-dictionary-mass-edit-routine",
      },
    ],
  },
];

const HIM: MainMenuNode[] = [
  { id: "him-mpi-desktop", label: "MPI Desktop" },
  { id: "him-incomplete-records-desktop", label: "Incomplete Records Desktop" },
  { id: "him-record-locator-desktop", label: "Record Locator Desktop", route: "/test/record-locator-desktop" },
  { id: "him-release-of-information-desktop", label: "Release of Information Desktop" },
  { id: "him-subscriber-guarantor-desktop", label: "Subscriber/Guarantor Desktop" },
  { id: "him-analyst-desktop", label: "Analyst Desktop" },
  { id: "him-echart-desktop", label: "Echart Desktop" },
  { id: "him-reports", label: "Reports", submenu: true, dividerBefore: true },
  { id: "him-system-management", label: "System Management", submenu: true },
  { id: "him-dictionaries", label: "Dictionaries", submenu: true },
];

const MRM_AUDIT: MainMenuNode[] = [
  {
    id: "mrm-edited-removed-forms",
    label: "Edited and Removed Forms",
    route: "/test/edited-and-removed-forms-audit-report",
  },
  { id: "mrm-activity-log", label: "Activity Log", route: "/test/activity-log" },
  { id: "mrm-activity-log-by-account", label: "Activity Log by Account", route: "/test/activity-log-by-account" },
  { id: "mrm-folder-user", label: "Folder/User", route: "/test/folder-user-report" },
  { id: "mrm-current-scan-status", label: "Current Scan Status", route: "/test/current-scan-status" },
  {
    id: "mrm-transfer-to-storage",
    label: "Transfer to MRM Storage",
    route: "/test/transfer-to-permanent-storage-report",
  },
];

const MRM_SYSTEM_MANAGEMENT: MainMenuNode[] = [
  { id: "mrm-view-locks", label: "View Locks" },
  { id: "mrm-view-background-jobs", label: "View Background Jobs", submenu: true },
  { id: "mrm-view-midnight-run-status", label: "View Midnight Run Status" },
  { id: "mrm-enter-edit-chart-job-data", label: "Enter/Edit Chart Job Data" },
  {
    id: "mrm-chart-document-error-report",
    label: "Chart Document Error Report",
    route: "/test/chart-document-error-report",
  },
  { id: "mrm-audit-trails-reports", label: "Audit Trails and Reports", items: MRM_AUDIT },
  { id: "mrm-view-parameters", label: "View Parameters" },
  {
    id: "mrm-list-parameters",
    label: "List Parameters",
    route: "/test/list-medical-records-management-parameters",
  },
];

export const MAIN_MENU: MainMenuNode[] = [
  { id: "clinical", label: "Clinical", submenu: true },
  {
    id: "administrative",
    label: "Administrative",
    items: [
      { id: "abstracting-case-mix", label: "Abstracting/Case Mix", items: ABSTRACTING },
      { id: "health-information-management", label: "Health Information Management", items: HIM },
      {
        id: "medical-records-management",
        label: "Medical Records Management",
        items: [{ id: "mrm-system-management", label: "System Management", items: MRM_SYSTEM_MANAGEMENT }],
      },
      { id: "registration", label: "Registration", submenu: true },
    ],
  },
  { id: "ancillary", label: "Ancillary", submenu: true },
  { id: "info-systems", label: "Info Systems", submenu: true },
  { id: "emulate-person", label: "Emulate Person" },
];

/** Resolves every node's target; `isDictionary(slug)` tells whether that dictionary screen exists. */
export function resolveMenu(nodes: MainMenuNode[], isDictionary: (slug: string) => boolean): ResolvedMenuNode[] {
  return nodes.map((n) => {
    const query = n.dictionaryMode ? `?mode=${n.dictionaryMode}` : "";
    const href =
      n.route ?? (n.dictionary && isDictionary(n.dictionary) ? `/test/dictionaries/${n.dictionary}${query}` : undefined);
    return {
      id: n.id,
      label: n.label,
      href,
      items: n.items ? resolveMenu(n.items, isDictionary) : undefined,
      submenu: n.submenu,
      dividerBefore: n.dividerBefore,
    };
  });
}

/** Ids from the root to the node with `id` (inclusive), or null when absent. */
export function findMenuPath(nodes: ResolvedMenuNode[], id: string): ResolvedMenuNode[] | null {
  for (const n of nodes) {
    if (n.id === id) return [n];
    if (n.items) {
      const sub = findMenuPath(n.items, id);
      if (sub) return [n, ...sub];
    }
  }
  return null;
}

/** API keys of the Main Menu. */
export const mainMenuKeys = {
  launches: () => "/api/menu/launches",
  recent: (limit = 10) => `/api/menu/launches/recent?limit=${limit}`,
  frequent: (limit = 10) => `/api/menu/launches/frequent?limit=${limit}`,
  sessionContext: () => "/api/session-context",
  himDepartments: (search: string, sort: string) =>
    `/api/him-departments?${new URLSearchParams({ search, sort }).toString()}`,
};

/** Mirrors `MenuUsageItem` / `MenuUsageList`. */
export interface MenuUsageItem {
  item_key: string;
  launch_count: number;
  last_launched_at: string;
}

export interface MenuUsageList {
  items: MenuUsageItem[];
  window: number;
}

/** Mirrors `MenuLaunchOut`. */
export interface MenuLaunch {
  id: number;
  item_key: string;
  launched_at: string;
}

/** Mirrors `HimDepartmentOut`. */
export interface HimDepartment {
  id: number;
  mnemonic: string;
  name: string;
  active: boolean;
}

export const TIME_ZONES = [
  "Eastern - US & Canada",
  "Central - US & Canada",
  "Mountain - US & Canada",
  "Pacific - US & Canada",
] as const;

export type TimeZone = (typeof TIME_ZONES)[number];

/** Mirrors `SessionContextOut`. */
export interface SessionContext {
  configured: boolean;
  facility: Facility | null;
  him_department: HimDepartment | null;
  time_zone: TimeZone;
  updated_at: string | null;
}
