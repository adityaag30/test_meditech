"""Schemas of the ABS parameter screens (ABS Parameters, ABS Toolbox Parameters, Other Vendor Encoder).

The three screens edit one parameter record (the `abs-parameters` dictionary entry). Coded values
(registration types, locations, patient classes, ABS financial classes, task categories,
message/task types, queries) are stored and written as mnemonics; `names` resolves them for display.
"""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, Field

YesNo = bool | None
Code = str

SortOrder = Literal["A", "D", ""]
LosMethod = Literal["Arithmetic", "Geometric", ""]
DispositionCategory = Literal["EXP", "HOME", "XFER", "OTH"]


class MainParameters(BaseModel):
    """Main tab and the single-valued settings of Stat Reports and the Toolbox Main tab (record Main)."""

    attending_provider_display_duration: str = Field(
        default="", description="Attending Provider Display Duration ('' or `Yes`).", examples=["Yes"], max_length=10
    )
    auto_calculate_main_provider: str = Field(
        default="", description="Auto Calculate Main Provider (not editable here).", examples=[""], max_length=20
    )
    suppress_pre_status: YesNo = Field(
        default=None, description="Suppress PRE Status Accounts from Name Lookup.", examples=[True]
    )
    default_most_resp_provider_type: str = Field(
        default="", description="Default Most Responsible Provider Type.", examples=[""], max_length=20
    )
    default_admit_provider_type: str = Field(
        default="", description="Default Admit Provider Type.", examples=[""], max_length=20
    )
    rank_sort_order: SortOrder = Field(
        default="", description="Default Sort Order for Rank List: `A` Ascending, `D` Descending.", examples=["A"]
    )
    standard_los: LosMethod = Field(default="", description="Standard LOS calculation.", examples=["Arithmetic"])
    age_range_for_reports: str = Field(
        default="", description="Age Range for Reports (required).", examples=["Lower Age Limit"], max_length=30
    )
    utilize_subm_correction_queue: YesNo = Field(
        default=None, description="Utilize Submission File Correction Queue Routines (Toolbox Main).", examples=[False]
    )
    load_on_background_client: str = Field(
        default="", description="Grouper Version Updates: Load on Background Client.", examples=[""], max_length=20
    )
    worker_jobs: str = Field(
        default="", description="Grouper Version Updates: Number of Worker Jobs.", examples=[""], max_length=4
    )
    workspace_threshold_mb: str = Field(
        default="", description="Grouper Version Updates: Workspace Threshold (MB).", examples=[""], max_length=8
    )


class AgeRange(BaseModel):
    """One Statistical Report Age Ranges row (record AgeRanges)."""

    lower_age_limit: str = Field(description="Lower Age Limit (years, or `0m 29d`).", examples=["13"], min_length=1, max_length=10)
    name: str = Field(description="Age range name (required).", examples=["ADOL"], min_length=1, max_length=10)


class DischargeDisposition(BaseModel):
    """One Statistical Discharge Disposition Categories row (record DischDispCategories)."""

    disposition: str = Field(description="Discharge disposition.", examples=["Abduction"], min_length=1, max_length=40)
    category: DispositionCategory = Field(description="Statistics category.", examples=["OTH"])


class QueryParameters(BaseModel):
    """Queries tab: query mnemonic read from other applications per abstract field (record Queries)."""

    apgar_1_min: Code = Field(default="", description="Apgar 1 Min query.", examples=["U75411051AA"], max_length=20)
    apgar_5_min: Code = Field(default="", description="Apgar 5 Min query.", examples=["U75411057AA"], max_length=20)
    ventilator_days: Code = Field(default="", description="Ventilator Days query.", examples=[""], max_length=20)
    weight: Code = Field(default="", description="Weight query.", examples=["K31411059BB"], max_length=20)
    gestational_age: Code = Field(default="", description="Gestational Age query.", examples=[""], max_length=20)
    length_of_labor: Code = Field(default="", description="Length of Labor query.", examples=[""], max_length=20)
    delivery_date: Code = Field(default="", description="Delivery Date query.", examples=[""], max_length=20)
    delivery_time: Code = Field(default="", description="Delivery Time query.", examples=[""], max_length=20)
    delivery_method: Code = Field(default="", description="Delivery Method query.", examples=[""], max_length=20)
    within_48_hours: Code = Field(default="", description="Expired Within 48 Hours query.", examples=[""], max_length=20)
    in_or_post_op: Code = Field(default="", description="Expired In OR or Post OP query.", examples=[""], max_length=20)
    autopsy: Code = Field(default="", description="Autopsy query.", examples=[""], max_length=20)
    coroner: Code = Field(default="", description="Coroner query.", examples=[""], max_length=20)


