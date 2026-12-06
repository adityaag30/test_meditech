"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { AppScreen } from "@/components/AppScreen";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { LookupField } from "@/components/common/LookupField";
import { PersonLookup, type PersonRow } from "@/components/common/PersonLookup";
import { PrintDestinationModal, type PrintDestinationChoice } from "@/components/common/PrintDestinationModal";
import { RadioBox } from "@/components/common/RoutineFields";
import { EntryListBox } from "@/components/Dictionary/ReportFields";
import { ChoiceField } from "@/components/ReportPrompt/ChoiceField";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { parseShortDate } from "@/lib/formatDate";
import {
  recordLocatorKeys,
  recordLocatorRoutes,
  shortDate,
  type RecordLocatorContext,
  type ReportRunOut,
  type SignedOutSort,
} from "@/lib/recordLocator";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { apiErrorLines, requiredLines } from "./errors";
import { LocationLookup, type PickedEntry } from "./lookups";
import { RecordLocatorTitle } from "./RecordLocatorScreen";
import styles from "./RecordLocator.module.css";

const PAGE_BREAK_OPTIONS = ["Yes", "No"];

const SORTS: Array<{ value: SignedOutSort; label: string }> = [
  { value: "location_user", label: "Location/User" },
  { value: "name", label: "Name" },
  { value: "terminal_digit", label: "Terminal Digit" },
  { value: "emr_number", label: "EMR Number" },
];

/** Report prompt chrome: title bar, no context strip, an empty panel, Cancel / OK → Print Destination. */
function ReportFrame({
  screen,
  children,
  errors,
  setErrors,
  validate,
  run,
  busy,
}: {
  screen: string;
  children: ReactNode;
  errors: string[];
  setErrors: (lines: string[]) => void;
  validate: () => string[];
  run: (choice: PrintDestinationChoice) => Promise<void>;
  busy: boolean;
}) {
  const router = useRouter();
  const user = useCurrentUser();
  const [destination, setDestination] = useState(false);
  const promptRef = useRef<HTMLDivElement>(null);
  const home = recordLocatorRoutes.desktop("reports");

  // The prompt opens with its first entry row active.
  useEffect(() => {
    promptRef.current?.querySelector<HTMLInputElement>("input:not([disabled])")?.focus();
  }, []);
  return (
    <AppScreen
      title={<RecordLocatorTitle screen={screen} />}
      titleBar={{ closeHref: home, userInitials: user?.initials }}
      hideContext
      showClock={false}
      panelWidth={150}
      footer={{
        end: (
          <>
            <Button onClick={() => router.push(home)}>Cancel</Button>
            <Button
              onClick={() => {
                const missing = validate();
                if (missing.length) setErrors(requiredLines(missing));
                else setDestination(true);
              }}
            >
              OK
            </Button>
          </>
        ),
      }}
    >
      <div ref={promptRef} className={styles.prompt}>
        {children}
      </div>
      <PrintDestinationModal
        open={destination}
        busy={busy}
        onClose={() => setDestination(false)}
        onConfirm={(choice) => {
          void run(choice).finally(() => setDestination(false));
        }}
      />
      <ErrorDialog open={errors.length > 0} lines={errors} onClose={() => setErrors([])} />
    </AppScreen>
  );
}

function DateRows({
  rows,
  bare = false,
  compact = false,
}: {
  rows: Array<{ label: string; value: string; set: (v: string) => void }>;
  bare?: boolean;
  /** Inputs start right after the labels instead of in a wide label column. */
  compact?: boolean;
}) {
  const id = useId();
  const [picking, setPicking] = useState<number | null>(null);
  const current = picking !== null ? rows[picking] : undefined;
  return (
    <div className={bare ? styles.contents : styles.promptBox}>
      {rows.map((r, i) => (
        <div key={r.label} className={compact ? `${styles.promptRow} ${styles.promptRowCompact}` : styles.promptRow}>
          <label htmlFor={`${id}-${i}`}>
            <span aria-hidden="true">* </span>
            {r.label}
          </label>
          <LookupField
            id={`${id}-${i}`}
            lookupLabel={`Pick ${r.label}`}
            value={r.value}
            aria-required="true"
            autoComplete="off"
            onChange={(e) => r.set(e.target.value)}
            onLookup={() => setPicking(i)}
          />
        </div>
      ))}
      <DateModal
        open={Boolean(current)}
        value={current ? parseShortDate(current.value) : null}
        onClose={() => setPicking(null)}
        onConfirm={(iso) => {
          current?.set(shortDate(iso));
          setPicking(null);
        }}
      />
    </div>
  );
}

/** Multiple-person list (User / Supervisor) backed by the Person Lookup. */
function PersonList({
  label,
  people,
  onChange,
  wide,
  rowTools = true,
  lookupTitle,
}: {
  label: string;
  /** Lookup title naming the field's role ("Supervisor Lookup"); Person Lookup by default. */
  lookupTitle?: string;
  people: PersonRow[];
  onChange: (p: PersonRow[]) => void;
  wide?: boolean;
  /** "+ ×" under the list (removing is also done by unselecting in the lookup). */
  rowTools?: boolean;
}) {
  const [search, setSearch] = useState<string | null>(null);
  return (
    <div className={wide ? styles.promptListWide : styles.promptList}>
      <EntryListBox
        label={label}
        items={people.map((p) => ({ key: p.id, label: p.name }))}
        onAdd={(text) => setSearch(text)}
        onRemove={(k) => onChange(people.filter((p) => p.id !== k))}
        onLookup={() => setSearch("")}
        rowTools={rowTools}
        wide
      />
      {search !== null ? (
        <PersonLookup
          open
          detailed
          multiple
          title={lookupTitle}
          initialSearch={search}
          initialSelected={people}
          onClose={() => setSearch(null)}
          onConfirm={() => undefined}
          onConfirmMany={(list) => {
            onChange(list);
            setSearch(null);
          }}
        />
      ) : null}
    </div>
  );
}

