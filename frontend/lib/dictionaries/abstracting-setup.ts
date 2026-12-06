/**
 * Abstracting setup dictionaries: Patient Class, Patient List Format, Product Line, Product Line Rule,
 * Program and Project. Widths are CSS px at 1920 (s2 frames × 1.05).
 */
import { codeHistory, compactReport, pairedReport, standardDefinition, standardGroup, standardLookup } from "./common";
import type { DictionaryDefinition, FieldDef, FieldGroupDef, LookupDef, RecordGridDef, TabFormDef } from "./types";

const text = (key: string, label: string): FieldDef => ({ key, label });
const yesNo = (key: string, label: string): FieldDef => ({ key, label, kind: "yesno" });
const identity = standardGroup.fields.filter((f) => f.key !== "source");

/** Lookup that opens on Name / Active and moves Name first when sorted by it. */
const nameLookup: LookupDef = {
  ...standardLookup,
  nameColumns: ["name", "active", "mnemonic"],
  nameColumnWidths: { name: "300px", active: "58px", mnemonic: "112px" },
  defaultSort: "name",
  defaultStatus: "active",
};

// --- Patient Class -----------------------------------------------------------------------------

/** Facility / Active rows of the patient class, at the top of every tab. */
const facilityActive = (maxWidth: number): RecordGridDef => ({
  attribute: "facilities",
  columns: [
    { label: "Facility", width: 515 },
    { label: "Active", width: 56 },
  ],
  rows: 3,
  maxWidth,
  selectable: true,
  gap: 0,
});

const block = (
  id: string,
  labelWidth: number,
  valueWidth: number,
  fields: FieldDef[],
  extra: Partial<FieldGroupDef> = {},
) => ({
  id,
  labelWidth,
  valueWidth,
  fields,
  ...extra,
});

const listGrid = (attribute: string, label: string, extra: Partial<RecordGridDef> = {}): RecordGridDef => ({
  attribute,
  columns: [{ label, width: 1 }],
  rows: 6,
  gap: 0,
  ...extra,
});

/** A tab whose blocks and grids follow the Facility grid in the given order. */
function facilityForm(
  formWidth: number,
  gridWidth: number,
  form: Omit<TabFormDef, "panels" | "formWidth">,
  order: string[][],
): TabFormDef {
  return {
    formWidth,
    groups: form.groups,
    grids: [facilityActive(gridWidth), ...(form.grids ?? [])],
    panels: order.map((items, i) => ({
      items: i === 0 ? ["grid:facilities", ...items] : items,
      unframed: true,
      row: i > 0 && items.length > 1,
    })),
  };
}

const DX_SOURCES = [
  "ABS Conv",
  "AOM",
  "EDM",
  "OM",
  "ADT",
  "ARM",
  "EmrClinDoc",
  "RAD",
  "AMB",
  "CHG FWD",
  "EmrPatRegistry",
  "REG",
  "AMBRC",
  "CWS",
  "LAB",
  "SUR",
];

const mapCriteria = facilityForm(
  950,
  615,
  {
    groups: [
      block("restricted", 330, 180, [yesNo("restricted_abstract_pa", "Restricted Abstract for Patient Accounting")], {
        indent: 25,
      }),
    ],
    grids: [
      listGrid("registration_types", "Registration Type", {
        maxWidth: 470,
        indent: 22,
        currentFirst: true,
      }),
      listGrid("abs_fin_class_primary", "ABS Financial Class - Primary"),
      listGrid("abs_fin_class_non_primary", "ABS Financial Class - Non Primary"),
      listGrid("all_clients", "All Clients"),
      listGrid("all_locations", "All Locations"),
    ],
  },
  [
    ["restricted", "grid:registration_types"],
    ["grid:abs_fin_class_primary", "grid:abs_fin_class_non_primary"],
    ["grid:all_clients", "grid:all_locations"],
  ],
);