class EchartDocument(BaseModel):
    """One Echart Documents row of a facility."""

    form: str = Field(description="Form.", examples=["Patient Abstract"], min_length=1, max_length=40)
    document: str = Field(description="Medical Record Document (required).", examples=["Coding Summary Report"], max_length=40)
    generate_on: str = Field(description="Generate On event (required).", examples=["Final ABS"], max_length=20)
    store_each_instance: bool = Field(description="Store Each Instance.", examples=[True])


class LateEditFinClass(BaseModel):
    """Billing: an ABS financial class whose change triggers a late edit."""

    fin_class: Code = Field(description="ABS financial class mnemonic.", examples=["14"], min_length=1, max_length=10)
    unfinalize: YesNo = Field(default=None, description="Unfinalize the account.", examples=[True])


class FacilitySettings(BaseModel):
    """General, Billing and Corr Queues tab values of one facility."""

    capture_birthweight: YesNo = Field(default=None, description="Capture Birthweight from Clinicals.", examples=[True])
    use_abs_sex: YesNo = Field(default=None, description="Use ABS Sex on Selection Reports (required).", examples=[True])
    use_age_at_registration: YesNo = Field(
        default=None, description="Use Age at Registration on Selection Reports (required).", examples=[True]
    )
    inpatient_questionnaire: str = Field(
        default="", description="Inpatient Questionnaire.", examples=["Abstracting Inpatient"], max_length=40
    )
    outpatient_questionnaire: str = Field(
        default="", description="Outpatient Questionnaire.", examples=["Abstracting Outpatient"], max_length=40
    )
    include_reg_types: list[Code] = Field(
        default_factory=list, description="Last Discharge Date: Include Registration Types (mnemonics).",
        examples=[["IN", "BNVA"]], max_length=60,
    )
    exclude_locations: list[Code] = Field(
        default_factory=list, description="Last Discharge Date: Exclude Locations (mnemonics).",
        examples=[["V.2ET"]], max_length=200,
    )
    newborn_days: str = Field(
        default="", description="Collect Newborn Data Until Age Greater Than Days.", examples=["28"], max_length=4,
        pattern=r"^\d{0,4}$",
    )
    newborn_reg_types: list[Code] = Field(
        default_factory=list, description="Newborn Data: Registration Type (mnemonics).", examples=[["NB"]], max_length=60
    )
    echart_documents: list[EchartDocument] = Field(
        default_factory=list, description="Echart Documents rows.", max_length=60
    )
    restrict_patient_classes: list[Code] = Field(
        default_factory=list, description="Restrict to Patient Class (mnemonics).", examples=[["IN", "INO"]], max_length=60
    )
    late_edit_fin_classes: list[LateEditFinClass] = Field(
        default_factory=list, description="Late Edit When ABS Financial Class is Changed to the Following.", max_length=60
    )
    collection_note_categories: list[Code] = Field(
        default_factory=list, description="Collection Notes: Restrict to Categories for New Notes (mnemonics).",
        examples=[["ACCT REP"]], max_length=60,
    )
    task_types: list[Code] = Field(
        default_factory=list, description="Corr Queues: Task Type (Message/Task Type mnemonics).",
        examples=[["AMB.ADMINMSG"]], max_length=60,
    )
    provider_query_forms: list[Code] = Field(
        default_factory=list, description="Corr Queues: Provider Query Form (Message/Task Type mnemonics).",
        examples=[["PQF"]], max_length=60,
    )


class GrouperRow(BaseModel):
    """One Num / Grouper / Payer row."""

    num: str = Field(description="Sequence number.", examples=["1"], max_length=4)
    grouper: str = Field(description="Grouper.", examples=["APC"], max_length=30)
    payer: str = Field(description="Payer.", examples=["23"], max_length=10)


class EncoderDate(BaseModel):
    """Values of one effective date (patient class grouping, or ABS financial class override)."""

    effective_date: dt.date = Field(description="Effective date.", examples=["2018-07-20"])
    fin_classes: list[Code] = Field(
        default_factory=list, description="Abs Financial Class - Primary (Financial Classes; override dates only).",
        max_length=40,
    )
    groupers: list[GrouperRow] = Field(default_factory=list, description="Num / Grouper / Payer rows.", max_length=40)
    field_map_type: Code = Field(
        default="", description="Default Field Map Type (MIS Field Map Type mnemonic).", examples=["Encoder"], max_length=20
    )
    disch_disp_map: str = Field(default="", description="Input Packet Discharge Disp Map.", examples=[""], max_length=30)


class GroupingType(BaseModel):
    """One Grouping Types from Patient Class row."""

    grouping_type: str = Field(description="Grouping Type.", examples=["APC"], min_length=1, max_length=20)
    grouping_source: str = Field(description="Grouping Source.", examples=["Other Vendor"], max_length=20)
    effective_date: dt.date | None = Field(default=None, description="Effective Date.", examples=["2018-07-20"])
    add_to_eff_dates: bool = Field(default=False, description="Add to Eff Dates.", examples=[True])


