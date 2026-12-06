"use client";

import { useState, type CSSProperties } from "react";
import useSWR from "swr";
import { ButtonLink } from "@/components/common/Button";
import { Tabs } from "@/components/common/Tabs";
import { errorLines } from "@/components/Dictionary/errors";
import { fetcher } from "@/lib/fetcher";
import { formatDateOnly } from "@/lib/formatDate";
import { Fields, Panel, type ParamField } from "./ParamFields";
import { ParamGrid } from "./ParamGrid";
import { FacilityList } from "./ParamLists";
import { modeActions, ParamScreen } from "./ParamScreen";
import { PARAMETERS_KEY, yesNo, type AbsParameters, type ToolboxFacility, type YesNo } from "./types";
import styles from "./Parameters.module.css";

const TABS = [
  { id: "main", label: "Main" },
  { id: "standard", label: "Standard Options" },
  { id: "us", label: "US Options" },
  { id: "vendor", label: "Other Vendor" },
  { id: "scanning", label: "Scanning & Archiving" },
  { id: "normalized", label: "Normalized Data" },
  { id: "stats", label: "Statistical Desktop" },
];

/** Read-only rows: [label, value]. */
function rows(items: Array<[string, string]>): ParamField[] {
  return items.map(([label, text]) => ({ id: label, label, text }));
}

const yn = (v: YesNo) => yesNo(v);
const date = (v: string | null) => (v ? formatDateOnly(v) : "");

function SubTabs({ tabs, selected, onSelect, label }: { tabs: string[]; selected: string; onSelect: (t: string) => void; label: string }) {
  return (
    <div className={styles.subTabs}>
      <Tabs tabs={tabs.map((t) => ({ id: t, label: t }))} selected={selected} onSelect={onSelect} label={label} tabWidth={128} />
    </div>
  );
}

function OtherVendorMain({ t, encoder }: { t: ToolboxFacility; encoder: string }) {
  return (
    <>
      <Fields
        editing={false}
        width={600}
        fields={rows([
          ["Interactive Encoder", encoder],
          ["Disable HCPCS Discrepancy Worklist", yn(t.disable_hcpcs_discrepancy_worklist)],
          ["Batch Grouping", t.batch_grouping],
          ["Batch Vendor", t.batch_vendor],
          ["Implementation Date", date(t.implementation_date)],
        ])}
      />
      <Panel caption="ABS to Other Vendor System" width={600}>
        <ParamGrid label="Outbound Connection" columns={[{ label: "Outbound Connection" }]} rows={t.outbound_connections.map((c) => [c])} selected={0} />
        <Fields
          editing={false}
          fields={rows([
            ["Outbound Interface", yn(t.outbound_interface)],
            ["HL7 Version", t.hl7_version],
            ["HL7 Provider ID Type", t.hl7_provider_id_type],
            ["Send for Abstract Status", t.send_for_abstract_status],
            ["Send Primary Code Set Only", yn(t.send_primary_code_set_only)],
            ["Status in PV1/2 for Observation patient", t.status_pv1_observation],
          ])}
        />
      </Panel>
      <Fields editing={false} width={600} fields={rows([["Enable Final ABS Accts to REG Event Queue", yn(t.enable_final_abs_reg_event)]])} />
    </>
  );
}

function OtherVendorHdm({ t }: { t: ToolboxFacility }) {
  return (
    <>
      <Panel caption="3M HDM Interface" width={800}>
        <Fields
          editing={false}
          width={690}
          fields={rows([
            ["HDM Interface", yn(t.hdm_interface)],
            ["HDM Charge Interface", yn(t.hdm_charge_interface)],
            ["First Charge Batch Date to Send", date(t.first_charge_batch_date)],
            ["Run Frequency (Minutes)", t.run_frequency_minutes],
            ["HDM Outbound HL7 Version", t.hdm_outbound_hl7_version],
            ["Send FT1/PR1 Segments in Pairs", yn(t.send_ft1_pr1_pairs)],
            ["Allow Edits to Save to Final Accounts", yn(t.allow_edits_final_accounts)],
          ])}
        />
        <ParamGrid
          label="Inbound Interface Check Override"
          columns={[{ label: "Inbound Interface Check Override", width: "75%", help: true }, { label: "Action" }]}
          rows={t.inbound_check_overrides.map((o) => [o.check, o.action])}
          selected={0}
          scrollRail
        />
      </Panel>
      <Panel caption="3M HDM Optional Inbound Data" width={690}>
        <Fields
          editing={false}
          helpLabels
          fields={rows([
            ["Read Accident/Occurrence Codes", yn(t.read_accident_occurrence_codes)],
            ["Read Accident State", yn(t.read_accident_state)],
            ["Read Condition Codes", yn(t.read_condition_codes)],
            ["Read Span Codes", yn(t.read_span_codes)],
            ["Read Value Codes", yn(t.read_value_codes)],
          ])}
        />
      </Panel>
      <Panel caption="3M ProFee Interface" width={920}>
        <Fields
          editing={false}
          width={855}
          fields={rows([
            ["ProFee Interface", yn(t.profee_interface)],
            ["HL7 Version", t.profee_hl7_version],
            ["Start Date", date(t.profee_start_date)],
            ["Send Frequency (Minutes)", t.profee_send_frequency],
            ["Default Receiving Application", t.profee_receiving_application],
            ["Default Sending Facility", t.profee_sending_facility],
          ])}
        />
        <ParamGrid
          label="ProFee locations"
          columns={[{ label: "Location", width: "50%" }, { label: "Default Sending Facility" }]}
          rows={t.profee_locations.map((l) => [l.location, l.sending_facility])}
          scrollRail
        />
      </Panel>
    </>
  );
}