const generalInfo1 = facilityForm(
  840,
  615,
  {
    groups: [
      block(
        "gi1",
        280,
        355,
        [
          yesNo("unfinalize_late_charges", "Unfinalize for Late Charges"),
          text("ignore_alt_code_edits_before", "Ignore Alt Code Edits Before"),
          yesNo("get_episode_data_from_sur", "Get Episode Data from SUR"),
          text("default_admit_priority", "Default Admit Priority"),
          text("dft_out_disch_disposition", "Dft Out Disch Disposition"),
          yesNo("dft_out_disch_date_from_reg", "Dft Out Disch Date From Reg Date"),
          text("default_abs_status", "Default ABS Status Upon REG/ADM"),
          yesNo("store_dft_query_values", "Store Dft Query Values Upon Reg"),
          yesNo("display_poa", "Display POA"),
          yesNo("present_on_registration_date", "Present on Registration Date"),
          yesNo("default_poa_yes", "Default POA Value to Yes"),
          yesNo("display_consult_from_reg", "Display Consult from REG"),
          yesNo("default_med_nec_codes", "Default Med Nec Codes to Dx block"),
          yesNo("add_charge_forwarding_dx", "Add Charge Forwarding Diagnoses"),
        ],
        { indent: 22 },
      ),
      block(
        "rfv",
        630,
        180,
        [
          yesNo("display_rfv_dx_block", "Display Reason for Visit Dx block"),
          yesNo("filter_rfv_by_dx_source", "Filter Reason for Visit Dx Codes by Dx Source"),
        ],
        { title: "Reason for Visit Dx Block Settings", gap: 12 },
      ),
      block(
        "exclude",
        440,
        0,
        DX_SOURCES.map((label) => ({ key: `dx_source:${label}`, label })),
        {
          variant: "checklist",
          title: "Exclude Dx Source From Display and OV",
          titleKey: "exclude_dx_source",
          listAttribute: "excluded_dx_sources",
          columns: 4,
          indent: 8,
        },
      ),
      block("rfv_codes", 630, 180, [yesNo("default_rfv_codes_to_dx", "Default Reason for Visit Codes to Dx block")]),
      block(
        "surgeon",
        400,
        270,
        [
          yesNo("surgeon_from_attending", "From Attending Provider into Principal Procedure"),
          yesNo("surgeon_from_first_procedure", "From First Procedure to all Subsequent Procedures"),
        ],
        {
          title: "Default Surgeon (Applies to both the ICD and HCPCS/CPT Scrns)",
          gap: 12,
        },
      ),
      block("final", 130, 360, [text("special_studies", "Special Studies")], {
        title: "Allow Edits on Final Abstract",
        gap: 12,
      }),
    ],
    grids: [listGrid("projects", "Project", { rows: 3, maxWidth: 650 })],
  },
  [["gi1", "rfv", "exclude", "rfv_codes", "surgeon", "final", "grid:projects"]],
);

const generalInfo2 = facilityForm(
  820,
  615,
  {
    groups: [
      block("code_version", 185, 190, [text("code_version_based_on", "Code Version Based on")], { indent: 25 }),
      block(
        "ov",
        260,
        445,
        [
          text("ov_order_procedure_screen", "OV Order for Procedure Screen"),
          yesNo("allow_charge_code_edits", "Allow Charge Code Edits"),
          yesNo("use_units_of_service", "Use Units of Service"),
          yesNo("send_revenue_only_codes", "Send Revenue Only Codes to OV"),
        ],
        { indent: 45 },
      ),
      block(
        "grouping",
        320,
        445,
        [
          text("grouping_type", "Grouping Type"),
          text("drg_apc_apg_source", "DRG/APC/APG Source"),
          text("override_drg_source", "Override DRG Source"),
          yesNo("accept_without_apcs", "Accept Record Without APCs/APGs"),
          yesNo("display_ppc", "Display Potentially Preventable Compl"),
        ],
        { indent: 45 },
      ),
      block("risk_model", 320, 445, [yesNo("risk_model_hcc", "HCC"), yesNo("risk_model_rxhcc", "RxHCC")], {
        variant: "checks",
        title: "Display Risk Adjustment Model Identifier",
        indent: 45,
      }),
    ],
    grids: [
      listGrid("code_version_dates", "Effective Date", {
        rows: 3,
        maxWidth: 730,
        indent: 25,
        currentFirst: true,
      }),
    ],
  },
  [["code_version", "grid:code_version_dates", "ov", "grouping", "risk_model"]],
);

