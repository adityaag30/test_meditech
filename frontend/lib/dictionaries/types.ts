/**
 * Screen definitions: how one dictionary lays out its fields, lookups, history and report.
 * Values never live here — they come from the API. Add a dictionary by writing
 * `<slug>.ts` with a `DictionaryDefinition` and registering it in `index.ts`.
 */
import type { LookupSort, LookupStatus } from "@/components/common/LookupModal";

/**
 * `text`: free text · `yesno`: boolean shown Yes/No · `list`: string[] shown one per line ·
 * `date`: ISO date shown MM/DD/YY · `rows`: string[][] shown one row per line.
 */
export type FieldKind = "text" | "yesno" | "list" | "date" | "rows";

export interface FieldDef {
  /** `mnemonic` | `active` | `name` | `source`, or an `attributes` key. */
  key: string;
  label: string;
  kind?: FieldKind;
  /** Editable in Edit mode (the key field `mnemonic` and `source` never are). */
  editable?: boolean;
  /** The value wraps over several lines (Long Description) instead of being cut off. */
  wrap?: boolean;
  /**
   * Marked "*" on the empty Edit screen (the product drops the mark once a record is loaded);
   * `always`: marked throughout Edit mode (Field Map).
   */
  required?: boolean | "always";
  /** Listed only on the empty screen (Check Level "Field"). */
  emptyOnly?: boolean;
  /** Values of a `text` field picked with radio buttons in Edit mode ("Home" / "Single" / "Worklist"). */
  options?: string[];
  /** Edit mode draws the field's values (its `options`, or Yes / No) as radio buttons laid out this way. */
  radios?: "vertical" | "horizontal";
  /** Cell of the picked row shown, in a block that reads a grid's picked row (`FieldGroupDef.pickedFrom`). */
  cell?: number;
}

/** A block of blue-label rows (e.g. Mnemonic / Active / Name / Source). Widths are CSS px at 1920. */
export interface FieldGroupDef {
  id: string;
  labelWidth: number;
  valueWidth: number;
  fields: FieldDef[];
  /** Space above the block in CSS px (blocks touch by default). */
  gap?: number;
  /** Blue caption row spanning the block (e.g. "Proprietary Laboratory Analyses (PLA)"). */
  title?: string;
  /**
   * `checks`: a captioned box of yes/no fields drawn as checkboxes side by side (HCPCS "Type") ·
   * `checklist`: a captioned list of yes/no fields, one checkbox per row (Check "Check Level").
   */
  variant?: "checks" | "checklist" | "radios";
  /**
   * Labels drawn as plain text on the panel instead of blue cells (Check, Claim Data Set);
   * `edit`: only in Edit mode (View keeps the blue label cells).
   */
  plain?: boolean | "edit";
  /** Checklist caption is itself a checkbox for this yes/no attribute ("Include Collection Notes …"). */
  titleKey?: string;
  /**
   * Checklist rows toggle their label in this list attribute instead of each being a yes/no field;
   * View mode lists the attribute as a one-column grid captioned with the title.
   */
  listAttribute?: string;
  /** Left inset of the block (CSS px at 1920). */
  indent?: number;
  /** Checklist boxes laid out in this many columns (Patient Class "Exclude Dx Source"). */
  columns?: number;
  /**
   * The block shows cells of the row picked in this grid attribute (each field's `cell`) instead of
   * entry values (Project query → Default / Editable / Required).
   */
  pickedFrom?: string;
}