class EncoderPatientClass(BaseModel):
    """Grouping set-up of one patient class at a facility."""

    patient_class: Code = Field(description="Patient class mnemonic.", examples=["CLIENT"], min_length=1, max_length=10)
    grouping_types: list[GroupingType] = Field(default_factory=list, description="Grouping Types from Patient Class.", max_length=20)
    dates: list[EncoderDate] = Field(default_factory=list, description="Effective dates, oldest first.", max_length=40)


class EncoderFacility(BaseModel):
    """Other Vendor Encoder Parameters of one facility."""

    interactive_encoder: str = Field(default="", description="Interactive Encoder.", examples=["3M HDM"], max_length=20)
    patient_classes: list[EncoderPatientClass] = Field(default_factory=list, description="Patient Class rows.", max_length=20)
    override_dates: list[EncoderDate] = Field(
        default_factory=list, description="ABS Fin. Class Override effective dates, oldest first.", max_length=40
    )


class InboundOverride(BaseModel):
    """One Inbound Interface Check Override row."""

    check: str = Field(description="Inbound check.", examples=["Account has an open case in SUR"], max_length=60)
    action: str = Field(description="Action taken.", examples=["Ignore"], max_length=20)


class ProfeeLocation(BaseModel):
    """One 3M ProFee Location / Default Sending Facility row."""

    location: Code = Field(description="Location mnemonic.", examples=["V.2ET"], max_length=20)
    sending_facility: str = Field(description="Default Sending Facility.", examples=["MCBV"], max_length=20)


class ToolboxFacility(BaseModel):
    """ABS Toolbox Parameters of one facility (Other Vendor and Statistical Desktop tabs; view only)."""

    disable_hcpcs_discrepancy_worklist: YesNo = Field(default=None, description="Disable HCPCS Discrepancy Worklist.", examples=[None])
    batch_grouping: str = Field(default="", description="Batch Grouping.", examples=[""], max_length=20)
    batch_vendor: str = Field(default="", description="Batch Vendor.", examples=[""], max_length=20)
    implementation_date: dt.date | None = Field(default=None, description="Implementation Date.", examples=[None])
    outbound_connections: list[str] = Field(
        default_factory=list, description="ABS to Other Vendor System: Outbound Connection.",
        examples=[["PA ABS Transactions"]], max_length=20,
    )
    outbound_interface: YesNo = Field(default=None, description="Outbound Interface.", examples=[True])
    hl7_version: str = Field(default="", description="HL7 Version.", examples=["2.4"], max_length=10)
    hl7_provider_id_type: str = Field(default="", description="HL7 Provider ID Type.", examples=["Mnemonic"], max_length=20)
    send_for_abstract_status: str = Field(
        default="", description="Send for Abstract Status.", examples=["In Process and Final"], max_length=30
    )
    send_primary_code_set_only: YesNo = Field(default=None, description="Send Primary Code Set Only.", examples=[True])
    status_pv1_observation: str = Field(
        default="", description="Status in PV1|2 for Observation patient.", examples=[""], max_length=20
    )
    enable_final_abs_reg_event: YesNo = Field(
        default=None, description="Enable Final ABS Accts to REG Event Queue.", examples=[True]
    )
    hdm_interface: YesNo = Field(default=None, description="HDM Interface.", examples=[True])
    hdm_charge_interface: YesNo = Field(default=None, description="HDM Charge Interface.", examples=[False])
    first_charge_batch_date: dt.date | None = Field(default=None, description="First Charge Batch Date to Send.", examples=[None])
    run_frequency_minutes: str = Field(default="", description="Run Frequency (Minutes).", examples=[""], max_length=6)
    hdm_outbound_hl7_version: str = Field(default="", description="HDM Outbound HL7 Version.", examples=[""], max_length=10)
    send_ft1_pr1_pairs: YesNo = Field(default=None, description="Send FT1/PR1 Segments in Pairs.", examples=[None])
    allow_edits_final_accounts: YesNo = Field(default=None, description="Allow Edits to Save to Final Accounts.", examples=[True])
    inbound_check_overrides: list[InboundOverride] = Field(
        default_factory=list, description="Inbound Interface Check Override rows.", max_length=20
    )
    read_accident_occurrence_codes: YesNo = Field(default=None, description="Read Accident/Occurrence Codes.", examples=[False])
    read_accident_state: YesNo = Field(default=None, description="Read Accident State.", examples=[False])
    read_condition_codes: YesNo = Field(default=None, description="Read Condition Codes.", examples=[True])
    read_span_codes: YesNo = Field(default=None, description="Read Span Codes.", examples=[False])
    read_value_codes: YesNo = Field(default=None, description="Read Value Codes.", examples=[True])
    profee_interface: YesNo = Field(default=None, description="ProFee Interface.", examples=[None])
    profee_hl7_version: str = Field(default="", description="ProFee HL7 Version.", examples=[""], max_length=10)
    profee_start_date: dt.date | None = Field(default=None, description="ProFee Start Date.", examples=[None])
    profee_send_frequency: str = Field(default="", description="ProFee Send Frequency (Minutes).", examples=[""], max_length=6)
    profee_receiving_application: str = Field(default="", description="Default Receiving Application.", examples=[""], max_length=30)
    profee_sending_facility: str = Field(default="", description="Default Sending Facility.", examples=[""], max_length=30)
    profee_locations: list[ProfeeLocation] = Field(default_factory=list, description="Location / Default Sending Facility rows.", max_length=40)
    compile_statistics: YesNo = Field(default=None, description="Compile Statistics.", examples=[True])
    statistical_purge_delay: str = Field(default="", description="Override Statistical Purge Delay (days).", examples=["180"], max_length=4)
    daily_statistics_start: str = Field(default="", description="Daily Statistics Start.", examples=[""], max_length=10)
    include_converted_accounts: YesNo = Field(default=None, description="Include Converted Accounts.", examples=[None])
    exclude_patient_classes: list[Code] = Field(default_factory=list, description="Exclude Patient Classes.", max_length=20)
    location_all_select: str = Field(default="", description="Location All/Select.", examples=[""], max_length=10)
    stats_excluded_locations: list[Code] = Field(default_factory=list, description="Locations Excluded from the Stats.", max_length=200)
    base_productivity_on: str = Field(default="", description="Coding Days Calculation: Base Productivity On.", examples=["Abstract Status"], max_length=30)
    starting_event: str = Field(default="", description="Coding Days Calculation: Starting Event.", examples=["In Process Status"], max_length=30)
    remove_hold_days: YesNo = Field(default=None, description="Remove Hold Days.", examples=[True])
    remove_days_final_status: YesNo = Field(default=None, description="Remove Days in Final Status.", examples=[True])
    statistic_types: list[str] = Field(default_factory=list, description="Statistic Type (checked).", examples=[["Coder", "Facility"]], max_length=20)