const screenOptions = facilityForm(
  1090,
  615,
  {
    groups: [
      block("custom_screen", 210, 620, [text("customer_defined_screen", "Customer-Defined Screen")], {
        indent: 20,
        gap: 12,
      }),
      block("questionnaire", 250, 620, [text("registration_info_questionnaire", "Registration Info Questionnaire")], {
        gap: 12,
      }),
    ],
    grids: [
      {
        attribute: "body_buttons",
        columns: [
          { label: "Body Button", width: 600 },
          { label: "Hot Key", width: 85 },
          { label: "Label", width: 335 },
        ],
        rows: 6,
        maxWidth: 1060,
        indent: 30,
        selectable: true,
        gap: 14,
      },
    ],
  },
  [["grid:body_buttons", "custom_screen", "questionnaire"]],
);

const codeEditsChecks = facilityForm(
  1440,
  620,
  {
    groups: [
      block("check_action", 110, 270, [text("check_action", "Check Action")], {
        indent: 25,
      }),
    ],
    grids: [
      {
        attribute: "code_edits",
        columns: [
          { label: "Code Edit", width: 730 },
          { label: "Action", width: 180 },
        ],
        rows: 3,
        maxWidth: 920,
        indent: 25,
        currentFirst: true,
        gap: 8,
      },
      {
        attribute: "checks",
        columns: [
          { label: "Check", width: 730 },
          { label: "Action", width: 175 },
          { label: "Field", width: 175, check: true },
          { label: "Screen", width: 175, check: true },
          { label: "Final", width: 175, check: true },
        ],
        rows: 7,
        maxWidth: 1440,
        indent: 25,
        selectable: true,
        gap: 18,
      },
      {
        attribute: "check_effective_dates",
        title: "Effective Dates",
        linkedTo: { attribute: "checks", column: 0 },
        columns: [
          { label: "From", width: 180, index: 1 },
          { label: "Thru", width: 180, index: 2 },
          { label: "Default Action", width: 270, index: 3 },
        ],
        rows: 1,
        maxWidth: 640,
        indent: 45,
        gap: 12,
      },
    ],
  },
  [["grid:code_edits", "check_action", "grid:checks", "grid:check_effective_dates"]],
);

const facilitiesOnly = facilityForm(615, 615, { groups: [] }, [[]]);

export const patientClass: DictionaryDefinition = {
  slug: "patient-class",
  title: "Patient Class Dictionary",
  tabColumns: 4,
  tabs: [
    { id: "main", label: "Main" },
    { id: "map", label: "Map Criteria", form: mapCriteria },
    { id: "general1", label: "General Info 1", form: generalInfo1 },
    { id: "general2", label: "General Info 2", form: generalInfo2 },
    { id: "screen", label: "Screen Options", form: screenOptions },
    { id: "checks", label: "Code Edits & Checks", form: codeEditsChecks },
    { id: "version", label: "Version Info", form: facilitiesOnly },
    { id: "claim", label: "Claim Info", form: facilitiesOnly },
  ],
  formWidth: 640,
  keyBoxWidth: 420,
  keyInputWidth: 250,
  groups: [
    { ...standardGroup, labelWidth: 120, valueWidth: 520, fields: identity },
    block(
      "flags",
      380,
      260,
      [
        yesNo("disable_abs_events_outbound", "Disable ABS Events for Outbound Connections"),
        yesNo("disable_abs_events_reg_outbound", "Disable ABS Events for REG Outbound Connections"),
      ],
      { gap: 10 },
    ),
  ],
  grids: [{ ...facilityActive(590), gap: 10 }],
  panels: [{ items: ["key", "main", "grid:facilities", "flags"], unframed: true }],
  lookup: nameLookup,
  history: {
    records: ["Main", "Facilities"],
    columns: [...codeHistory, { key: "grouping_type", label: "Grouping Type" }],
    sections: {
      Facilities: { transactions: true, instanceColumns: ["Facility"], columns: [] },
    },
  },
  report: pairedReport("Patient Class", "patient-class", { facilities: true }),
};

