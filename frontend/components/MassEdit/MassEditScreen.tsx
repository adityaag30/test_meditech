"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useSWRConfig } from "swr";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { FacilityLookup } from "@/components/common/FacilityLookup";
import { LookupModal, type LookupSort } from "@/components/common/LookupModal";
import { RadioBox } from "@/components/common/RoutineFields";
import { errorLines } from "@/components/Dictionary/errors";
import { dictionaryKeys, type EntrySummary } from "@/lib/dictionaries/api";
import { mutationFetcher } from "@/lib/fetcher";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { EMPTY_REHAB, RehabOptions, type RehabForm } from "./RehabOptions";
import { SelectionPanel } from "./SelectionPanel";
import { MASS_EDIT_ENDPOINT, type MassEditResult, type PickedItem, type RehabScreenMassEdit, type Selection } from "./types";
import styles from "./MassEdit.module.css";

const MAIN_MENU = "/test";
type Lookup = "classes" | "facilities" | "screen" | "recipient";
type EditOption = "filter_rfv" | "rehab_screen";

const toPicked = (e: EntrySummary): PickedItem => ({ id: e.mnemonic, mnemonic: e.mnemonic, name: e.name });

/** ABS Dictionary Mass Edit Routine: apply one screen edit to many Patient Class entries. */
export function MassEditScreen() {
  const id = useId();
  const router = useRouter();
  const user = useCurrentUser();
  const { mutate } = useSWRConfig();
  const [classSelection, setClassSelection] = useState<Selection>("all");
  const [classes, setClasses] = useState<PickedItem[]>([]);
  const [facilitySelection, setFacilitySelection] = useState<Selection>("all");
  const [facilities, setFacilities] = useState<PickedItem[]>([]);
  const [option, setOption] = useState<EditOption>("filter_rfv");
  const [rehab, setRehab] = useState<RehabForm>(EMPTY_REHAB);
  const [active, setActive] = useState<"screen" | "recipient" | null>(null);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const missing = [
      !rehab.label.trim() && "Label",
      rehab.sendMessage !== "No" && !rehab.recipientGroup && "Workload Recipient Group",
      classSelection === "select" && !classes.length && "Patient Classes",
      facilitySelection === "select" && !facilities.length && "Facilities",
    ].filter((f): f is string => Boolean(f));
    if (missing.length) {
      setErrors([
        missing.length === 1 ? "A field needs to be filled in." : `${missing.length} fields need to be filled in.`,
        ...missing.map((f) => `${f} on ABS Dictionary Mass Edit`),
      ]);
      return;
    }
    const body: RehabScreenMassEdit = {
      patient_class_selection: classSelection,
      patient_classes: classes.map((c) => c.mnemonic),
      facility_selection: facilitySelection,
      facilities: facilities.map((f) => f.mnemonic),
      hot_key: rehab.hotKey.toUpperCase(),
      label: rehab.label.trim(),
      customer_defined_screen: rehab.screen?.mnemonic ?? "",
      send_message: rehab.sendMessage,
      workload_recipient_group: rehab.recipientGroup?.mnemonic ?? "",
      email_notification: rehab.emailNotification === "" ? null : rehab.emailNotification === "Yes",
      existing_screens: rehab.existing,
    };
    setSaving(true);
    try {
      await mutationFetcher<MassEditResult>(MASS_EDIT_ENDPOINT, { arg: { ...body } });
      await mutate((key) => typeof key === "string" && key.includes("/api/dictionaries/patient-class/"));
      router.push(MAIN_MENU);
    } catch (err) {
      setErrors(errorLines(err));
    } finally {
      setSaving(false);
    }
  };

  const entryLookup = (slug: string, title: string, sorts: LookupSort[], target: "screen" | "recipient") => (
    <LookupModal<PickedItem, EntrySummary>
      open={lookup === target}
      title={title}
      onClose={() => setLookup(null)}
      defaultSort="name"
      sortOptions={sorts}
      buildKey={({ search, sort, cursor }) => dictionaryKeys.entries(slug, { search, sort, status: "active", cursor, limit: 20 })}
      transform={toPicked}
      columns={[
        { key: "name", label: "Name", width: "minmax(0, 1fr)" },
        { key: "mnemonic", label: "Mnemonic", width: "150px" },
      ]}
      getId={(r) => r.id}
      onConfirm={(rows) => {
        if (rows[0]) setRehab({ ...rehab, ...(target === "screen" ? { screen: rows[0] } : { recipientGroup: rows[0] }) });
        setLookup(null);
      }}
    />
  );

  return (
    <AppScreen
      title={
        <>
          <b>ABS Dictionary Mass Edit Routine</b> (EF2 TEST - TEST)
        </>
      }
      titleBar={{ closeHref: MAIN_MENU, userInitials: user?.initials }}
      hideContext
      actions={[]}
      actionsLabel="ABS Dictionary Mass Edit Routine"
      footer={{
        end: (
          <>
            <Button onClick={() => router.push(MAIN_MENU)}>Cancel</Button>
            <Button onClick={onSave} disabled={saving || option !== "rehab_screen"}>
              Save
            </Button>
          </>
        ),
      }}
    >
      <div className={styles.form}>
        <RadioBox
          legend="Update Dictionary"
          name={`${id}-dictionary`}
          value="patient-class"
          onChange={() => undefined}
          options={[{ value: "patient-class", label: "Patient Class" }]}
          className={styles.updateDictionary}
        />
        <div className={styles.selections}>
          <SelectionPanel
            allLabel="All Patient Classes"
            selectLabel="Select Patient Classes"
            excludeTitle="Exclude Patient Classes"
            includeTitle="Patient Classes"
            selection={classSelection}
            onSelection={(s) => {
              setClassSelection(s);
              setClasses([]);
            }}
            items={classes}
            onOpenLookup={() => setLookup("classes")}
            onRemove={(rid) => setClasses(classes.filter((c) => c.id !== rid))}
          />
          <SelectionPanel
            allLabel="All Facilities"
            selectLabel="Select Facilities"
            excludeTitle="Exclude Facilities"
            includeTitle="Facilities"
            selection={facilitySelection}
            onSelection={(s) => {
              setFacilitySelection(s);
              setFacilities([]);
            }}
            items={facilities}
            onOpenLookup={() => setLookup("facilities")}
            onRemove={(rid) => setFacilities(facilities.filter((f) => f.id !== rid))}
            className={styles.facilities}
          />
        </div>
        <RadioBox
          legend="Edit Options"
          name={`${id}-option`}
          value={option}
          onChange={setOption}
          options={[
            { value: "filter_rfv", label: "Filter Reason For Visit Dx Codes" },
            { value: "rehab_screen", label: "Add Inpatient Rehab Dxs Screen" },
          ]}
          className={styles.editOptions}
        />
        {option === "rehab_screen" ? (
          <RehabOptions
            form={rehab}
            onChange={setRehab}
            active={active}
            onActive={setActive}
            onPickScreen={() => setLookup("screen")}
            onPickRecipient={() => setLookup("recipient")}
          />
        ) : null}
      </div>

      <LookupModal<PickedItem, EntrySummary>
        open={lookup === "classes"}
        title="Patient Class Lookup"
        onClose={() => setLookup(null)}
        multiple
        defaultSort="name"
        initialSelected={classes}
        buildKey={({ search, sort, cursor }) =>
          dictionaryKeys.entries("patient-class", { search, sort, status: "active", cursor, limit: 20 })
        }
        transform={toPicked}
        columns={[
          { key: "name", label: "Name", width: "minmax(0, 1fr)" },
          { key: "mnemonic", label: "Mnemonic", width: "130px" },
        ]}
        getId={(r) => r.id}
        onConfirm={(rows) => {
          setClasses(rows);
          setLookup(null);
        }}
      />
      <FacilityLookup
        hospitalsOnly
        defaultSort="name"
        open={lookup === "facilities"}
        onClose={() => setLookup(null)}
        initialSelected={facilities.map((f) => ({ id: f.id, mnemonic: f.mnemonic, name: f.name, him_dept: "", acct_prefix: "" }))}
        onConfirm={(rows) => {
          setFacilities(rows.map((f) => ({ id: f.id, mnemonic: f.mnemonic, name: f.name })));
          setLookup(null);
        }}
      />
      {entryLookup("customer-defined-screen", "Customer-Defined Screen Lookup", ["identifier", "mnemonic", "name", "any_word"], "screen")}
      {entryLookup("message-task-recipient-group", "Message/Task Recipient Group Dictionary", ["identifier", "mnemonic", "name"], "recipient")}
      <ErrorDialog open={errors !== null} onClose={() => setErrors(null)} lines={errors ?? []} />
    </AppScreen>
  );
}
