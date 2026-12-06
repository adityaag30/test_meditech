"use client";

import { useEffect, useId, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { KeypadModal } from "@/components/common/KeypadModal";
import { PersonLookup, type PersonRow } from "@/components/common/PersonLookup";
import { RadioBox } from "@/components/common/RoutineFields";
import { EntryListBox } from "@/components/Dictionary/ReportFields";
import { fetcher } from "@/lib/fetcher";
import { parseShortDate } from "@/lib/formatDate";
import { recordLocatorKeys, shortDate, type RecordLocatorContext, type WorklistSource } from "@/lib/recordLocator";
import { requiredLines } from "./errors";
import { LocationLookup, ReasonLookup, RegTypeLookup, ServiceLookup, type PickedEntry } from "./lookups";
import { RecordLocatorScreen } from "./RecordLocatorScreen";
import { WorklistList } from "./WorklistList";
import styles from "./RecordLocator.module.css";

type SelectFrom = WorklistSource | "appointments" | "discharges";
type Lookup = "location" | "user" | "reason" | "priority" | "reg-type" | "service" | null;

const SOURCES: Array<{ value: SelectFrom; label: string }> = [
  { value: "requests", label: "Requests" },
  { value: "signed_out", label: "Signed Out Records" },
  { value: "appointments", label: "Appointments" },
  { value: "discharges", label: "Discharges" },
];

export interface CompiledWorklist {
  source: WorklistSource;
  params: Record<string, string>;
}

const entryItems = (list: PickedEntry[]) => list.map((e) => ({ key: String(e.id), label: e.name }));

/** Worklist mode: Select From criteria, Compile → the compiled list (List / Criteria toggle). */
export function WorklistView() {
  const id = useId();
  const { data: ctx } = useSWR<RecordLocatorContext | undefined>(recordLocatorKeys.context, fetcher<RecordLocatorContext>);
  const [source, setSource] = useState<SelectFrom>("signed_out");
  const [locations, setLocations] = useState<PickedEntry[]>([]);
  const [users, setUsers] = useState<PersonRow[]>([]);
  const [reasons, setReasons] = useState<PickedEntry[]>([]);
  const [priorities, setPriorities] = useState<number[]>([]);
  const [regTypes, setRegTypes] = useState<PickedEntry[]>([]);
  const [services, setServices] = useState<PickedEntry[]>([]);
  const [exclude, setExclude] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [thruDate, setThruDate] = useState("");
  const [lookup, setLookup] = useState<Lookup>(null);
  const [search, setSearch] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [compiled, setCompiled] = useState<CompiledWorklist | null>(null);
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    if (!ctx) return;
    setFromDate((v) => v || shortDate(ctx.worklist_from_date));
    setThruDate((v) => v || shortDate(ctx.today));
  }, [ctx]);

  const open = (which: Lookup) => (text = "") => {
    setSearch(text);
    setLookup(which);
  };
  const close = () => setLookup(null);
  const canCompile = source === "requests" || source === "signed_out";

  const compile = () => {
    const from = parseShortDate(fromDate);
    const thru = parseShortDate(thruDate);
    const missing = [!from ? "From Date on Worklist" : null, !thru ? "Thru Date on Worklist" : null].filter(
      (x): x is string => Boolean(x),
    );
    if (missing.length) {
      setErrors(requiredLines(missing));
      return;
    }
    if (!canCompile || !from || !thru) return;
    const ids = (list: Array<{ id: number | string }>) => list.map((x) => String(x.id)).join(",");
    setCompiled({
      source,
      params: {
        from_date: from,
        thru_date: thru,
        locations: ids(locations),
        users: ids(users),
        reasons: source === "requests" ? ids(reasons) : "",
        priorities: source === "requests" ? priorities.join(",") : "",
      },
    });
    setShowList(true);
  };

  const locationBox = (
    <div className={styles.listFrame}>
      <EntryListBox
        label="Location"
        items={entryItems(locations)}
        onAdd={open("location")}
        onRemove={(k) => setLocations((l) => l.filter((e) => String(e.id) !== k))}
        onLookup={open("location")}
        rowTools
        wide
      />
    </div>
  );
  const dateBox = (
    <div className={styles.dateBox}>
      {(
        [
          ["From Date", fromDate, setFromDate],
          ["Thru Date", thruDate, setThruDate],
        ] as const
      ).map(([label, value, setter]) => (
        <div key={label} className={styles.dateRow}>
          <label htmlFor={`${id}-${label}`}>
            <span aria-hidden="true">* </span>
            {label}
          </label>
          <input
            id={`${id}-${label}`}
            className={styles.textInput}
            value={value}
            aria-required="true"
            autoComplete="off"
            onChange={(e) => setter(e.target.value)}
          />
        </div>
      ))}
    </div>
  );

  return (
    <RecordLocatorScreen
      mode="worklist"
      footer={{
        center: (
          <>
            <Button disabled={!compiled || showList} onClick={() => setShowList(true)}>
              List
            </Button>
            <Button onClick={() => setShowList(false)}>Criteria</Button>
            <Button disabled>Print List</Button>
            <Button disabled={showList || !canCompile} onClick={compile}>
              Compile
            </Button>
          </>
        ),
      }}
    >
      {showList && compiled ? (
        <WorklistList worklist={compiled} />
      ) : (
        <div className={styles.worklist}>
          <RadioBox
            legend="Select From"
            name={`${id}-source`}
            options={SOURCES}
            value={source}
            onChange={setSource}
            className={styles.selectFrom}
          />
          <div className={styles.panels}>
            {locationBox}
            {source === "appointments" ? (
              <>
                <div className={styles.listFrame}>
                  <EntryListBox
                    label="Reg Type"
                    items={entryItems(regTypes)}
                    onAdd={open("reg-type")}
                    onRemove={(k) => setRegTypes((l) => l.filter((e) => String(e.id) !== k))}
                    onLookup={open("reg-type")}
                    rowTools
                    wide
                  />
                </div>
                <div className={styles.listFrame}>
                  <EntryListBox
                    label="Service"
                    items={entryItems(services)}
                    onAdd={open("service")}
                    onRemove={(k) => setServices((l) => l.filter((e) => String(e.id) !== k))}
                    onLookup={open("service")}
                    rowTools
                    wide
                  />
                </div>
                {dateBox}
                <div className={`${styles.dateBox} ${styles.excludeBox}`}>
                  <div className={styles.dateRow}>
                    <label htmlFor={`${id}-exclude`}>Exclude Records Already Signed Out to the Locations Specified Above</label>
                    <select id={`${id}-exclude`} className={styles.textInput} value={exclude} onChange={(e) => setExclude(e.target.value)}>
                      <option value="" />
                      <option value="Y">Yes</option>
                      <option value="N">No</option>
                    </select>
                  </div>
                </div>
              </>
            ) : source === "discharges" ? (
              <>
                <span />
                {dateBox}
              </>
            ) : (
              <>
                <div className={styles.listFrame}>
                  <EntryListBox
                    label="User"
                    items={users.map((u) => ({ key: u.id, label: u.name }))}
                    onAdd={open("user")}
                    onRemove={(k) => setUsers((l) => l.filter((u) => u.id !== k))}
                    onLookup={open("user")}
                    rowTools
                    wide
                  />
                </div>
                {source === "requests" ? (
                  <>
                    <div className={styles.listFrame}>
                      <EntryListBox
                        label="Reason"
                        items={entryItems(reasons)}
                        onAdd={open("reason")}
                        onRemove={(k) => setReasons((l) => l.filter((e) => String(e.id) !== k))}
                        onLookup={open("reason")}
                        rowTools
                        wide
                      />
                    </div>
                    <div className={styles.listFrame}>
                      <EntryListBox
                        label="Priority"
                        items={priorities.map((p) => ({ key: String(p), label: String(p) }))}
                        onAdd={(text) => {
                          const n = Number(text);
                          if (Number.isInteger(n) && n >= 1 && n <= 9) setPriorities((l) => (l.includes(n) ? l : [...l, n]));
                        }}
                        onRemove={(k) => setPriorities((l) => l.filter((p) => String(p) !== k))}
                        onLookup={open("priority")}
                        rowTools
                        wide
                      />
                    </div>
                  </>
                ) : null}
                {dateBox}
              </>
            )}
          </div>
        </div>
      )}

      <LocationLookup open={lookup === "location"} multiple initialSelected={locations} initialSearch={search} onClose={close} onConfirm={setLocations} />
      <ReasonLookup open={lookup === "reason"} multiple initialSelected={reasons} initialSearch={search} onClose={close} onConfirm={setReasons} />
      <RegTypeLookup open={lookup === "reg-type"} multiple initialSelected={regTypes} initialSearch={search} onClose={close} onConfirm={setRegTypes} />
      <ServiceLookup open={lookup === "service"} multiple initialSelected={services} initialSearch={search} onClose={close} onConfirm={setServices} />
      {lookup === "user" ? (
        <PersonLookup
          open
          detailed
          multiple
          initialSearch={search}
          initialSelected={users}
          onClose={close}
          onConfirm={() => undefined}
          onConfirmMany={(people) => {
            setUsers(people);
            close();
          }}
        />
      ) : null}
      <KeypadModal
        open={lookup === "priority"}
        value=""
        label="Priority"
        maxLength={1}
        onClose={close}
        onConfirm={(v) => {
          const n = Number(v);
          if (n >= 1 && n <= 9) setPriorities((l) => (l.includes(n) ? l : [...l, n]));
          close();
        }}
      />
      <ErrorDialog open={errors.length > 0} lines={errors} onClose={() => setErrors([])} />
    </RecordLocatorScreen>
  );
}