// --- Patient List Format -----------------------------------------------------------------------

const columnsForm: TabFormDef = {
  formWidth: 1700,
  groups: [],
  grids: [
    {
      attribute: "columns",
      // Cell 0 is the column number that Multiple Field rows refer to.
      columns: [
        { label: "Column", width: 465, index: 1 },
        { label: "Label", width: 340, index: 2 },
        { label: "Sortable", width: 85, index: 3 },
        { label: "Rel Width", width: 85, index: 4 },
        { label: "Style", width: 110, index: 5 },
        { label: "Actionable", width: 85, index: 6 },
      ],
      rows: 9,
      selectable: true,
      gap: 0,
    },
    {
      attribute: "multiple_fields",
      linkedTo: { attribute: "columns", column: 0 },
      columns: [
        { label: "Multiple Field", width: 465, index: 1 },
        { label: "Label", width: 340, index: 2 },
        { label: "Sortable", width: 85, index: 3 },
        { label: "Style", width: 110, index: 4 },
        { label: "Actionable", width: 85, index: 5 },
      ],
      rows: 3,
      maxWidth: 1560,
      indent: 22,
      gap: 8,
    },
    listGrid("modifiers", "Modifier", { rows: 3, maxWidth: 885, indent: 45, gap: 8 }),
    {
      attribute: "sort_fields",
      columns: [
        { label: "", width: 60 },
        { label: "Sort By", width: 80 },
        { label: "Field", width: 60 },
        { label: "Default Sort Order", width: 160 },
      ],
      rows: 2,
      maxWidth: 380,
      gap: 18,
    },
  ],
};

const detailsForm: TabFormDef = {
  formWidth: 1060,
  groups: [],
  grids: [
    {
      ...listGrid("detail_columns", "Detail Column", {
        rows: 3,
        maxWidth: 140,
        selectable: true,
      }),
    },
    {
      attribute: "detail_rows",
      linkedTo: { attribute: "detail_columns", column: 0 },
      columns: [
        { label: "Detail Row", width: 455, index: 1 },
        { label: "Label", width: 530, index: 2 },
        { label: "Style", width: 50, index: 3 },
      ],
      rows: 10,
      maxWidth: 1060,
      gap: 26,
    },
  ],
};

const publicColumn = { attr: "public", label: "Public", width: "60px" };

export const patientListFormat: DictionaryDefinition = {
  slug: "patient-list-format",
  title: "Patient List Format Dictionary",
  himDept: true,
  tabs: [
    { id: "main", label: "Main" },
    { id: "columns", label: "Columns", form: columnsForm },
    { id: "details", label: "Details", form: detailsForm },
    { id: "preview", label: "Preview", emptyOnly: true, disabled: true },
    { id: "performance", label: "Performance Check", emptyOnly: true, disabled: true },
  ],
  formWidth: 805,
  keyBoxWidth: 475,
  keyInputWidth: 270,
  groups: [
    { ...standardGroup, labelWidth: 275, valueWidth: 530, fields: identity },
    block(
      "format",
      362,
      443,
      [
        { key: "category", label: "Type" },
        text("color_scheme", "Color Scheme"),
        { ...text("empty_bed_display", "Empty Bed Display"), emptyOnly: true },
        { ...text("empty_station_display", "Empty Station Display"), emptyOnly: true },
      ],
      { gap: 4 },
    ),
  ],
  lookup: {
    ...nameLookup,
    columns: ["mnemonic", "active", "name", "category", publicColumn],
    nameColumns: ["name", "active", "mnemonic", "category", publicColumn],
    multiColumns: ["mnemonic", "name", "category", publicColumn],
    categoryLabel: "Type",
    columnWidths: { mnemonic: "130px", name: "250px", category: "160px" },
    nameColumnWidths: {
      name: "300px",
      active: "58px",
      mnemonic: "135px",
      category: "160px",
    },
  },
  history: {
    records: ["Main", "Identifiers", "Column", "ColumnInfusionMultiple", "ColumnInstanceType"],
    columns: [
      ...codeHistory,
      { key: "category", label: "Type" },
      { key: "type_rank", label: "Type Rank" },
      { key: "max_lines", label: "Maximum Number of Lines" },
      { key: "anchor_column", label: "Anchor Column" },
      { key: "sort_by_column", label: "Sort by Column" },
      { key: "default_sort_order", label: "Default Sort Order" },
    ],
    sections: { Column: { instanceColumns: ["Column"], who: true, columns: [] } },
  },
  report: pairedReport("Patient List Format", "patient-list-format", {
    facilities: false,
  }),
};