/** A Main-tab grid below the field blocks, reading a list attribute (rows of strings or of cells). */
export interface RecordGridDef {
  /** List attribute read; `facilities` reads the entry's facility names. */
  attribute: string;
  /** Header cells; the first is the grid's title (e.g. "ICD-10 Groupings" / "From" / "To"). */
  columns: GridColumnDef[];
  /** Visible rows before the grid scrolls. */
  rows: number;
  /** Grid width at 1920 (CSS px); full form width by default. */
  maxWidth?: number;
  /** Left inset at 1920 (CSS px). */
  indent?: number;
  /** Caption bar above the column headers (e.g. "Factors"). */
  title?: string;
  /** Space above the grid in CSS px (default 10). */
  gap?: number;
  /** Column headers drawn bold (Code Edit "Code Edit Warning Message"). */
  boldHeader?: boolean;
  /** Column headers drawn as plain text above the cells (Check "State", "From Effective Date"). */
  plainHeader?: boolean;
  /** The + / × row buttons under the grid. */
  rowTools?: boolean;
  /** The first row is the current row (drawn selected). */
  currentFirst?: boolean;
  /** With a record loaded, the first row is the grid's current row and drawn green. */
  firstRowCurrent?: boolean;
  /** Rows can be picked; the picked row turns green (Facility grid). */
  selectable?: boolean;
  /**
   * Detail grid of a selectable master grid: lists the rows whose cell `column` equals the master's
   * picked value (Patient Class → its Facility and Body Button rows).
   */
  linkedTo?: { attribute: string; column: number };
  /** Rows start with their 1-based number in a narrow unlabelled column (Project queries). */
  numbered?: boolean;
  /**
   * Cells are typed in Edit mode (Field Map value map): the rows are saved back to the attribute
   * through the entry PUT, and the + / × tools insert and delete rows.
   */
  editable?: boolean;
}

export interface GridColumnDef {
  label: string;
  width: number;
  /** Row cell shown (default: the column's position). */
  index?: number;
  /** Row cell shown in Edit mode, when it differs (facility mnemonic instead of its name). */
  editIndex?: number;
  /** The cell's value is one of these, drawn as a radio set (Body Button Access None / View / Edit). */
  radios?: string[];
  /** A `Y` cell draws a check mark (Patient Class check levels Field / Screen / Final). */
  check?: boolean;
  /** The cell is drawn in the colour it names (Color Scheme "Bkg Style" Yellow). */
  swatch?: boolean;
  /** In an editable grid the cell's arrow opens this dictionary's lookup (the picked mnemonic fills it). */
  lookup?: GridLookupDef;
}

/** Lookup behind an editable grid cell; `lookup` overrides the looked-up dictionary's own layout. */
export interface GridLookupDef {
  dictionary: string;
  lookup?: Partial<LookupDef>;
}

/** A framed panel of the Main tab; items are `key` (the key box), group ids and `grid:<attribute>`. */
export interface PanelDef {
  items: string[];
  /** Panel width at 1920 (CSS px); the form width by default. */
  maxWidth?: number;
  /** Framed only in Edit mode; View lists the items unframed (ABS Access). */
  editOnly?: boolean;
  /** Never framed: the panel only orders its items (grids before blocks). */
  unframed?: boolean;
  /** Items side by side, wrapping on narrow screens (Patient Class financial-class grids). */
  row?: boolean;
  /** With `row`: each item gets its own frame (Field Map settings beside the Type list). */
  boxed?: boolean;
  /** With `row`: relative widths of the items (equal by default). */
  weights?: number[];
}

/**
 * A section laid out like the Main tab's blocks and grids, without the key box
 * (ABS Access Patient Class and desktop tabs). Keys of its fields are attributes of the entry.
 */
export interface TabFormDef {
  /** Centred note above the form, one string per line. */
  intro?: string[];
  groups: FieldGroupDef[];
  grids?: RecordGridDef[];
  panels?: PanelDef[];
  /** Centre the form in a column this wide (CSS px at 1920). */
  formWidth?: number;
}

/**
 * Stepped list boxes of a hierarchy (HCC Hierarchy: HCC Category → HCC Parent Code → HCC Child Code).
 * Reads a `rows` attribute of `[level 1, level 2, level 3]` rows; picking a value lists its children.
 */
export interface HierarchyDef {
  attribute: string;
  title: string;
  /** Captions of the levels, outermost first. */
  levels: string[];
  /** Indent of each level under the previous one (CSS px at 1920). */
  step: number;
}

