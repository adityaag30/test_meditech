"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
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

const SORTS: Array<{ value: SignedOutSort; label: string }> = [
  { value: "location_user", label: "Location/User" },
  { value: "name", label: "Name" },
  { value: "terminal_digit", label: "Terminal Digit" },
  { value: "emr_number", label: "EMR Number" },
];

/** Default look-back of the productivity From Date (one year less two days, as the prompt opens). */
const PRODUCTIVITY_LOOKBACK_DAYS = 363;

function minusDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - days));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
}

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
  const home = recordLocatorRoutes.desktop("reports");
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
      <div className={styles.prompt}>{children}</div>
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

function DateRows({ rows, bare = false }: { rows: Array<{ label: string; value: string; set: (v: string) => void }>; bare?: boolean }) {
  const id = useId();
  const [picking, setPicking] = useState<number | null>(null);
  const current = picking !== null ? rows[picking] : undefined;
  return (
    <div className={bare ? styles.contents : styles.promptBox}>
      {rows.map((r, i) => (
        <div key={r.label} className={styles.promptRow}>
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
function PersonList({ label, people, onChange, wide }: { label: string; people: PersonRow[]; onChange: (p: PersonRow[]) => void; wide?: boolean }) {
  const [search, setSearch] = useState<string | null>(null);
  return (
    <div className={wide ? styles.promptListWide : styles.promptList}>
      <EntryListBox
        label={label}
        items={people.map((p) => ({ key: p.id, label: p.name }))}
        onAdd={(text) => setSearch(text)}
        onRemove={(k) => onChange(people.filter((p) => p.id !== k))}
        onLookup={() => setSearch("")}
        rowTools
        wide
      />
      {search !== null ? (
        <PersonLookup
          open
          detailed
          multiple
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
          rowTools
          wide
        />
      </div>
      <PersonList label="User" people={users} onChange={setUsers} wide />
      <div className={styles.promptBox}>
        <DateRows bare rows={[{ label: "Signed Out On/Before", value: onBefore, set: setOnBefore }]} />
        <div className={styles.promptRow}>
          <label htmlFor={`${id}-break`}>
            <span aria-hidden="true">* </span>Page Break for New Location/User
          </label>
          <select id={`${id}-break`} className={styles.textInput} value={pageBreak} aria-required="true" onChange={(e) => setPageBreak(e.target.value)}>
            <option value="" />
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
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
  const today = useToday();
  const [supervisors, setSupervisors] = useState<PersonRow[]>([]);
  const [users, setUsers] = useState<PersonRow[]>([]);
  const [from, setFrom] = useState("");
  const [thru, setThru] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.productivityReport, mutationFetcher<ReportRunOut>);

  useEffect(() => {
    if (!today) return;
    setFrom((v) => v || shortDate(minusDays(today, PRODUCTIVITY_LOOKBACK_DAYS)));
    setThru((v) => v || shortDate(today));
  }, [today]);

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
      <PersonList label="Supervisor" people={supervisors} onChange={setSupervisors} />
      <PersonList label="User" people={users} onChange={setUsers} />
      <DateRows
        rows={[
          { label: "From Date", value: from, set: setFrom },
          { label: "Thru Date", value: thru, set: setThru },
        ]}
      />
    </ReportFrame>
  );
}
