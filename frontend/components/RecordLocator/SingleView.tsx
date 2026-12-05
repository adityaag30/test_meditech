"use client";

import { useEffect, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { useToast } from "@/components/common/Toast";
import { fetcher, mutationFetcher } from "@/lib/fetcher";
import { parseShortDate } from "@/lib/formatDate";
import {
  isRecordLocatorReadKey,
  recordLocatorKeys,
  shortDate,
  type RecordLocatorContext,
  type RecordStatus,
  type SignOutResult,
  type SingleAction,
} from "@/lib/recordLocator";
import { apiErrorLines, requiredLines } from "./errors";
import { RecordBox, type Portion } from "./RecordBox";
import { RecordLocatorScreen } from "./RecordLocatorScreen";
import { SignOutFields, targetErrors, EMPTY_TARGET, type SignOutTarget } from "./SignOutFields";
import { CancelRequestsAction, InquiryAction, RequestAction, ReturnAction } from "./SingleActions";
import { StatusGrid } from "./StatusGrid";
import styles from "./RecordLocator.module.css";

/** Single mode: one patient's record; the function picked in the panel (Sign Out by default). */
export function SingleView({ mrn, action }: { mrn: string; action: SingleAction }) {
  const { data: status } = useSWR<RecordStatus | undefined>(mrn ? recordLocatorKeys.status(mrn) : null, fetcher<RecordStatus>);
  if (status && action === "return") return <ReturnAction status={status} />;
  if (status && action === "request") return <RequestAction status={status} />;
  if (status && action === "cancel-req") return <CancelRequestsAction status={status} />;
  if (status && action === "inquiry") return <InquiryAction status={status} />;
  return <SignOutAction status={status} />;
}

function SignOutAction({ status }: { status?: RecordStatus }) {
  const toast = useToast();
  const { mutate } = useSWRConfig();
  const { data: ctx } = useSWR<RecordLocatorContext | undefined>(recordLocatorKeys.context, fetcher<RecordLocatorContext>);
  const [portion, setPortion] = useState<Portion>(null);
  const [target, setTarget] = useState<SignOutTarget>(EMPTY_TARGET);
  const [errors, setErrors] = useState<string[]>([]);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { trigger, isMutating } = useSWRMutation(recordLocatorKeys.signouts, mutationFetcher<SignOutResult>);
  const today = ctx ? shortDate(ctx.today) : "";
  useEffect(() => {
    if (today && status) setTarget((t) => (t.dateOut ? t : { ...t, dateOut: today }));
  }, [today, status]);
  const reset = () => {
    setPortion(null);
    setTarget({ ...EMPTY_TARGET, dateOut: today });
  };

  const save = async () => {
    if (!status) return;
    const missing = [...(portion ? [] : ["Portion on SignOut"]), ...targetErrors(target, "SignOut")];
    if (missing.length) {
      setErrors(requiredLines(missing));
      return;
    }
    try {
      await trigger({
        location_id: target.location?.id ?? null,
        user_id: target.user ? Number(target.user.id) : null,
        date_out: parseShortDate(target.dateOut),
        comment: target.comment,
        form: "SignOut",
        items: [{ mrn: status.mrn, portion_id: portion?.id ?? null }],
      });
      await mutate(isRecordLocatorReadKey);
      reset();
      toast.show(`${portion?.label ?? "Portion"} signed out.`);
    } catch (err) {
      setErrors(apiErrorLines(err));
    }
  };

  return (
    <RecordLocatorScreen
      mode="single"
      action="sign-out"
      record={status}
      banner={status}
      footer={{
        end: (
          <>
            <Button onClick={() => (portion || target.location || target.user || target.comment ? setConfirmCancel(true) : reset())}>
              Cancel
            </Button>
            <Button disabled={!status || isMutating} onClick={save}>
              Save
            </Button>
          </>
        ),
      }}
    >
      <div className={styles.single}>
        <RecordBox status={status} portion={portion} onPortion={setPortion} />
        <StatusGrid
          title="Currently Signed Out"
          columns={[
            { label: "Signed Out To", width: "minmax(110px, auto)" },
            { label: "Date Out", width: "80px" },
            { label: "Comment", width: "minmax(80px, auto)" },
          ]}
          rows={(status?.signed_out ?? []).map((s) => [s.signed_out_to, shortDate(s.date_out), s.comment])}
        />
        <StatusGrid
          title="Pending Requests"
          columns={[
            { label: "Sign Out", width: "74px" },
            { label: "Cancel", width: "60px" },
            { label: "Date Needed", width: "106px" },
            { label: "Requester", width: "minmax(80px, auto)" },
          ]}
          rows={(status?.pending_requests ?? []).map((r) => ["", "", shortDate(r.date_needed), r.requester])}
        />
        <SignOutFields value={target} onChange={setTarget} variant="single" />
      </div>
      <ErrorDialog open={errors.length > 0} lines={errors} onClose={() => setErrors([])} />
      <ErrorDialog
        open={confirmCancel}
        lines={["Changes will not be saved."]}
        onClose={() => setConfirmCancel(false)}
        onYes={() => {
          setConfirmCancel(false);
          reset();
        }}
      />
    </RecordLocatorScreen>
  );
}