export interface TabDef {
  id: string;
  label: string;
  disabled?: boolean;
  /** Listed only on the empty screen (Patient List Format "Preview" / "Performance Check"). */
  emptyOnly?: boolean;
  /** Tab body is a one-column grid of a list attribute (e.g. Code Edits). */
  list?: { attribute: string; header: string };
  /** Tab body is a grid of a list attribute (Check "State Subm Fields"), centred. */
  grid?: RecordGridDef;
  /**
   * Tab body is formatted text of an attribute (Check instructions); `editable` makes it a rich-text
   * editor in Edit mode. While it is shown the section buttons move to the footer.
   */
  richText?: { attribute: string; editable?: boolean };
  /** Tab body is a form of its own blocks and grids. */
  form?: TabFormDef;
  /** Tab body is a second row of tabs, each a form (Submission Desktop "General" | "Worklist"). */
  subTabs?: Array<{ id: string; label: string; form: TabFormDef }>;
  /**
   * Coder capacities (ABS Coder Capacity): `weekly` puts the Effective Date list and Daily Coding
   * Capacity grid under the Main form; `override` is the From / Thru Date range and per-day Capacity grid.
   */
  capacity?: "weekly" | "override";
}

export type LookupColumn = "mnemonic" | "active" | "name" | "source" | "category";

/** A lookup column read from an entry attribute (requested with `attrs`). */
export interface AttributeLookupColumn {
  attr: string;
  label: string;
  width?: string;
  kind?: "date";
}

export type LookupColumnDef = LookupColumn | AttributeLookupColumn;
export interface LookupDef {
  /** Columns after the optional checkbox, in order. */
  columns: LookupColumnDef[];
  /** Boolean attribute that draws a row greyed when true (ICD category codes: `descriptor_only`). */
  dimmedAttr?: string;
  /** Columns of the multi-select variant (report lists), when they differ. */
  multiColumns?: LookupColumnDef[];
  /** Columns when the lookup is sorted by Name (the product moves Name first). */
  nameColumns?: LookupColumnDef[];
  /** Grid tracks per column at 1920 px (defaults: 96px / 58px / 420px / 76px). */
  columnWidths?: Partial<Record<LookupColumn, string>>;
  /** Grid tracks when sorted by Name, when they differ. */
  nameColumnWidths?: Partial<Record<LookupColumn, string>>;
  sortOptions: LookupSort[];
  /** Captions of sort keys that the product names differently (e.g. Mnemonic shown as "Number"). */
  sortLabels?: Partial<Record<LookupSort, string>>;
  unavailableSorts?: LookupSort[];
  defaultSort: LookupSort;
  statusFilter: boolean;
  defaultStatus?: LookupStatus;
  /** Caption of the multi-select key ("Selected Items" by default). */
  selectedItemsLabel?: string;
  /** Filter keys on the entry category (HCPCS "Level I (CPT)" / "Level II (HCPCS)" / "All"). */
  categoryFilter?: { options: Array<{ value: string; label: string }>; default: string };
  /** Option captions the product shows greyed out (filters that are not offered). */
  disabledOptions?: string[];
  /** Each row starts with the round entry-information icon. */
  rowIcon?: boolean;
  /** The multi-select variant hides the Active / Inactive / Both keys. */
  multiHidesStatus?: boolean;
  /** Caption of the `category` column (e.g. "Level"). */
  categoryLabel?: string;
  /** Dialog size at 1920 px. */
  width?: number;
  height?: number;
  /** Caption of the search field ("Search" by default; Problem Lookup "Search For"). */
  searchLabel?: string;
  /** Nothing is listed until a search is typed (Problem Lookup). */
  searchRequired?: boolean;
  /** No side panel of sort / filter keys. */
  hidePanel?: boolean;
  /** Footer buttons before Prior / Next that the product offers greyed ("View Hierarchy"). */
  inactiveButtons?: string[];
}

export interface RadioDef {
  /** `active` | `include` | `format` | `attr:<attribute>` | `list:<attribute>`. */
  key: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  default: string;
  orientation?: "vertical" | "horizontal";
}