// --- Product Line / Product Line Rule ----------------------------------------------------------

export const productLine = standardDefinition({
  slug: "product-line",
  title: "Product Line Dictionary",
  himDept: true,
  reportLabel: "Product Line",
  facilities: true,
  hideTabStrip: true,
  formWidth: 625,
  keyBoxWidth: 415,
  keyInputWidth: 270,
  groups: [{ ...standardGroup, labelWidth: 90, valueWidth: 535, fields: identity }],
  grids: [
    {
      attribute: "facilities",
      columns: [{ label: "Facility", width: 1 }],
      rows: 5,
      maxWidth: 555,
      selectable: true,
      gap: 2,
    },
  ],
  lookup: nameLookup,
  history: { records: ["Main", "Facilities"], columns: codeHistory },
  report: pairedReport("Product Line", "product-line", { facilities: true }),
});

export const productLineRule = standardDefinition({
  slug: "product-line-rule",
  title: "Product Line Rules Dictionary",
  himDept: true,
  reportLabel: "Product Line Rule",
  facilities: true,
  tabs: [
    { id: "main", label: "Main" },
    { id: "map", label: "Map Criteria", disabled: true },
    { id: "selection", label: "Selection", disabled: true },
  ],
  formWidth: 655,
  keyBoxWidth: 530,
  keyInputWidth: 340,
  groups: [
    { ...standardGroup, labelWidth: 90, valueWidth: 510, fields: identity },
    block("reg_type", 145, 510, [text("reg_type_category", "Reg Type Category")], {
      gap: 6,
    }),
  ],
  grids: [{ ...facilityActive(585), gap: 4 }],
  lookup: nameLookup,
  history: { records: ["Main", "Facilities"], columns: codeHistory },
  report: pairedReport("Product Line Rule", "product-line-rule", { facilities: true }),
});

// --- Program -----------------------------------------------------------------------------------

