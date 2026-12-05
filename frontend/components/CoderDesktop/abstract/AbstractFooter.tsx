"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/common/Button";
import { ErrorDialog } from "@/components/common/ErrorDialog";
import { accountHref } from "../CoderDesktopScreen";
import { DEFAULT_VIEW } from "../functionMenu";
import { useAbstractSession } from "./session";

/** Cancel / Save of an abstract screen; Cancel with unsaved changes asks before leaving. */
export function AbstractActions({ next = false }: { next?: boolean }) {
  const router = useRouter();
  const { account, dirty, saving, save, error, clearError, draft } = useAbstractSession();
  const [confirm, setConfirm] = useState(false);
  const summary = accountHref(account.account_number, DEFAULT_VIEW);
  return (
    <>
      <Button onClick={() => (dirty ? setConfirm(true) : router.push(summary))}>Cancel</Button>
      {next ? (
        <>
          <Button disabled>Cancel/Next</Button>
          <Button disabled>Save/Next</Button>
        </>
      ) : null}
      <Button
        disabled={!draft || saving}
        onClick={async () => {
          if (await save()) router.push(summary);
        }}
      >
        Save
      </Button>
      <ErrorDialog
        open={confirm}
        lines={["Changes will not be saved.", "Exit anyway?"]}
        onClose={() => setConfirm(false)}
        onYes={() => {
          setConfirm(false);
          router.push(summary);
        }}
      />
      <ErrorDialog open={error !== null} lines={[error ?? ""]} onClose={clearError} width={360} />
    </>
  );
}

/** Echart / EMR open other applications from the abstract; they are offered greyed here. */
export function ChartButtons({ children }: { children?: ReactNode }) {
  return (
    <>
      <Button disabled>Echart</Button>
      <Button disabled>EMR</Button>
      {children}
    </>
  );
}
