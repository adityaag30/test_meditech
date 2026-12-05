"use client";

import { useId, useState, type ReactNode } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { Button } from "@/components/common/Button";
import { DateModal } from "@/components/common/DateModal";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { KeypadModal } from "@/components/common/KeypadModal";
import { LookupField } from "@/components/common/LookupField";
import { PersonLookup, type PersonRow } from "@/components/common/PersonLookup";
import { useToast } from "@/components/common/Toast";
import { col, TitledGrid } from "@/components/CoderDesktop/GridViews";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { parseShortDate } from "@/lib/formatDate";
import {
  isRecordLocatorReadKey,
  recordLocatorKeys,
  shortDate,
  type RecordLocatorContext,
  type RecordStatus,
  type SingleAction,
} from "@/lib/recordLocator";
import { apiErrorLines, portionCount, requiredLines } from "./errors";
import { LocationLookup, ReasonLookup, type PickedEntry } from "./lookups";
import { RecordLocatorScreen } from "./RecordLocatorScreen";
import { RecordBox, type Portion } from "./RecordBox";
import { StatusGrid } from "./StatusGrid";
import styles from "./RecordLocator.module.css";

/** Frame of a single-mode function: Record box, body, error / cancel dialogs and Cancel / Save. */
function SingleFrame({
  status,
  action,
  children,
  dirty,
  busy,
  errors,
  setErrors,
  onReset,
  onSave,
}: {
  status: RecordStatus;
  action: SingleAction;
  children: ReactNode;
  dirty: boolean;
  busy: boolean;
  errors: string[];
  setErrors: (lines: string[]) => void;
  onReset: () => void;
  onSave?: () => void;
}) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  return (
    <RecordLocatorScreen
      mode="single"
      action={action}
      record={status}
      banner={status}
      footer={{
        end: onSave ? (
          <>
            <Button onClick={() => (dirty ? setConfirmCancel(true) : onReset())}>Cancel</Button>
            <Button disabled={busy} onClick={onSave}>
              Save
            </Button>
          </>
        ) : undefined,
      }}
    >
      <div className={styles.single}>{children}</div>
      <ErrorDialog open={errors.length > 0} lines={errors} onClose={() => setErrors([])} />
      <ErrorDialog
        open={confirmCancel}
        lines={["Changes will not be saved."]}
        onClose={() => setConfirmCancel(false)}
        onYes={() => {
          setConfirmCancel(false);
          onReset();
        }}
      />
    </RecordLocatorScreen>
  );
}

/** A checkbox per row (Return / Cancel Req pick lists). */
function PickBox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <input type="checkbox" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} />;
}

const toggle = (list: number[], id: number, on: boolean) => (on ? [...list, id] : list.filter((x) => x !== id));

/** Return: tick the open sign-outs that came back to the file room. */
export function ReturnAction({ status }: { status: RecordStatus }) {
  const toast = useToast();
  const { mutate } = useSWRConfig();
  const [picked, setPicked] = useState<number[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.returns, mutationFetcher<{ returned: number }>);
  const save = async () => {
    if (!picked.length) {
      setErrors(requiredLines(["Portion on Return"]));
      return;
    }
    try {
      const res = await trigger({ signout_ids: picked });
      await mutate(isRecordLocatorReadKey);
      setPicked([]);
      toast.show(portionCount(res?.returned ?? picked.length, "returned"));
    } catch (err) {
      setErrors(apiErrorLines(err));
    }
  };
  return (
    <SingleFrame
      status={status}
      action="return"
      dirty={picked.length > 0}
      busy={isMutating}
      errors={errors}
      setErrors={setErrors}
      onReset={() => setPicked([])}
      onSave={save}
    >
      <RecordBox status={status} showPortion={false} />
      <StatusGrid
        title="Currently Signed Out"
        minRows={8}
        columns={[
          { label: "Return", width: "60px" },
          { label: "Portion", width: "minmax(160px, 2fr)" },
          { label: "Signed Out To", width: "minmax(140px, 2fr)" },
          { label: "Date Out", width: "80px" },
          { label: "Comment", width: "minmax(100px, 2fr)" },
        ]}
        rows={status.signed_out.map((s) => [
          <PickBox
            key="pick"
            label={`Return ${s.portion}`}
            checked={picked.includes(s.id)}
            onChange={(on) => setPicked((l) => toggle(l, s.id, on))}
          />,
          s.portion,
          s.signed_out_to,
          shortDate(s.date_out),
          s.comment,
        ])}
      />
    </SingleFrame>
  );
}

