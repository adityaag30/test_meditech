import type {
  AgeRange,
  CodeName,
  DischargeDisposition,
  FacilityItem,
  FacilitySettings,
  MainParameters,
  QueryParameters,
} from "./types";

/** The sections of the ABS Parameters record the ABS Parameters screen edits. */
export interface EditableParameters {
  main: MainParameters;
  age_ranges: AgeRange[];
  disch_dispositions: DischargeDisposition[];
  queries: QueryParameters;
  facility_settings: Record<string, FacilitySettings>;
}

/** Shared props of the ABS Parameters tabs. */
export interface ParamTabProps {
  value: EditableParameters;
  editing: boolean;
  onChange: (patch: Partial<EditableParameters>) => void;
  /** Lookup dictionary slug → mnemonic → name (server names plus entries picked in lookups). */
  names: Record<string, Record<string, string>>;
  addNames: (slug: string, rows: CodeName[]) => void;
  facilities: FacilityItem[];
  /** Mnemonic of the facility selected in the Facility list. */
  facility: string;
  onFacility: (mnemonic: string) => void;
  /** Opens the error dialog ("Duplicate Entry: …"). */
  onError: (lines: string[]) => void;
}

/** Replaces part of the selected facility's settings. */
export function patchFacility(props: ParamTabProps, patch: Partial<FacilitySettings>) {
  const current = props.value.facility_settings[props.facility];
  if (!current) return;
  props.onChange({ facility_settings: { ...props.value.facility_settings, [props.facility]: { ...current, ...patch } } });
}