function useToday(): string {
  const { data: ctx } = useSWR<RecordLocatorContext | undefined>(recordLocatorKeys.context, fetcher<RecordLocatorContext>);
  return ctx?.today ?? "";
}

/** Signed Out Records Report prompt: Location / User lists, cut-off date, page break, Sort By. */
export function SignedOutReportScreen() {
  const id = useId();
  const router = useRouter();
  const today = useToday();
  const [locations, setLocations] = useState<PickedEntry[]>([]);
  const [users, setUsers] = useState<PersonRow[]>([]);
  const [onBefore, setOnBefore] = useState("");
  const [pageBreak, setPageBreak] = useState("Yes");
  const [sort, setSort] = useState<SignedOutSort>("location_user");
  const [locSearch, setLocSearch] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.signedOutReport, mutationFetcher<ReportRunOut>);

  useEffect(() => {
    if (today) setOnBefore((v) => v || shortDate(today));
  }, [today]);

  const validate = () =>
    [
      parseShortDate(onBefore) ? null : "Signed Out On/Before on Report",
      pageBreak ? null : "Page Break for New Location/User on Report",
    ].filter((x): x is string => Boolean(x));

  const run = async (choice: PrintDestinationChoice) => {
    try {
      const out = await trigger({
        location_ids: locations.map((l) => l.id),
        user_ids: users.map((u) => Number(u.id)),
        signed_out_on_before: parseShortDate(onBefore),
        page_break: pageBreak === "Yes",
        sort_by: sort,
        destination: choice.destination,
        copies: choice.copies,
      });
      if (out) router.push(recordLocatorRoutes.signedOutPreview(out.id));
    } catch (err) {
      setErrors(apiErrorLines(err));
    }
  };

  return (
    <ReportFrame screen="Signed Out Records Report" errors={errors} setErrors={setErrors} validate={validate} run={run} busy={isMutating}>
      <div className={styles.promptList}>
        <EntryListBox
          label="Location"
          items={locations.map((l) => ({ key: String(l.id), label: l.name }))}
          onAdd={(text) => setLocSearch(text)}
          onRemove={(k) => setLocations((l) => l.filter((e) => String(e.id) !== k))}
          onLookup={() => setLocSearch("")}
          rowTools={false}
          wide
        />
      </div>
      <PersonList label="User" people={users} onChange={setUsers} wide />
      <div className={styles.promptBox}>
        <DateRows bare rows={[{ label: "Signed Out On/Before", value: onBefore, set: setOnBefore }]} />
        <div className={styles.promptRow}>
          <span id={`${id}-break`}>
            <span aria-hidden="true">* </span>Page Break for New Location/User
          </span>
          <ChoiceField labelId={`${id}-break`} value={pageBreak} options={PAGE_BREAK_OPTIONS} onChange={setPageBreak} keepCase />
        </div>
      </div>
      <RadioBox legend="Sort By" name={`${id}-sort`} options={SORTS} value={sort} onChange={setSort} />
      <LocationLookup
        open={locSearch !== null}
        multiple
        initialSelected={locations}
        initialSearch={locSearch ?? ""}
        onClose={() => setLocSearch(null)}
        onConfirm={setLocations}
      />
    </ReportFrame>
  );
}

/** Record Locator Productivity Report prompt: Supervisor / User lists and a From–Thru range. */
export function ProductivityReportScreen() {
  const router = useRouter();
  const [supervisors, setSupervisors] = useState<PersonRow[]>([]);
  const [users, setUsers] = useState<PersonRow[]>([]);
  const [from, setFrom] = useState("");
  const [thru, setThru] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.productivityReport, mutationFetcher<ReportRunOut>);

  const validate = () =>
    [parseShortDate(from) ? null : "From Date on Report", parseShortDate(thru) ? null : "Thru Date on Report"].filter(
      (x): x is string => Boolean(x),
    );

  const run = async (choice: PrintDestinationChoice) => {
    try {
      const out = await trigger({
        supervisor_ids: supervisors.map((p) => Number(p.id)),
        user_ids: users.map((p) => Number(p.id)),
        from_date: parseShortDate(from),
        thru_date: parseShortDate(thru),
        destination: choice.destination,
        copies: choice.copies,
      });
      if (out) router.push(recordLocatorRoutes.productivityPreview(out.id));
    } catch (err) {
      setErrors(apiErrorLines(err));
    }
  };

  return (
    <ReportFrame screen="Record Locator Productivity Report" errors={errors} setErrors={setErrors} validate={validate} run={run} busy={isMutating}>
      <PersonList label="Supervisor" lookupTitle="Supervisor Lookup" people={supervisors} onChange={setSupervisors} />
      <PersonList label="User" people={users} onChange={setUsers} rowTools={false} />
      <DateRows
        compact
        rows={[
          { label: "From Date", value: from, set: setFrom },
          { label: "Thru Date", value: thru, set: setThru },
        ]}
      />
    </ReportFrame>
  );
}
