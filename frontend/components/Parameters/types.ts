/** Types mirroring backend/app/schemas/parameters.py, and the SWR key that reads them. */

export const PARAMETERS_KEY = "/api/abs-parameters";
/** The record's Dictionary History lives on the `abs-parameters` dictionary entry `ABS`. */
export const PARAMETERS_DICTIONARY = "abs-parameters";
export const PARAMETERS_ENTRY = "ABS";

export type YesNo = boolean | null;
export type SortOrder = "A" | "D" | "";
export type LosMethod = "Arithmetic" | "Geometric" | "";
export type DispositionCategory = "EXP" | "HOME" | "XFER" | "OTH";

export interface MainParameters {
  attending_provider_display_duration: string;
  auto_calculate_main_provider: string;
  suppress_pre_status: YesNo;
  default_most_resp_provider_type: string;
  default_admit_provider_type: string;
  rank_sort_order: SortOrder;
  standard_los: LosMethod;
  age_range_for_reports: string;
  utilize_subm_correction_queue: YesNo;
  load_on_background_client: string;
  worker_jobs: string;
  workspace_threshold_mb: string;
}

export interface AgeRange {
  lower_age_limit: string;
  name: string;
}

export interface DischargeDisposition {
  disposition: string;
  category: DispositionCategory;
}

export interface QueryParameters {
  apgar_1_min: string;
  apgar_5_min: string;
  ventilator_days: string;
  weight: string;
  gestational_age: string;
  length_of_labor: string;
  delivery_date: string;
  delivery_time: string;
  delivery_method: string;
  within_48_hours: string;
  in_or_post_op: string;
  autopsy: string;
  coroner: string;
}

export interface EchartDocument {
  form: string;
  document: string;
  generate_on: string;
  store_each_instance: boolean;
}

export interface LateEditFinClass {
  fin_class: string;
  unfinalize: YesNo;
}

export interface FacilitySettings {
  capture_birthweight: YesNo;
  use_abs_sex: YesNo;
  use_age_at_registration: YesNo;
  inpatient_questionnaire: string;
  outpatient_questionnaire: string;
  include_reg_types: string[];
  exclude_locations: string[];
  newborn_days: string;
  newborn_reg_types: string[];
  echart_documents: EchartDocument[];
  restrict_patient_classes: string[];
  late_edit_fin_classes: LateEditFinClass[];
  collection_note_categories: string[];
  task_types: string[];
  provider_query_forms: string[];
}

export interface GrouperRow {
  num: string;
  grouper: string;
  payer: string;
}

export interface EncoderDate {
  /** ISO date. */
  effective_date: string;
  fin_classes: string[];
  groupers: GrouperRow[];
  field_map_type: string;
  disch_disp_map: string;
}

export interface GroupingType {
  grouping_type: string;
  grouping_source: string;
  effective_date: string | null;
  add_to_eff_dates: boolean;
}

export interface EncoderPatientClass {
  patient_class: string;
  grouping_types: GroupingType[];
  dates: EncoderDate[];
}

export interface EncoderFacility {
  interactive_encoder: string;
  patient_classes: EncoderPatientClass[];
  override_dates: EncoderDate[];
}

export interface InboundOverride {
  check: string;
  action: string;
}

export interface ProfeeLocation {
  location: string;
  sending_facility: string;
}

export interface ToolboxFacility {
  disable_hcpcs_discrepancy_worklist: YesNo;
  batch_grouping: string;
  batch_vendor: string;
  implementation_date: string | null;
  outbound_connections: string[];
  outbound_interface: YesNo;
  hl7_version: string;
  hl7_provider_id_type: string;
  send_for_abstract_status: string;
  send_primary_code_set_only: YesNo;
  status_pv1_observation: string;
  enable_final_abs_reg_event: YesNo;
  hdm_interface: YesNo;
  hdm_charge_interface: YesNo;
  first_charge_batch_date: string | null;
  run_frequency_minutes: string;
  hdm_outbound_hl7_version: string;
  send_ft1_pr1_pairs: YesNo;
  allow_edits_final_accounts: YesNo;
  inbound_check_overrides: InboundOverride[];
  read_accident_occurrence_codes: YesNo;
  read_accident_state: YesNo;
  read_condition_codes: YesNo;
  read_span_codes: YesNo;
  read_value_codes: YesNo;
  profee_interface: YesNo;
  profee_hl7_version: string;
  profee_start_date: string | null;
  profee_send_frequency: string;
  profee_receiving_application: string;
  profee_sending_facility: string;
  profee_locations: ProfeeLocation[];
  compile_statistics: YesNo;
  statistical_purge_delay: string;
  daily_statistics_start: string;
  include_converted_accounts: YesNo;
  exclude_patient_classes: string[];
  location_all_select: string;
  stats_excluded_locations: string[];
  base_productivity_on: string;
  starting_event: string;
  remove_hold_days: YesNo;
  remove_days_final_status: YesNo;
  statistic_types: string[];
}

export interface FacilityItem {
  mnemonic: string;
  name: string;
}

export interface AbsParameters {
  last_edited_at: string;
  main: MainParameters;
  age_ranges: AgeRange[];
  disch_dispositions: DischargeDisposition[];
  queries: QueryParameters;
  facilities: FacilityItem[];
  facility_settings: Record<string, FacilitySettings>;
  encoder: Record<string, EncoderFacility>;
  toolbox: Record<string, ToolboxFacility>;
  /** Lookup dictionary slug → mnemonic → name. */
  names: Record<string, Record<string, string>>;
}

export interface AbsParametersUpdate {
  main?: MainParameters;
  age_ranges?: AgeRange[];
  disch_dispositions?: DischargeDisposition[];
  queries?: QueryParameters;
  facility_settings?: Record<string, FacilitySettings>;
  encoder?: Record<string, EncoderFacility>;
}

/** A dictionary entry picked in a lookup. */
export interface CodeName {
  mnemonic: string;
  name: string;
}

export function yesNo(value: YesNo): string {
  return value === null ? "" : value ? "Yes" : "No";
}