export const program: DictionaryDefinition = {
  slug: "program",
  title: "Program Dictionary",
  tabs: [
    { id: "main", label: "Main" },
    { id: "states", label: "States & Checks", disabled: true },
    { id: "fields", label: "Fields", disabled: true },
  ],
  formWidth: 1185,
  keyBoxWidth: 830,
  keyInputWidth: 720,
  groups: [
    block("main", 457, 620, [...standardGroup.fields, text("program_type", "Program Type")]),
    block("button", 457, 620, [yesNo("view_only", "View Only"), text("button_text", "Button Text")], { gap: 4 }),
    block(
      "source",
      545,
      620,
      [
        text("edit_page_source", "Edit Page Source"),
        text("edit_page_name", "Edit Page Name"),
        text("view_page_source", "View Page Source"),
        text("view_page_name", "View Page Name"),
        text("file_create_source", "File Create Source"),
        text("file_fields_source", "File Fields Source"),
        text("sort_code_member", "Sort Code Member"),
        text("field_map_exception_code_member", "Field Map Exception Code Member"),
      ],
      { title: "Program Source Information", gap: 4 },
    ),
    block(
      "field_map",
      460,
      625,
      [
        text("primary_field_map_type", "Primary Field Map Type"),
        text("alt_field_map_type", "Alt Field Map Type"),
        text("effective_date_data_field", "Effective Date Data Field"),
        text("field_delimiter", "Field Delimiter"),
        text("line_delimiter", "Line Delimiter"),
        text("accounts_to_process", "Accounts to Process at Once"),
        text("checks_init_source", "Checks Init Source"),
        text("field_maps_init_source", "Field Maps Init Source"),
        text("suppress_records", "Suppress Records"),
        text("suppress_empty_trailing_fields", "Suppress Empty Trailing Fields"),
        text("effective_date", "Effective Date"),
        text("require_claim_format_exception", "Require Claim Format Exception"),
        text("code_set_choices_flag", "Code Set Choices Flag"),
        text("char_at_field_ends", "Char at Begin/End of Field"),
        text("allow_rcr_posted_bills", "Allow Rcr Accts with Posted Bills"),
        text("chg_total_code_member", "Chg Total On Rpt Code Member"),
        text("do_not_capitalize", "Do Not Capitalize Field Values"),
      ],
      { gap: 4 },
    ),
  ],
  lookup: { ...standardLookup, defaultStatus: "active", columnWidths: { mnemonic: "130px" } },
  history: {
    records: ["Main", "Records", "RecordIdentifiers", "FieldsZold", "FieldIdentifiersZold"],
    columns: [
      ...codeHistory,
      { key: "source", label: "Source" },
      { key: "program_type", label: "Program Type" },
      { key: "view_only", label: "View Only", kind: "yesno" },
      { key: "button_text", label: "Button Text" },
      { key: "edit_page_name", label: "Edit Page Name" },
      { key: "view_page_name", label: "View Page Name" },
      { key: "edit_page_source", label: "Edit Page Source" },
      { key: "view_page_source", label: "View Page Source" },
    ],
  },
  report: compactReport("Program", "program", { facilities: false }),
};

// --- Project -----------------------------------------------------------------------------------

export const project: DictionaryDefinition = {
  slug: "project",
  title: "Project Dictionary",
  tabs: [{ id: "main", label: "Main" }],
  hideTabStrip: true,
  formWidth: 1425,
  keyBoxWidth: 375,
  keyInputWidth: 280,
  groups: [
    { ...standardGroup, labelWidth: 90, valueWidth: 640, fields: identity },
    block("cds", 100, 640, [text("project_cds", "Project CDS")]),
    block(
      "query",
      140,
      1255,
      [
        { key: "query_default", label: "Default", cell: 2 },
        { key: "query_default_string", label: "Default String", cell: 3 },
        { key: "query_default_rule", label: "Default Rule", cell: 4 },
        { key: "query_editable", label: "Editable", cell: 5 },
        { key: "query_editable_rule", label: "Editable Rule", cell: 6 },
        { key: "query_required", label: "Required", cell: 7 },
        { key: "query_required_rule", label: "Required Rule", cell: 8 },
      ],
      { pickedFrom: "queries", indent: 25 },
    ),
  ],
  grids: [
    {
      attribute: "queries",
      numbered: true,
      columns: [
        { label: "Mnemonic", width: 270 },
        { label: "Query", width: 890 },
      ],
      rows: 6,
      maxWidth: 1205,
      selectable: true,
      gap: 0,
    },
    {
      attribute: "facilities",
      columns: [{ label: "Facility", width: 1 }],
      rows: 5,
      maxWidth: 570,
      selectable: true,
      firstRowCurrent: true,
      gap: 4,
    },
  ],
  panels: [
    {
      items: ["key", "main", "cds", "grid:queries", "query", "grid:facilities"],
      unframed: true,
    },
  ],
  lookup: {
    ...nameLookup,
    sortOptions: ["identifier", "mnemonic", "name", "any_word"],
    rowIcon: true,
  },
  history: {
    records: ["Main", "Facilities", "Identifiers", "Words"],
    columns: [...codeHistory, { key: "project_cds", label: "Project CDS" }],
    sections: {
      Facilities: { transactions: true, instanceColumns: ["Facility"], columns: [] },
    },
  },
  report: compactReport("Project", "project", { facilities: true }),
};