export type ReportItem =
  /** Version row; `editable` makes it a required lookup field ("* Version"). */
  | { kind: "version"; editable?: boolean }
  /** "* Effective Date From" / "* Effective Date Thru" (both required). */
  | { kind: "dates"; fromRequired?: boolean }
  /** The definition's qualifier (e.g. "* Grouper Name"), required. */
  | { kind: "qualifier" }
  | { kind: "radios"; groups: RadioDef[] }
  | {
      kind: "entryList";
      /** `entries` (this dictionary) or `list:<attribute>` (a list attribute, other dictionary). */
      key: string;
      label: string;
      /** Dictionary looked up by the list's arrow and range fields. */
      dictionary: string;
      /** Radio key whose `range` value makes From / Thru required. */
      includeKey: string;
      /** Show the + / × row buttons under the list. */
      rowTools?: boolean;
      /** List rows show the picked entries' names instead of their mnemonics. */
      showNames?: boolean;
      /** The list box spans its section's width. */
      wideList?: boolean;
      /** List box width at 1920 (CSS px, default 290; the product sizes it to the key's length). */
      listWidth?: number;
      /** From / Thru Mnemonic input width at 1920 (CSS px, default 256). */
      rangeInputWidth?: number;
      /** Look up only entries of this category (e.g. code edits of type `HCPCS`). */
      category?: string;
      /** Sort key the list's lookup opens on (default: the looked-up dictionary's). */
      sort?: LookupSort;
    }
  | { kind: "facilities" }
  | { kind: "panel"; items: ReportItem[] }
  /** "* From Date/Time" / "* Thru Date/Time" (both required; the arrows open the Date / Time dialog). */
  | { kind: "dateTimes" }
  /** A captioned column of checkboxes (Audit "Action" / "Run"). */
  | { kind: "checks"; boxes: Array<{ key: string; label: string; default: boolean }> };

export interface ReportColumn {
  /** `mnemonic` | `name` | `active` | `source` | `facilities` | an attributes key. */
  key: string;
  label: string;
  kind?: FieldKind;
  /** Relative width on the sheet. */
  width: number;
}

export interface ReportDef {
  /** `wide`: ICD-style column of bordered groups; `compact`: one bordered criteria panel. */
  layout: "wide" | "compact";
  items: ReportItem[];
  columns: Record<"Summary" | "Detail", ReportColumn[]>;
}

export interface HistoryColumn {
  key: string;
  label: string;
  kind?: FieldKind;
}

/**
 * A record section with instances (versioned dictionaries): its history rows carry
 * `changed_fields.instance` (one cell per instance column) and the grid lists one instance.
 */
export interface HistorySectionDef {
  /** Show the entry's transactions (Date/Time / User / Device) above the Record list. */
  transactions?: boolean;
  instanceColumns: string[];
  /** Include the User / Client columns in the History grid. */
  who?: boolean;
  columns: HistoryColumn[];
}

export interface HistoryDef {
  /** Record sections listed in the Record box (first = Main). */
  records: string[];
  /** Columns after When / Action / User / Client: `changed_fields` keys. */
  columns: HistoryColumn[];
  /** Grid columns of a record section, when they differ from `columns` (ABS Worklist "StandardCriteria"). */
  recordColumns?: Record<string, HistoryColumn[]>;
  /** Main lists only its own rows (default: every transaction on the entry). */
  mainRecordOnly?: boolean;
  /** Indent level of nested record sections in the Record list (e.g. `{ CodeEditCriteria: 2 }`). */
  recordDepth?: Record<string, number>;
  sections?: Record<string, HistorySectionDef>;
}

/** A field chosen before the key that qualifies it (ABS Financial Class, Grouper Name). */
export interface QualifierDef {
  label: string;
  /** Dictionary whose entries the field looks up. */
  dictionary: string;
  /** Marked required ("*"). */
  required?: boolean;
  /** Caption of the footer button that re-opens its lookup ("Change Grouper"). */
  changeLabel?: string;
  /** The change button replaces Change Version only once a record is loaded. */
  changeOnRecordOnly?: boolean;
}