class FacilityItem(BaseModel):
    """A facility of the parameters' Facility list."""

    mnemonic: str = Field(description="MIS Facility mnemonic.", examples=["MCBV"], max_length=16)
    name: str = Field(description="Facility name.", examples=["Marlowe Coast Bayview Hospital"], max_length=80)


class AbsParameters(BaseModel):
    """The whole ABS parameter record (bounded: one record, a few facilities)."""

    last_edited_at: dt.datetime = Field(description="Last Edit (UTC).", examples=["2026-06-03T12:38:00"])
    main: MainParameters = Field(description="Main record settings.")
    age_ranges: list[AgeRange] = Field(description="Statistical Report Age Ranges.")
    disch_dispositions: list[DischargeDisposition] = Field(description="Statistical Discharge Disposition Categories.")
    queries: QueryParameters = Field(description="Queries Read From Other Applications.")
    facilities: list[FacilityItem] = Field(description="Facility list, in screen order.")
    facility_settings: dict[str, FacilitySettings] = Field(description="General / Billing / Corr Queues values per facility mnemonic.")
    encoder: dict[str, EncoderFacility] = Field(description="Other Vendor Encoder Parameters per facility mnemonic.")
    toolbox: dict[str, ToolboxFacility] = Field(description="ABS Toolbox Parameters per facility mnemonic.")
    names: dict[str, dict[str, str]] = Field(
        description="Display names of the coded values: lookup dictionary slug → mnemonic → name.",
        examples=[{"registration-type": {"IN": "Inpatient"}}],
    )


class AbsParametersUpdate(BaseModel):
    """Edit-mode Save. Every section is optional; facility maps replace only the facilities given."""

    main: MainParameters | None = Field(default=None, description="Main record settings.")
    age_ranges: list[AgeRange] | None = Field(default=None, description="Statistical Report Age Ranges.", max_length=30)
    disch_dispositions: list[DischargeDisposition] | None = Field(
        default=None, description="Statistical Discharge Disposition Categories.", max_length=100
    )
    queries: QueryParameters | None = Field(default=None, description="Queries Read From Other Applications.")
    facility_settings: dict[str, FacilitySettings] | None = Field(
        default=None, description="General / Billing / Corr Queues values, by facility mnemonic."
    )
    encoder: dict[str, EncoderFacility] | None = Field(
        default=None, description="Other Vendor Encoder Parameters, by facility mnemonic."
    )