/** Cancel Req: tick the pending requests to cancel. */
export function CancelRequestsAction({ status }: { status: RecordStatus }) {
  const toast = useToast();
  const { mutate } = useSWRConfig();
  const [picked, setPicked] = useState<number[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.cancelRequests, mutationFetcher<{ cancelled: number }>);
  const save = async () => {
    if (!picked.length) {
      setErrors(requiredLines(["Request on CancelRequest"]));
      return;
    }
    try {
      const res = await trigger({ request_ids: picked });
      await mutate(isRecordLocatorReadKey);
      setPicked([]);
      toast.show(`${res?.cancelled ?? picked.length} ${(res?.cancelled ?? picked.length) === 1 ? "request" : "requests"} cancelled.`);
    } catch (err) {
      setErrors(apiErrorLines(err));
    }
  };
  return (
    <SingleFrame
      status={status}
      action="cancel-req"
      dirty={picked.length > 0}
      busy={isMutating}
      errors={errors}
      setErrors={setErrors}
      onReset={() => setPicked([])}
      onSave={save}
    >
      <RecordBox status={status} showPortion={false} />
      <StatusGrid
        title="Pending Requests"
        minRows={8}
        columns={[
          { label: "Cancel", width: "60px" },
          { label: "Portion", width: "minmax(160px, 2fr)" },
          { label: "Requester", width: "minmax(120px, 2fr)" },
          { label: "Reason", width: "minmax(100px, 1fr)" },
          { label: "Pri", width: "36px" },
          { label: "Date Needed", width: "96px" },
        ]}
        rows={status.pending_requests.map((r) => [
          <PickBox
            key="pick"
            label={`Cancel request for ${r.portion}`}
            checked={picked.includes(r.id)}
            onChange={(on) => setPicked((l) => toggle(l, r.id, on))}
          />,
          r.portion,
          r.requester,
          r.reason,
          String(r.priority),
          shortDate(r.date_needed),
        ])}
      />
    </SingleFrame>
  );
}

interface RequestForm {
  portion: Portion;
  requester: PersonRow | null;
  location: PickedEntry | null;
  reason: PickedEntry | null;
  priority: string;
  dateNeeded: string;
  comment: string;
}

const EMPTY_REQUEST: RequestForm = {
  portion: null,
  requester: null,
  location: null,
  reason: null,
  priority: "",
  dateNeeded: "",
  comment: "",
};