function StatisticalDesktop({ t, names, sub, onSub }: { t: ToolboxFacility; names: AbsParameters["names"]; sub: string; onSub: (s: string) => void }) {
  const pc = names["patient-class"] ?? {};
  const loc = names["location"] ?? {};
  return (
    <>
      <Fields
        editing={false}
        width={600}
        fields={rows([
          ["Compile Statistics", yn(t.compile_statistics)],
          ["Override Statistical Purge Delay", t.statistical_purge_delay],
          ["Daily Statistics Start", t.daily_statistics_start],
          ["Include Converted Accounts", yn(t.include_converted_accounts)],
        ])}
      />
      <ParamGrid label="Exclude Patient Classes" columns={[{ label: "Exclude Patient Classes" }]} rows={t.exclude_patient_classes.map((c) => [pc[c] ?? c])} width={600} />
      <Fields editing={false} width={600} fields={rows([["Location All/Select", t.location_all_select]])} />
      <ParamGrid
        label="Locations Excluded from the Stats"
        columns={[{ label: "Locations Excluded from the Stats" }]}
        rows={t.stats_excluded_locations.map((c) => [loc[c] ?? c])}
        width={600}
      />
      <SubTabs tabs={["Coding", "Productivity"]} selected={sub} onSelect={onSub} label="Statistical Desktop sections" />
      {sub === "Productivity" ? (
        <>
          <Panel caption="Coding Days Calculation" width={600}>
            <Fields
              editing={false}
              fields={rows([
                ["Base Productivity On", t.base_productivity_on],
                ["Starting Event", t.starting_event],
                ["Remove Hold Days", yn(t.remove_hold_days)],
                ["Remove Days in Final Status", yn(t.remove_days_final_status)],
              ])}
            />
          </Panel>
          <ParamGrid
            label="Statistic Type"
            columns={[{ label: "Statistic Type", width: "80%" }, { label: "Include", center: true }]}
            rows={t.statistic_types.map((s) => [s, "✓"])}
            visibleRows={8}
            width={360}
          />
        </>
      ) : null}
    </>
  );
}

/** ABS Toolbox Parameters: interface, vendor and statistics options of the parameter record (view only). */
export function ToolboxScreen({ initialTab = "main", initialSub = "Main" }: { initialTab?: string; initialSub?: string }) {
  const { data, error } = useSWR<AbsParameters | undefined>(PARAMETERS_KEY, fetcher);
  const [tab, setTab] = useState(TABS.some((x) => x.id === initialTab) ? initialTab : "main");
  const [vendorSub, setVendorSub] = useState(initialSub);
  const [statsSub, setStatsSub] = useState("Productivity");
  const [facility, setFacility] = useState<string | null>(null);
  const fac = facility ?? data?.facilities[0]?.mnemonic ?? "";
  const t = data?.toolbox[fac];

  let content = null;
  if (data && tab === "main") {
    content = (
      <>
        <Fields editing={false} width={865} fields={rows([["Utilize Submission File Correction Queue Routines", yn(data.main.utilize_subm_correction_queue)]])} />
        <Panel caption="Grouper Version Updates" width={690}>
          <Fields
            editing={false}
            fields={rows([
              ["Load on Background Client", data.main.load_on_background_client],
              ["Number of Worker Jobs", data.main.worker_jobs],
              ["Workspace Threshold (MB)", data.main.workspace_threshold_mb],
            ])}
          />
        </Panel>
      </>
    );
  } else if (data && (tab === "vendor" || tab === "stats")) {
    content = (
      <>
        <FacilityList facilities={data.facilities} selected={fac} onSelect={setFacility} editing={false} width={590} />
        {tab === "vendor" ? (
          <SubTabs tabs={["Main", "3M HDM/ProFee"]} selected={vendorSub} onSelect={setVendorSub} label="Other Vendor sections" />
        ) : null}
        {t && tab === "vendor" && vendorSub === "Main" ? <OtherVendorMain t={t} encoder={data.encoder[fac]?.interactive_encoder ?? ""} /> : null}
        {t && tab === "vendor" && vendorSub !== "Main" ? <OtherVendorHdm t={t} /> : null}
        {t && tab === "stats" ? <StatisticalDesktop t={t} names={data.names} sub={statsSub} onSub={setStatsSub} /> : null}
      </>
    );
  }

  return (
    <ParamScreen
      name="ABS Toolbox Parameters"
      lastEditedAt={data?.last_edited_at}
      actions={modeActions("view", () => undefined, { edit: false })}
      footer={{
        center: <ButtonLink href="/test/abs-parameters/history?from=toolbox">History</ButtonLink>,
        end: <ButtonLink href="/test">Cancel</ButtonLink>,
      }}
    >
      {error ? <p className={styles.status}>{errorLines(error)[0]}</p> : null}
      {data ? (
        <Tabs tabs={TABS} selected={tab} onSelect={setTab} label="ABS Toolbox Parameters sections">
          <div className={styles.workspace}>
            <div className={styles.column} style={{ "--form-left": tab === "main" ? "26vw" : "10.5vw" } as CSSProperties}>
              {content}
            </div>
          </div>
        </Tabs>
      ) : null}
    </ParamScreen>
  );
}