/** Records whose values are kept per effective date (and ABS financial class). */
export interface DatedValuesDef {
  /** List attribute holding the rows. */
  attribute: string;
  dateColumn: number;
  /** Column of the qualifier (ABS financial class) each row belongs to. */
  qualifierColumn?: number;
  /** Effective Date lookup title; `{qualifier}` is replaced by the qualifier's name. */
  dateLookupTitle: string;
  /** Header of the lookup's date column. */
  dateHeader: string;
  /** `compare`: picked values beside the latest ones · `rate`: standard rate and facility rates. */
  layout: "compare" | "rate";
  /** Rows of the value tables: label and row column (compare layout). */
  values: Array<{ label: string; column: number }>;
  required?: boolean;
  /** The Effective Date row shares the key's frame (one bordered group). */
  joinKey?: boolean;
}

/** Static guidance text: a bold centred title, then paragraphs (indented ones are lists of values). */
export interface NoteDef {
  title: string;
  paragraphs: Array<{ lines: string[]; indent?: boolean }>;
}

export interface DictionaryDefinition {
  slug: string;
  /** Page <title>; the screen heading itself comes from the API. */
  title: string;
  /** Shows "HIM Dept: SEFHIM" after the title (HIM-department dictionaries). */
  himDept?: boolean;
  /** Caption of the View item on the report screen ("View" by default; "Summary View" on customer dictionaries). */
  reportViewLabel?: string;
  /** Framed panels of the Main tab, in order (replaces the plain sequence of key box, blocks and grids). */
  panels?: PanelDef[];
  /** Centre the Main-tab form in a column this wide (CSS px at 1920); left-aligned by default. */
  formWidth?: number;
  /** Left / right inset of a left-aligned Main-tab form (CSS px at 1920, default 139 / 126). */
  formInset?: [number, number];
  /** Width of the key field box (CSS px at 1920, default 522). */
  keyBoxWidth?: number;
  /** Width of the key input inside its box (CSS px at 1920, default 371). */
  keyInputWidth?: number;
  /** Width of the Version box (CSS px at 1920, default 666). */
  versionBoxWidth?: number;
  /** The Version box shows the version's Code Set (default true). */
  versionCodeSet?: boolean;
  /** Each key box (Version, qualifier, key, Effective Date) spans the form width. */
  wideBoxes?: boolean;
  /** A loaded record's key field shows its name instead of its mnemonic (ABS Financial Class). */
  keyShowsNameValue?: boolean;
  /** The key box also shows the record's Name under the key. */
  keyShowsName?: boolean;
  /** Mark the key field required ("*"). */
  keyRequired?: boolean;
  qualifier?: QualifierDef;
  datedValues?: DatedValuesDef;
  tabs: TabDef[];
  /** The screen has a single section and shows no tab strip. */
  hideTabStrip?: boolean;
  /** Tab strip laid out as a grid of this many columns (Patient Class: two rows of four). */
  tabColumns?: number;
  groups: FieldGroupDef[];
  /** Grids below the field blocks on the Main tab. */
  grids?: RecordGridDef[];
  /** Hierarchy panel below the grids. */
  hierarchy?: HierarchyDef;
  /** Caption of the record screen's Version field ("Version" by default). */
  versionLabel?: string;
  /** The action panel offers no Report (CMS-HCC). */
  hideReport?: boolean;
  /** Report is offered greyed on the empty screen until a record (or, versioned, a version) is chosen. */
  reportNeedsEntry?: boolean;
  /** The action panel lists a Summary item above View (offered greyed out). */
  summaryAction?: boolean;
  lookup: LookupDef;
  history: HistoryDef;
  report: ReportDef;
  /** Audit mode (Submission Schedule): its criteria items; the action panel lists Audit after Report. */
  audit?: { items: ReportItem[] };
  /** Formatted guidance below the Main-tab form (Custom Output "Report Designer Specifications"). */
  note?: NoteDef;
  /** Extra action-panel items after Report (ABS Coder Capacity "Recalculate"); no `href` = offered greyed. */
  extraActions?: Array<{ id: string; label: string; href?: string }>;
  /**
   * The key is a staff member (Coder, User): its arrow opens the Person Lookup. With `newPrompt` a person
   * with no record yet is offered as a new one with that confirmation ("New Coder?").
   */
  personKey?: { newPrompt?: string };
}