/** Request: ask for a portion to be pulled for a requester. */
export function RequestAction({ status }: { status: RecordStatus }) {
  const id = useId();
  const toast = useToast();
  const { mutate } = useSWRConfig();
  const { data: ctx } = useSWR<RecordLocatorContext | undefined>(recordLocatorKeys.context, fetcher<RecordLocatorContext>);
  const [form, setForm] = useState<RequestForm>(EMPTY_REQUEST);
  const [lookup, setLookup] = useState<"requester" | "location" | "reason" | "priority" | "date" | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.requests, mutationFetcher<{ id: number }>);
  const set = (patch: Partial<RequestForm>) => setForm((f) => ({ ...f, ...patch }));
  const close = () => setLookup(null);
  const dirty = JSON.stringify(form) !== JSON.stringify(EMPTY_REQUEST);

  const save = async () => {
    const due = parseShortDate(form.dateNeeded);
    const missing = [
      form.portion ? null : "Portion on Request",
      form.requester ? null : "Requester on Request",
      form.reason ? null : "Reason on Request",
      form.priority ? null : "Priority on Request",
      due ? null : "Date Needed on Request",
    ].filter((x): x is string => Boolean(x));
    if (missing.length) {
      setErrors(requiredLines(missing));
      return;
    }
    try {
      await trigger({
        portion_id: form.portion?.id ?? null,
        requester_id: form.requester ? Number(form.requester.id) : null,
        location_id: form.location?.id ?? null,
        reason_id: form.reason?.id ?? null,
        priority: Number(form.priority),
        date_needed: due,
        comment: form.comment,
      });
      await mutate(isRecordLocatorReadKey);
      toast.show(`Request entered for ${form.portion?.label ?? "the portion"}.`);
      setForm(EMPTY_REQUEST);
    } catch (err) {
      setErrors(apiErrorLines(err));
    }
  };

  const field = (key: string, label: string, control: ReactNode, required = false) => (
    <div className={styles.formRow}>
      <label className={styles.formLabel} htmlFor={`${id}-${key}`}>
        {required ? <span aria-hidden="true">* </span> : null}
        {label}
      </label>
      {control}
    </div>
  );
  const lookupField = (key: string, label: string, value: string, which: typeof lookup, required: boolean, cls = styles.wideField) =>
    field(
      key,
      label,
      <LookupField
        id={`${id}-${key}`}
        className={cls}
        lookupLabel={`Look up ${label}`}
        value={value}
        readOnly
        aria-required={required || undefined}
        onKeyDown={(e) => {
          if (e.key === "Enter") setLookup(which);
        }}
        onLookup={() => setLookup(which)}
      />,
      required,
    );

  return (
    <SingleFrame
      status={status}
      action="request"
      dirty={dirty}
      busy={isMutating}
      errors={errors}
      setErrors={setErrors}
      onReset={() => setForm(EMPTY_REQUEST)}
      onSave={save}
    >
      <RecordBox status={status} portion={form.portion} onPortion={(p) => set({ portion: p })} />
      <div className={styles.signOutPanel}>
        <h3 className={styles.panelCaption}>Request Record</h3>
        <div className={styles.formRows}>
          {lookupField("requester", "Requester", form.requester?.name ?? "", "requester", true)}
          {lookupField("location", "Location", form.location?.name ?? "", "location", false)}
          {lookupField("reason", "Reason", form.reason?.name ?? "", "reason", true)}
          {lookupField("priority", "Priority", form.priority, "priority", true, styles.dateField)}
          {field(
            "date",
            "Date Needed",
            <LookupField
              id={`${id}-date`}
              className={styles.dateField}
              lookupLabel="Pick Date Needed"
              value={form.dateNeeded}
              aria-required="true"
              placeholder={ctx ? shortDate(ctx.today) : undefined}
              onChange={(e) => set({ dateNeeded: e.target.value })}
              onLookup={() => setLookup("date")}
            />,
            true,
          )}
          {field(
            "comment",
            "Comment",
            <input
              id={`${id}-comment`}
              className={`${styles.textInput} ${styles.wideField}`}
              value={form.comment}
              maxLength={80}
              autoComplete="off"
              onChange={(e) => set({ comment: e.target.value })}
            />,
          )}
        </div>
      </div>
      <StatusGrid
        title="Pending Requests"
        columns={[
          { label: "Portion", width: "minmax(160px, 2fr)" },
          { label: "Requester", width: "minmax(120px, 2fr)" },
          { label: "Date Needed", width: "96px" },
        ]}
        rows={status.pending_requests.map((r) => [r.portion, r.requester, shortDate(r.date_needed)])}
      />

      {lookup === "requester" ? (
        <PersonLookup
          open
          detailed
          onClose={close}
          onConfirm={(person) => {
            close();
            set({ requester: person });
          }}
        />
      ) : null}
      <LocationLookup open={lookup === "location"} onClose={close} onConfirm={(rows) => rows[0] && set({ location: rows[0] })} />
      <ReasonLookup open={lookup === "reason"} onClose={close} onConfirm={(rows) => rows[0] && set({ reason: rows[0] })} />
      <KeypadModal
        open={lookup === "priority"}
        value={form.priority}
        label="Priority"
        maxLength={1}
        onClose={close}
        onConfirm={(v) => {
          const n = Number(v);
          if (Number.isInteger(n) && n >= 1 && n <= 9) set({ priority: String(n) });
          close();
        }}
      />
      <DateModal
        open={lookup === "date"}
        value={parseShortDate(form.dateNeeded) ?? (ctx?.today ?? null)}
        onClose={close}
        onConfirm={(iso) => {
          close();
          set({ dateNeeded: shortDate(iso) });
        }}
      />
    </SingleFrame>
  );
}

/** Record Inquiry: permanent locations, sign-outs and pending requests of the record (read-only). */
export function InquiryAction({ status }: { status: RecordStatus }) {
  const [errors, setErrors] = useState<string[]>([]);
  return (
    <SingleFrame status={status} action="inquiry" dirty={false} busy={false} errors={errors} setErrors={setErrors} onReset={() => undefined}>
      <RecordBox status={status} showPortion={false} />
      <TitledGrid
        title="Permanent Record Locations"
        size="medium"
        visibleRows={Math.max(1, status.permanent_locations.length)}
        columns={[col("Portion", 270), col("From Date", 55), col("Thru Date", 55), col("Location", 210), col("Comment", 200)]}
        rows={status.permanent_locations.map((p) => [p.portion, shortDate(p.from_date), shortDate(p.thru_date), p.location, p.comment])}
      />
      <TitledGrid
        title="Signed Out Portions"
        size="wide"
        visibleRows={Math.max(1, status.signed_out.length)}
        columns={[col("Portion", 270), col("Signed Out To", 320), col("Date Out", 55), col("Comment", 300)]}
        rows={status.signed_out.map((s) => [s.portion, s.signed_out_to, shortDate(s.date_out), s.comment])}
      />
      <TitledGrid
        title="Pending Requests"
        size="wide"
        visibleRows={Math.max(1, status.pending_requests.length)}
        columns={[col("Portion", 220), col("Requested By", 215), col("Reason", 210), col("Date Needed", 70), col("Comment", 200)]}
        rows={status.pending_requests.map((r) => [r.portion, r.requester, r.reason, shortDate(r.date_needed), r.comment])}
      />
    </SingleFrame>
  );
}
